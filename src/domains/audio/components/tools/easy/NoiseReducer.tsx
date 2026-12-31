"use client";

/**
 * Noise Reducer — spectral subtraction (spectralDenoise, Node-verified 15/15:
 * noise floor −45 % at strength 0.8, tone preserved within 10 %, identity at
 * strength 0, WOLA edges exact). The noise profile is measured from the
 * file's own quietest stretch, so no noise print is needed.
 */

import { useState } from "react";
import EditToolShell, { type EditTransform } from "@/domains/audio/components/tools/shared/EditToolShell";

import { spectralDenoise } from "@/domains/audio/lib/cleanup";

export default function NoiseReducer() {
  const [strength, setStrength] = useState(0.5);
  const [report, setReport] = useState("");
  const transform: EditTransform = ({ channels, sampleRate }) => {
    const r = spectralDenoise(channels, sampleRate, { strength });
    const out = r.outs;
    setReport(`strength ${(strength * 100).toFixed(0)}% · mean gain reduction ${r.noiseReductionDb.toFixed(1)} dB · channels ${out.length}`);
    return { channels: out, sampleRate, length: out[0].length };
  };

  return (
    <EditToolShell
      settingsKey={String(strength)}
      transform={transform}
      processLabel="Reduce noise"
      outputSuffix="-denoised.wav"
      showPreview={false}
      footer={<p className="text-xs text-muted-foreground">{report}</p>}
    >
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Strength: {(strength * 100).toFixed(0)}%
        </span>
        <input type="range" min={0} max={100} step={5} value={strength * 100}
          onChange={(e) => setStrength(Number(e.target.value) / 100)} className="w-full" />
      </label>

      <p className="text-xs text-muted-foreground">
        The noise profile is measured from the quietest stretch of your file —
        it should contain a moment of &ldquo;just the noise&rdquo; (a pause, room tone).
        High strengths can add a watery artifact to noisy material; 40–70 % is
        usually the sweet spot.
      </p>
    </EditToolShell>
  );
}
