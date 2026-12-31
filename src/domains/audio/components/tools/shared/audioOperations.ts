"use client";

import { useCallback, useEffect, useRef } from "react";

/** Yield so a busy state can paint before running synchronous DSP or WAV encoding. */
export function yieldForAudioWork(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 40));
}

/** A new operation or unmount invalidates every older completion. */
export function useAudioOperation() {
  const version = useRef(0);
  const start = useCallback(() => {
    const token = ++version.current;
    return () => token === version.current;
  }, []);
  const cancel = useCallback(() => { version.current++; }, []);
  useEffect(() => cancel, [cancel]);
  return { start, cancel };
}

export function useAudioDownloads() {
  const urls = useRef<string[]>([]);
  const clear = useCallback(() => {
    for (const url of urls.current) URL.revokeObjectURL(url);
    urls.current = [];
  }, []);
  const create = useCallback((blob: Blob) => {
    if (blob.size === 0) throw new Error("The result contains no audio to download.");
    const url = URL.createObjectURL(blob);
    urls.current.push(url);
    return url;
  }, []);
  useEffect(() => clear, [clear]);
  return { create, clear };
}

export const HEARING_WARNING =
  "Hearing warning: start playback at low volume, especially with headphones. Avoid prolonged listening at high volume.";
