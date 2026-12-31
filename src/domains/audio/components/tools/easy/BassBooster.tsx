"use client";

/**
 * Bass Booster — low-shelf lift (lowShelfCoeffs + applyBiquad, Node-verified
 * shelf math; the EQ tool's low band generalized with a frequency control).
 * Everything below the corner comes up together; above it, untouched.
 */

import { useState } from "react";
import EditToolShell, { type EditTransform } from "@/domains/audio/components/tools/shared/EditToolShell";

import { lowShelfCoeffs, applyBiquad, applyLinearGain } from "@/domains/audio/lib/edit";

export default function BassBooster() {
  const [boostDb, setBoostDb] = useState(6);
  const [cornerHz, setCornerHz] = useState(120);
  const [report, setReport] = useState("");
  const transform: EditTransform = ({ channels, sampleRate }) => {
    const sr = sampleRate;
    const c = lowShelfCoeffs(sr, cornerHz, boostDb);
    const boosted = channels.map((ch) => applyLinearGain(applyBiquad(ch, c), 1));
    const clipped = boosted.reduce((count, channel) => count + channel.clippedSamples, 0);
    const out = boosted.map((channel) => channel.out);
    setReport(`+${boostDb} dB shelf below ${cornerHz} Hz${clipped > 0 ? ` · Hard-clipped ${clipped.toLocaleString()} samples.` : ""}`);
    return { channels: out, sampleRate, length: out[0].length };
  };

  return (
    <EditToolShell
      settingsKey={[boostDb, cornerHz].join(":")}
      transform={transform}
      processLabel="Boost bass"
      outputSuffix="-bass.wav"
      hearingWarning
      footer={<p className="text-xs text-muted-foreground">{report}</p>}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Boost: +{boostDb} dB</span>
          <input type="range" min={0} max={15} step={1} value={boostDb}
            onChange={(e) => setBoostDb(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Corner: {cornerHz} Hz</span>
          <input type="range" min={40} max={300} step={10} value={cornerHz}
            onChange={(e) => setCornerHz(Number(e.target.value))} className="w-full" />
        </label>
      </div>

      <p className="text-xs text-muted-foreground">
        Small laptop speakers can't reproduce the boost — check on headphones.
        Big boosts on loud material clip; the report tells you when.
      </p>
    </EditToolShell>
  );
}
