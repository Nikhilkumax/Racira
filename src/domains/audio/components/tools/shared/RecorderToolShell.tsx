"use client";

/**
 * Shared scaffolding for recording tools (microphone or tab/system capture).
 *
 * Owns the whole recorder lifecycle — source request, MediaRecorder wiring,
 * elapsed timer, permission/denial error mapping, stop → build →
 * preview/download — so a recording tool is only its description and (if it
 * wants something other than a 16-bit WAV) a buildOutput hook.
 *
 * Display capture deliberately requests video as well: Chrome only offers
 * "share tab audio" when a video track is requested. The video track is
 * stopped immediately; the audio track keeps flowing.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MonitorSpeaker, Square, Loader2, Download, AlertTriangle } from "lucide-react";

import { decodeFileToChannels, encodeWav, MAX_AUDIO_BYTES, MAX_AUDIO_SECONDS } from "@/domains/audio/lib/edit";
import { useAudioDownloads, useAudioOperation, yieldForAudioWork } from "./audioOperations";
import { formatSeconds } from "@/domains/audio/components/tools/shared/EditToolShell";

export type RecorderSource = "mic" | "display";

export interface RecorderOutput {
  blob: Blob;
  /** One-line summary of what was produced (rendered above the player). */
  label: string;
  /** Download filename. */
  fileName: string;
}

export interface RecorderToolShellProps {
  source: RecorderSource;
  /**
   * Extra getUserMedia audio constraints for the mic path (e.g.
   * `{ deviceId: { exact: id } }` to pin a specific input). Ignored for
   * display capture. Default `{ audio: true }` picks the system default.
   */
  audioConstraints?: MediaTrackConstraints;
  /**
   * Build the deliverable from the raw recorded blob. Defaults to
   * decode → 16-bit WAV, which every recording tool here wants.
   */
  buildOutput?: (blob: Blob) => Promise<RecorderOutput>;
  /** Hint shown under the record button (e.g. what to pick in the dialog). */
  hint?: string;
  /** Download filename prefix (default "recording"). */
  filePrefix?: string;
  /** Seconds to count down before recording starts (default 0 = immediate). */
  countdownSec?: number;
  /** Optional shorter recording limit. All recordings stop at 15 minutes or earlier. */
  maxDurationSec?: number;
  /** Called when recording actually starts (after countdown/request). */
  onRecordingStart?: () => void;
}

type RecStage = "idle" | "requesting" | "recording" | "processing" | "done" | "error";

const defaultBuildOutput = async (
  blob: Blob,
  filePrefix: string,
): Promise<RecorderOutput> => {
  const file = new File([blob], "capture.webm", { type: blob.type || "audio/webm" });
  const decoded = await decodeFileToChannels(file, { trimRecordingAtLimit: true });
  const wav = encodeWav(decoded.channels, decoded.sampleRate, decoded.length, 16);
  return {
    blob: wav,
    label: `${(decoded.length / decoded.sampleRate).toFixed(1)} s, ${
      decoded.channels.length === 1 ? "mono" : "stereo"
    }, ${decoded.sampleRate.toLocaleString()} Hz, converted to 16-bit WAV`,
    fileName: `${filePrefix}-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.wav`,
  };
};

export default function RecorderToolShell({
  source,
  audioConstraints,
  buildOutput,
  hint,
  filePrefix = "recording",
  countdownSec = 0,
  maxDurationSec,
  onRecordingStart,
}: RecorderToolShellProps) {
  const [stage, setStage] = useState<RecStage>("idle");
  const [countdown, setCountdown] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [output, setOutput] = useState<RecorderOutput | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const elapsedTimer = useRef<number | null>(null);
  const stopTimer = useRef<number | null>(null);
  const countdownTimer = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const locked = useRef(false);
  const { start } = useAudioOperation();
  const { create, clear } = useAudioDownloads();

  const clearClock = useCallback(() => {
    if (elapsedTimer.current !== null) window.clearInterval(elapsedTimer.current);
    if (stopTimer.current !== null) window.clearTimeout(stopTimer.current);
    elapsedTimer.current = null;
    stopTimer.current = null;
  }, []);

  const releaseStream = useCallback(() => {
    for (const track of streamRef.current?.getTracks() ?? []) {
      track.onended = null;
      track.stop();
    }
    streamRef.current = null;
  }, []);

  const discard = useCallback(() => {
    clearClock();
    const recorder = recorderRef.current;
    recorderRef.current = null;
    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
      if (recorder.state !== "inactive") recorder.stop();
    }
    releaseStream();
  }, [clearClock, releaseStream]);

  useEffect(() => () => {
    if (countdownTimer.current !== null) window.clearInterval(countdownTimer.current);
    discard();
    locked.current = false;
  }, [discard]);

  const stopRecording = useCallback(() => {
    clearClock();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      setStage("processing");
      recorder.stop();
    }
  }, [clearClock]);

  const startRecording = async () => {
    if (locked.current) return;
    locked.current = true;
    const current = start();
    clear();
    setOutput(null);
    setDownloadUrl(null);
    setStage("requesting");
    setErrorMsg("");
    const fail = (message: string) => {
      discard();
      if (!current()) return;
      locked.current = false;
      setErrorMsg(message);
      setStage("error");
    };

    try {
      if (typeof MediaRecorder === "undefined") {
        throw new Error("Audio recording is unsupported in this browser.");
      }
      const devices = navigator.mediaDevices;
      if (source === "mic" ? !devices?.getUserMedia : !devices?.getDisplayMedia) {
        throw new Error(source === "mic"
          ? "Microphone recording is unavailable in this browser context."
          : "Tab audio capture is unavailable in this browser context.");
      }
      const stream = source === "mic"
        ? await devices.getUserMedia({ audio: audioConstraints ?? true })
        : await devices.getDisplayMedia({ audio: true, video: { displaySurface: "browser" } });
      if (!current()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const audioTracks = stream.getAudioTracks();
      if (!audioTracks.length) {
        throw new Error(source === "display"
          ? "No audio was shared. Pick a browser tab and enable its audio sharing."
          : "No audio track was available from the microphone.");
      }
      if (source === "display") {
        const surface = stream.getVideoTracks()[0]?.getSettings().displaySurface;
        if (surface && surface !== "browser") throw new Error("Choose a browser tab and share its audio.");
        stream.getVideoTracks().forEach((track) => track.stop());
      }

      const audioOnly = new MediaStream(audioTracks);
      const mimeType = "audio/webm;codecs=opus";
      const recorder = MediaRecorder.isTypeSupported(mimeType)
        ? new MediaRecorder(audioOnly, { mimeType })
        : new MediaRecorder(audioOnly);
      recorderRef.current = recorder;
      const chunks: Blob[] = [];
      let bytes = 0;
      recorder.ondataavailable = ({ data }) => {
        if (!current() || !data.size) return;
        bytes += data.size;
        if (bytes > MAX_AUDIO_BYTES) {
          fail("The recording exceeds the 100 MB input limit.");
          return;
        }
        chunks.push(data);
      };
      recorder.onerror = () => fail("The browser stopped recording because of a media error.");
      recorder.onstop = async () => {
        if (!current()) return;
        clearClock();
        releaseStream();
        recorderRef.current = null;
        setStage("processing");
        try {
          if (!bytes) throw new Error("The recording is empty. Try recording for a little longer.");
          await yieldForAudioWork();
          if (!current()) return;
          const raw = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const built = await (buildOutput ?? defaultBuildOutput)(raw, filePrefix);
          if (!current()) return;
          setDownloadUrl(create(built.blob));
          setOutput(built);
          setStage("done");
          locked.current = false;
        } catch (err) {
          if (current()) fail(err instanceof Error ? err.message : "The recording could not be processed.");
        }
      };
      audioTracks.forEach((track) => { track.onended = stopRecording; });
      if (audioTracks.some((track) => track.readyState === "ended")) {
        throw new Error("The shared audio stopped before recording could start.");
      }
      recorder.start(1000);
      const startedAt = performance.now();
      const limit = Math.min(maxDurationSec && maxDurationSec > 0 ? maxDurationSec : MAX_AUDIO_SECONDS, MAX_AUDIO_SECONDS);
      setElapsed(0);
      elapsedTimer.current = window.setInterval(() => {
        const seconds = (performance.now() - startedAt) / 1000;
        setElapsed(Math.min(seconds, limit));
        if (seconds >= limit) stopRecording();
      }, 100);
      stopTimer.current = window.setTimeout(stopRecording, limit * 1000);
      setStage("recording");
      onRecordingStart?.();
    } catch (err) {
      if (!current()) return;
      const denied = err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.name === "SecurityError");
      fail(denied
        ? source === "mic"
          ? "Microphone permission was denied. Allow mic access and try again."
          : "Tab sharing was denied or dismissed. Pick a tab and allow audio sharing."
        : err instanceof Error ? err.message : "Could not start recording.");
    }
  };

  const startWithCountdown = () => {
    if (locked.current || countdownTimer.current !== null) return;
    if (countdownSec <= 0) {
      void startRecording();
      return;
    }
    clear();
    setOutput(null);
    setDownloadUrl(null);
    setStage("idle");
    setErrorMsg("");
    setCountdown(countdownSec);
    const deadline = performance.now() + countdownSec * 1000;
    countdownTimer.current = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      setCountdown(left);
      if (!left && countdownTimer.current !== null) {
        window.clearInterval(countdownTimer.current);
        countdownTimer.current = null;
        void startRecording();
      }
    }, 100);
  };

  const busy = stage === "requesting" || stage === "processing";
  const SourceIcon = source === "mic" ? Mic : MonitorSpeaker;

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {stage !== "recording" ? (
          <button
            type="button"
            onClick={startWithCountdown}
            disabled={busy || countdown > 0}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {busy || countdown > 0 ? <Loader2 className="h-4 w-4 animate-spin" /> : <SourceIcon className="h-4 w-4" />}
            {countdown > 0
              ? `Starting in ${countdown}…`
              : stage === "requesting"
              ? source === "mic"
                ? "Requesting mic…"
                : "Waiting for picker…"
              : stage === "processing"
                ? "Processing…"
                : source === "mic"
                  ? "Start recording"
                  : "Pick a tab and record"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-destructive-foreground transition-colors hover:bg-destructive/90"
          >
            <Square className="h-4 w-4" />
            Stop recording
          </button>
        )}
        {stage === "recording" && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-destructive">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-destructive" />
            REC {formatSeconds(elapsed)}
          </span>
        )}
      </div>

      {hint && stage !== "done" && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}

      {stage === "error" && (
        <p className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {errorMsg}
        </p>
      )}

      {stage === "done" && downloadUrl && output && (
        <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
          <p className="text-sm text-foreground">Captured — {output.label}</p>
          <audio
            controls
            src={downloadUrl}
            className="w-full"
            onError={() => setErrorMsg("Could not play the recording in this browser. The WAV is still available to download.")}
          />
          {errorMsg && <p role="alert" className="text-sm text-destructive">{errorMsg}</p>}
          <a
            href={downloadUrl}
            download={output.fileName}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Download className="h-4 w-4" />
            Download
          </a>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Everything stays on this device: the recording is captured, decoded and encoded entirely in
        your browser — nothing is uploaded anywhere.
      </p>
    </div>
  );
}
