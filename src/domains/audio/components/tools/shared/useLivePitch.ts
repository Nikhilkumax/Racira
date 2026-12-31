"use client";

/**
 * Shared live-pitch engine for tuner tools.
 *
 * Owns the whole capture lifecycle — microphone request with music-friendly
 * constraints (all DSP: echo cancellation, noise suppression and AGC off,
 * they detune pitch), AudioContext → AnalyserNode wiring, the
 * requestAnimationFrame detection loop (estimateFundamental per frame), and
 * cleanup on stop/unmount. Consumers render from `reading` and call
 * start()/stop(); everything here is browser-only by design.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { estimateFundamental } from "@/domains/audio/lib/analyze";
import { createAudioContext } from "@/domains/audio/lib/edit";
import { useAudioOperation } from "./audioOperations";

export interface LivePitchState {
  /** Detected frequency in Hz; 0 while listening but no stable pitch. */
  hz: number;
  /** Detection confidence 0–1 from estimateFundamental. */
  confidence: number;
  /** true once the mic stream is live. */
  listening: boolean;
  /** Set when the mic request fails (permission denied, no device…). */
  error: string | null;
}

const INITIAL: LivePitchState = { hz: 0, confidence: 0, listening: false, error: null };

export function useLivePitch(minHz = 55, maxHz = 1000) {
  const [state, setState] = useState<LivePitchState>(INITIAL);
  const [requesting, setRequesting] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const pending = useRef(false);
  const { start: startOperation, cancel } = useAudioOperation();

  const teardown = useCallback(() => {
    cancel();
    pending.current = false;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    for (const track of streamRef.current?.getTracks() ?? []) {
      track.onended = null;
      track.stop();
    }
    streamRef.current = null;
    void ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
  }, [cancel]);

  useEffect(() => teardown, [teardown]);

  const stop = useCallback(() => {
    teardown();
    setState(INITIAL);
    setRequesting(false);
  }, [teardown]);

  const start = useCallback(async () => {
    if (pending.current || ctxRef.current) return;
    pending.current = true;
    setRequesting(true);
    setState(INITIAL);
    const current = startOperation();
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone input is unsupported in this browser context.");
      }
      const ctx = createAudioContext();
      ctxRef.current = ctx;
      if (ctx.state !== "running") await ctx.resume();
      if (!current()) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (!current()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const tracks = stream.getAudioTracks();
      if (!tracks.some((track) => track.readyState === "live")) throw new Error("No live microphone track was available.");
      for (const track of tracks) track.onended = stop;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      // Capture at least two periods at the lowest supported note.
      analyser.fftSize = 2 ** Math.ceil(Math.log2(Math.max(2048, 2 * ctx.sampleRate / minHz + 4)));
      source.connect(analyser);

      const buffer = new Float32Array(analyser.fftSize);
      setState({ ...INITIAL, listening: true });
      setRequesting(false);
      pending.current = false;

      let lastRead = -Infinity;
      const tick = (now: number) => {
        if (!current()) return;
        if (now - lastRead >= 40) {
          lastRead = now;
          analyser.getFloatTimeDomainData(buffer);
          let energy = 0;
          for (let i = 0; i < buffer.length; i += 4) energy += buffer[i] ** 2;
          const estimate = energy / (buffer.length / 4) > 1e-5
            ? estimateFundamental(buffer, ctx.sampleRate, minHz, maxHz, 1)
            : { hz: 0, confidence: 0 };
          setState({
            listening: true,
            error: null,
            hz: estimate.confidence > 0.9 ? estimate.hz : 0,
            confidence: estimate.confidence,
          });
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      if (!current()) return;
      teardown();
      setRequesting(false);
      setState({
        ...INITIAL,
        error: err instanceof DOMException && ["NotAllowedError", "SecurityError"].includes(err.name)
          ? "Microphone permission was denied. Allow mic access and try again."
          : err instanceof Error ? err.message : "Could not open the microphone.",
      });
    }
  }, [minHz, maxHz, startOperation, stop, teardown]);

  return { ...state, requesting, start, stop };
}
