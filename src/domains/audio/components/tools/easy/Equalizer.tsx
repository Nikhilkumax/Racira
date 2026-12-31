"use client";

/**
 * Equalizer — 3-band tone stack (lowShelf/peaking/highShelfCoeffs +
 * applyBiquad, Node-verified: +12 dB shelf lands within 0.5 dB in the
 * passband, untouched bands stay untouched). The classic bass/mid/treble
 * recording-console layout, chained in fixed order.
 */

import { useState } from "react";
import EditToolShell, { type EditTransform } from "@/domains/audio/components/tools/shared/EditToolShell";

import { lowShelfCoeffs, peakingCoeffs, highShelfCoeffs, applyBiquad } from "@/domains/audio/lib/edit";

export default function Equalizer() {
  const [bassDb, setBassDb] = useState(0);
  const [midDb, setMidDb] = useState(0);
  const [trebleDb, setTrebleDb] = useState(0);
  const [report, setReport] = useState("");
  const transform: EditTransform = ({ channels, sampleRate }) => {
    const sr = sampleRate;
    const chain = [
      lowShelfCoeffs(sr, 200, bassDb),
      peakingCoeffs(sr, 1000, 0.7, midDb),
      highShelfCoeffs(sr, 4000, trebleDb),
    ];
    const out = channels.map((ch) => {
      let v = ch;
      for (const c of chain) v = applyBiquad(v, c);
      return v;
    });
    setReport(`bass ${bassDb >= 0 ? "+" : ""}${bassDb} dB @ 200 Hz · mid ${midDb >= 0 ? "+" : ""}${midDb} dB @ 1 kHz · treble ${trebleDb >= 0 ? "+" : ""}${trebleDb} dB @ 4 kHz`);
    return { channels: out, sampleRate, length: out[0].length };
  };

  const slider = (label: string, v: number, set: (n: number) => void) => (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}: {v >= 0 ? "+" : ""}{v} dB</span>
      <input type="range" min={-12} max={12} step={1} value={v}
        onChange={(e) => set(Number(e.target.value))} className="w-full" />
    </label>
  );

  return (
    <EditToolShell
      settingsKey={[bassDb, midDb, trebleDb].join(":")}
      transform={transform}
      processLabel="Apply EQ"
      outputSuffix="-eq.wav"
      showPreview={false}
      footer={<p className="text-xs text-muted-foreground">{report}</p>}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {slider("Bass (shelf @ 200 Hz)", bassDb, setBassDb)}
        {slider("Mid (peak @ 1 kHz)", midDb, setMidDb)}
        {slider("Treble (shelf @ 4 kHz)", trebleDb, setTrebleDb)}
      </div>

      <p className="text-xs text-muted-foreground">
        Cut muddy mids (−2 to −4 dB around 1 kHz) before boosting anything —
        subtraction usually sounds cleaner than addition.
      </p>
    </EditToolShell>
  );
}
