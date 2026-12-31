"use client";

/**
 * Hum Remover — notch the mains fundamental and its harmonics (notchCoeffs +
 * applyBiquad, Node-verified: 60 Hz gain < 0.05 at Q 30, stacked notches kill
 * 60/120/180/240 to under 2% residue, unity gain elsewhere). The electrical
 * buzz that ground loops and bad cables inject is exactly this comb.
 */

import { useState } from "react";
import EditToolShell, { type EditTransform } from "@/domains/audio/components/tools/shared/EditToolShell";

import { notchCoeffs, applyBiquad } from "@/domains/audio/lib/edit";

export default function HumRemover() {
  const [mainsHz, setMainsHz] = useState(50);
  const [harmonics, setHarmonics] = useState(5);
  const [q, setQ] = useState(30);
  const [report, setReport] = useState("");
  const transform: EditTransform = ({ channels, sampleRate }) => {
    const sr = sampleRate;
    const chain = Array.from({ length: harmonics }, (_, k) =>
      notchCoeffs(sr, mainsHz * (k + 1), q),
    );
    const out = channels.map((ch) => {
      let v = ch;
      for (const c of chain) v = applyBiquad(v, c);
      return v;
    });
    setReport(`notched ${mainsHz} Hz + ${harmonics - 1} harmonics (${Array.from({ length: harmonics }, (_, k) => mainsHz * (k + 1)).join(", ")} Hz) · Q ${q}`);
    return { channels: out, sampleRate, length: out[0].length };
  };

  return (
    <EditToolShell
      settingsKey={[mainsHz, harmonics, q].join(":")}
      transform={transform}
      processLabel="Remove hum"
      outputSuffix="-dehummed.wav"
      showPreview={false}
      footer={<p className="text-xs text-muted-foreground">{report}</p>}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Mains: {mainsHz} Hz</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setMainsHz(50)}
              className={`rounded-md border px-2.5 py-1 text-xs ${mainsHz === 50 ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent"}`}>50 Hz (EU)</button>
            <button type="button" onClick={() => setMainsHz(60)}
              className={`rounded-md border px-2.5 py-1 text-xs ${mainsHz === 60 ? "border-primary bg-primary text-primary-foreground" : "hover:bg-accent"}`}>60 Hz (US)</button>
          </div>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Harmonics: {harmonics}</span>
          <input type="range" min={1} max={10} step={1} value={harmonics}
            onChange={(e) => setHarmonics(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Notch sharpness (Q): {q}</span>
          <input type="range" min={10} max={60} step={5} value={q}
            onChange={(e) => setQ(Number(e.target.value))} className="w-full" />
        </label>
      </div>

      <p className="text-xs text-muted-foreground">
        Higher Q = narrower notches = less music removed alongside the hum, but
        mains frequency drift (grid wander) needs a slightly wider notch.
      </p>
    </EditToolShell>
  );
}
