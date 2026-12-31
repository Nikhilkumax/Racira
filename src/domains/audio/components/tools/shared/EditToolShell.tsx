"use client";

/**
 * Shared scaffolding for Easy-tier file-editing tools.
 *
 * Owns the repetitive plumbing — file drop, decode, a live preview player,
 * process → download — so each tool component is only its own options UI plus
 * a transform function. Deliberately NOT a generic pipeline: the shell keeps
 * the original decoded channels in memory and hands the transform a fresh
 * {channels, sampleRate, length} record; transforms must not mutate channel
 * arrays in place, because Preview needs the pristine original and Compare
 * mode needs the untouched processed copy. All transform functions in the edit
 * lib already return new arrays, so this costs nothing extra.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { UploadCloud, Download, Loader2, CheckCircle2, Play, Square } from "lucide-react";

import { cn } from "@/lib/utils";
import { createAudioContext, decodeFileToChannels, baseName, encodeWav, type DecodedAudio } from "@/domains/audio/lib/edit";

import { HEARING_WARNING, useAudioDownloads, useAudioOperation, yieldForAudioWork } from "./audioOperations";

export interface EditInput {
  channels: Float32Array[];
  sampleRate: number;
  length: number;
}

export interface EditOutput {
  channels: Float32Array[];
  sampleRate: number;
  length: number;
}

/** A tool's whole behaviour: input channels in, output channels out. */
export type EditTransform = (input: EditInput) => EditOutput;

export interface EditToolShellProps {
  /** The tool's actual processing — must be pure (no in-place mutation). */
  transform: EditTransform;
  /** Shown above the drop zone. */
  children: React.ReactNode | ((input: EditInput | null) => React.ReactNode);
  settingsKey?: string;
  processLabel?: string;
  showPreview?: boolean;
  hearingWarning?: boolean;
  /** Extra line under the process button (e.g. computed stats). */
  footer?: React.ReactNode;
  /** Suffix for the output filename; the source basename is prepended. */
  outputSuffix: string;
  accept?: string;
  /** Disallow >2 channels (mono/stereo-only transforms). */
  maxChannels?: number;
  /** Require at least this many channels (stereo-only transforms). */
  minChannels?: number;
}

type Stage = "empty" | "decoding" | "ready" | "processing" | "done" | "error";

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec)) return "—";
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
}

export default function EditToolShell({
  transform,
  children,
  footer,
  settingsKey,
  processLabel = "Process",
  showPreview = true,
  hearingWarning = false,
  outputSuffix,
  accept = "audio/*",
  maxChannels,
  minChannels,
}: EditToolShellProps) {
  const [file, setFile] = useState<File | null>(null);
  const [decoded, setDecoded] = useState<DecodedAudio | null>(null);
  const [stage, setStage] = useState<Stage>("empty");
  const [errorMsg, setErrorMsg] = useState("");
  const [output, setOutput] = useState<EditOutput | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState("");
  const [previewing, setPreviewing] = useState<"original" | "edited" | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewCtxRef = useRef<AudioContext | null>(null);
  const previewSrcRef = useRef<AudioBufferSourceNode | null>(null);

  const { start: startDecode } = useAudioOperation();
  const { start: startProcess, cancel: cancelProcess } = useAudioOperation();
  const { start: startPreview, cancel: cancelPreview } = useAudioOperation();
  const { create: createDownload, clear: clearDownloads } = useAudioDownloads();

  const stopPreview = useCallback(() => {
    cancelPreview();
    const node = previewSrcRef.current;
    previewSrcRef.current = null;
    if (node) {
      node.onended = null;
      node.stop();
      node.disconnect();
    }
  }, [cancelPreview]);
  useEffect(() => () => {
    stopPreview();
    void previewCtxRef.current?.close().catch(() => {});
    previewCtxRef.current = null;
  }, [stopPreview]);

  const clearOutput = useCallback(() => {
    cancelProcess();
    stopPreview();
    clearDownloads();
    setPreviewing(null);
    setOutput(null);
    setDownloadUrl(null);
    setErrorMsg("");
  }, [cancelProcess, stopPreview, clearDownloads]);

  useEffect(() => {
    clearOutput();
    setStage((current) => current === "done" || current === "processing" ? "ready" : current);
  }, [settingsKey, clearOutput]);

  const handleFile = useCallback(async (selected: File | null) => {
    if (!selected) return;
    const current = startDecode();
    clearOutput();
    setDecoded(null);
    setStage("decoding");
    setFile(selected);
    try {
      await yieldForAudioWork();
      if (!current()) return;
      const result = await decodeFileToChannels(selected);
      if (!current()) return;
      if (maxChannels !== undefined && result.channels.length > maxChannels) {
        throw new Error("This tool accepts mono or stereo audio.");
      }
      if (minChannels !== undefined && result.channels.length < minChannels) {
        throw new Error("This tool needs stereo audio.");
      }
      setDecoded(result);
      setStage("ready");
    } catch (err) {
      if (!current()) return;
      setErrorMsg(err instanceof Error ? err.message : "Could not decode the audio.");
      setStage("error");
    }
  }, [maxChannels, minChannels, clearOutput, startDecode]);

  const playBuffer = async (kind: "original" | "edited") => {
    stopPreview();
    setPreviewing(null);
    setErrorMsg("");
    if (previewing === kind) return;
    const source = kind === "edited" ? output : decoded;
    if (!source) return;

    const current = startPreview();
    try {
      const ctx = previewCtxRef.current ??= createAudioContext();
      if (ctx.state !== "running") await ctx.resume();
      if (!current()) return;
      const buffer = ctx.createBuffer(source.channels.length, source.length, source.sampleRate);
      for (let c = 0; c < source.channels.length; c++) {
        buffer.getChannelData(c).set(source.channels[c].subarray(0, source.length));
      }
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      node.onended = () => {
        node.disconnect();
        if (previewSrcRef.current === node) {
          previewSrcRef.current = null;
          setPreviewing(null);
        }
      };
      node.start();
      previewSrcRef.current = node;
      setPreviewing(kind);
    } catch {
      if (current()) setErrorMsg("Could not play this audio in the browser.");
    }
  };

  const run = async () => {
    if (!decoded || !file || stage === "decoding" || stage === "processing") return;
    clearOutput();
    const current = startProcess();
    setStage("processing");
    await yieldForAudioWork();
    if (!current()) return;
    try {
      const result = transform(decoded);
      const url = createDownload(encodeWav(result.channels, result.sampleRate, result.length));
      const suffix = outputSuffix.startsWith("-") || outputSuffix === "" ? outputSuffix : `-${outputSuffix}`;
      const name = `${baseName(file.name)}${suffix}`;
      setOutput(result);
      setDownloadUrl(url);
      setDownloadName(/\.[a-z0-9]{2,4}$/i.test(name) ? name : `${name}.wav`);
      setStage("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Processing failed for this file.");
      setStage("ready");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-[var(--shadow-card)]">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0] ?? null);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragging ? "border-primary bg-accent/40" : "border-border hover:border-primary/50",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
        {file ? (
          <div className="flex w-full min-w-0 items-center gap-3">
            <UploadCloud className="h-7 w-7 shrink-0 text-primary" />
            <div className="min-w-0 text-left">
              <p className="break-all text-sm font-medium text-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {decoded
                  ? `${(decoded.sampleRate / 1000).toFixed(decoded.sampleRate % 1000 === 0 ? 0 : 1)} kHz · ${decoded.channels.length === 1 ? "mono" : decoded.channels.length === 2 ? "stereo" : `${decoded.channels.length} ch`} · ${formatSeconds(decoded.length / decoded.sampleRate)} · click to choose another`
                  : stage === "decoding" ? "Decoding…" : "Click to choose another"}
              </p>
            </div>
          </div>
        ) : (
          <>
            <UploadCloud className="h-9 w-9 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium text-foreground">
              Drop an audio file here or click to browse
            </p>
          </>
        )}
      </div>

      {typeof children === "function" ? children(decoded) : children}

      {(stage === "decoding" || stage === "processing") && (
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          {stage === "decoding" ? "Decoding audio…" : "Processing audio…"}
        </p>
      )}

      {errorMsg && (
        <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMsg}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={stage !== "ready" && stage !== "done"}
          onClick={run}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {stage === "processing" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {processLabel}
        </button>

        {stage === "done" && downloadUrl && (
          <a
            href={downloadUrl}
            download={downloadName}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-primary bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/70"
          >
            <Download className="h-4 w-4" /> Download
          </a>
        )}
      </div>

      {stage === "done" && output && (
        <div className="mt-4 space-y-3">
          {hearingWarning && <p className="text-sm font-medium">{HEARING_WARNING}</p>}
          {showPreview && <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => playBuffer("original")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {previewing === "original" ? (
                <Square className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {previewing === "original" ? "Stop original" : "Preview original"}
            </button>
            <button
              type="button"
              onClick={() => playBuffer("edited")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:bg-accent/70"
            >
              {previewing === "edited" ? (
                <Square className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {previewing === "edited" ? "Stop edited" : "Preview edited"}
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {formatSeconds(output.length / output.sampleRate)} out
            </span>
          </div>}
          {footer}
        </div>
      )}
    </div>
  );
}
