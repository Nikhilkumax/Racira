"use client";

/**
 * Ringtone Maker — pick any span of a file, cap it at ringtone length, add
 * fade-in/out (Node-verified edit primitives) and download a WAV ready to
 * convert for your phone. Start/end are picked on the waveform-free timeline
 * with two sliders and validated so start < end always.
 */

import { useMemo, useState } from "react";

import EditToolShell from "@/domains/audio/components/tools/shared/EditToolShell";
import type { EditInput, EditOutput } from "@/domains/audio/components/tools/shared/EditToolShell";
import { MAX_AUDIO_SECONDS, trimToSpan, applyFadeIn, applyFadeOut } from "@/domains/audio/lib/edit";

const MAX_SEC = 40;

function ringtoneRange({ length, sampleRate }: EditInput, startSec: number, lengthSec: number) {
  const maxStart = Math.max(0, length - Math.round(sampleRate / 2));
  const start = Math.min(maxStart, Math.round(startSec * sampleRate));
  const end = Math.min(length, start + Math.round(Math.min(lengthSec, MAX_SEC) * sampleRate));
  return { start: start / sampleRate, end: end / sampleRate };
}

export default function RingtoneMaker() {
  const [startSec, setStartSec] = useState(0);
  const [lengthSec, setLengthSec] = useState(30);
  const [fadeSec, setFadeSec] = useState(1.5);
  const [report, setReport] = useState<string | null>(null);

  const transform = useMemo(
    () =>
      (audio: EditInput): EditOutput => {
        const { channels, sampleRate } = audio;
        const { start, end } = ringtoneRange(audio, startSec, lengthSec);
        const span = trimToSpan(channels, sampleRate, start, end);
        const flat = span.channels;
        const fadeSamples = Math.round(Math.min(fadeSec, span.length / sampleRate / 4) * sampleRate);
        applyFadeIn(flat, fadeSamples, "linear");
        applyFadeOut(flat, fadeSamples, "linear");
        setReport(
          `Ringtone: ${start.toFixed(3)} s → ${end.toFixed(3)} s · ${(fadeSamples / sampleRate).toFixed(3)} s fades`,
        );
        return { channels: flat, sampleRate, length: flat[0].length };
      },
    [startSec, lengthSec, fadeSec],
  );

  return (
    <EditToolShell
      settingsKey={[startSec, lengthSec, fadeSec].join(":")}
      transform={transform}
      outputSuffix="ringtone"
      maxChannels={2}
      footer={
        report ? (
          <p className="text-xs text-muted-foreground">
            {report} · convert the WAV to M4R (iPhone) or copy to the ringtones
            folder (Android) afterwards.
          </p>
        ) : undefined
      }
    >
      {(audio) => {
        const selected = audio ? ringtoneRange(audio, startSec, lengthSec) : null;
        return (
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Start at: {startSec} s
              </span>
              <input
                type="range"
                min={0}
                max={MAX_AUDIO_SECONDS}
                step={1}
                value={startSec}
                onChange={(e) => setStartSec(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Length: {lengthSec} s (max {MAX_SEC} s)
              </span>
              <input
                type="range"
                min={5}
                max={40}
                step={1}
                value={lengthSec}
                onChange={(e) => setLengthSec(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Fades: {fadeSec} s
              </span>
              <input
                type="range"
                min={0}
                max={5}
                step={0.25}
                value={fadeSec}
                onChange={(e) => setFadeSec(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Ringtones loop on the phone, so the fades double as a soft loop point.
              The selection ends at the file boundary if it is shorter than the requested length.
            </p>
            {selected && (
              <p className="text-sm text-muted-foreground">
                Selected range: {selected.start.toFixed(3)} s to {selected.end.toFixed(3)} s
                {" "}(duration {(selected.end - selected.start).toFixed(3)} s)
              </p>
            )}
          </div>
        );
      }}
    </EditToolShell>
  );
}
