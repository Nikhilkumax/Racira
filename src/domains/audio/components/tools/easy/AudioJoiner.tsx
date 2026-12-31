"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Download, Loader2, UploadCloud, X } from "lucide-react";

import { baseName, decodeFileToChannels, encodeWav, joinAudio, MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS } from "@/domains/audio/lib/edit";

import { useAudioDownloads, useAudioOperation, yieldForAudioWork } from "../shared/audioOperations";

interface JoinItem {
  id: number;
  file: File;
  name: string;
  seconds: number;
  sampleRate: number;
  channels: Float32Array[];
  length: number;
}

let nextId = 1;

export default function AudioJoiner() {
  const [items, setItems] = useState<JoinItem[]>([]);
  const [stage, setStage] = useState<"empty" | "busy" | "ready" | "joined">("empty");
  const [errorMsg, setErrorMsg] = useState("");
  const [output, setOutput] = useState<{ url: string; name: string; seconds: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { start, cancel } = useAudioOperation();
  const { create, clear } = useAudioDownloads();

  const clearOutput = () => {
    clear();
    setOutput(null);
    setErrorMsg("");
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const selected = Array.from(files);
    const current = start();
    clearOutput();
    setStage("busy");
    try {
      await yieldForAudioWork();
      if (!current()) return;
      const inputBytes = items.reduce((total, item) => total + item.file.size, 0);
      if (selected.reduce((total, file) => total + file.size, inputBytes) > MAX_AUDIO_BYTES) {
        throw new Error("The selected files exceed the 100 MB total input limit.");
      }
      let totalSeconds = items.reduce((total, item) => total + item.seconds, 0);
      const added: JoinItem[] = [];
      for (const file of selected) {
        const decoded = await decodeFileToChannels(file);
        if (!current()) return;
        const seconds = decoded.length / decoded.sampleRate;
        totalSeconds += seconds;
        if (totalSeconds > MAX_AUDIO_SECONDS) throw new Error("The selected audio exceeds 15 minutes in total.");
        added.push({ ...decoded, file, seconds, name: file.name, id: nextId++ });
      }
      setItems([...items, ...added]);
    } catch (err) {
      if (current()) setErrorMsg(err instanceof Error ? err.message : "Could not decode the selected audio.");
    } finally {
      if (current()) setStage("ready");
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...items];
    const dest = idx + dir;
    if (dest < 0 || dest >= next.length) return;
    [next[idx], next[dest]] = [next[dest], next[idx]];
    cancel();
    clearOutput();
    setItems(next);
    setStage("ready");
  };

  const remove = (id: number) => {
    cancel();
    clearOutput();
    setItems((previous) => previous.filter((item) => item.id !== id));
    setStage("ready");
  };

  const join = async () => {
    if (items.length < 2) return;
    const current = start();
    clearOutput();
    setStage("busy");
    await yieldForAudioWork();
    if (!current()) return;
    try {
      const merged = joinAudio(items);
      const url = create(encodeWav(merged.channels, merged.sampleRate, merged.length));
      setOutput({ url, name: "joined.wav", seconds: merged.length / merged.sampleRate });
      setStage("joined");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Joining failed.");
      setStage("ready");
    }
  };

  const totalSeconds = items.reduce((acc, i) => acc + i.seconds, 0);

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={
          dragging
            ? "flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-primary/60 bg-primary/5 p-8 text-primary"
            : "flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border p-8 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        }
      >
        <UploadCloud className="size-6" />
        <span className="text-sm font-medium">
          {items.length === 0 ? "Drop two or more audio files" : "Add more files (joined in list order)"}
        </span>
      </button>

      {stage === "busy" && <p role="status" className="text-sm text-muted-foreground">Preparing audio…</p>}
      {errorMsg && <p className="text-sm text-destructive">{errorMsg}</p>}

      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((it, idx) => (
            <div key={it.id} className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-2.5">
              <div className="flex flex-col">
                <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="grid size-8 place-items-center text-muted-foreground disabled:opacity-30 hover:text-foreground" aria-label={`Move ${it.name} up`}>
                  <ArrowUp className="size-3.5" />
                </button>
                <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="grid size-8 place-items-center text-muted-foreground disabled:opacity-30 hover:text-foreground" aria-label={`Move ${it.name} down`}>
                  <ArrowDown className="size-3.5" />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-all text-sm font-medium text-foreground">{idx + 1}. {baseName(it.name)}</p>
                <p className="text-xs text-muted-foreground">{it.seconds.toFixed(1)} s · {(it.sampleRate / 1000).toFixed(1)} kHz</p>
              </div>
              <button type="button" onClick={() => remove(it.id)} className="grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-destructive" aria-label={`Remove ${it.name}`}>
                <X className="size-4" />
              </button>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">{items.length} files · {totalSeconds.toFixed(1)} s joined</p>
          <button
            type="button"
            disabled={items.length < 2 || stage === "busy"}
            onClick={join}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {stage === "busy" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            Join & download
          </button>
        </div>
      )}

      {output && (
        <a
          href={output.url}
          download={output.name}
          className="flex items-center gap-2 rounded-lg bg-primary/10 p-3 text-sm font-medium text-primary"
        >
          <Download className="size-4" />
          {output.name} — {output.seconds.toFixed(1)} s, ready
        </a>
      )}
    </div>
  );
}
