"use client";

/**
 * Slowed + Reverb / Nightcore — the two classic edits on verified
 * primitives: resampleLinear (speed change = pitch change, exactly like
 * tape/Audacity, Node-verified semantics) and schroederReverb (tail proven
 * to ring past the input end). One mode each: slowed (0.7–0.95×) + wet, or
 * nightcore (1.15–1.35×), which skips the reverb.
 */

import { useState } from "react";
import EditToolShell, { type EditTransform } from "@/domains/audio/components/tools/shared/EditToolShell";

import { resampleLinear } from "@/domains/audio/lib/edit";
import { schroederReverb } from "@/domains/audio/lib/reverb";

type Mode = "slowed" | "nightcore";

export default function SlowedReverbNightcore() {
  const [mode, setMode] = useState<Mode>("slowed");
  const [speed, setSpeed] = useState(85); // percent
  const [reverbMix, setReverbMix] = useState(35); // percent, slowed mode only
  const [report, setReport] = useState("");
  const transform: EditTransform = ({ channels, sampleRate }) => {
    const factor = speed / 100; // resampleLinear: pitch × factor, length ÷ factor
    const pitchShiftCents = Math.round(1200 * Math.log2(factor));
    const out = channels.map((ch) => {
      const sped = resampleLinear(ch, factor);
      if (mode === "nightcore") return sped;
      return schroederReverb(sped, sampleRate, {
        size: 1.2,
        feedback: 0.78,
        dampHz: 3500,
        mix: reverbMix / 100,
        tailSec: 2,
      });
    });
    const secs = out[0].length / sampleRate;
    setReport(`${speed}% speed (${pitchShiftCents >= 0 ? "+" : ""}${pitchShiftCents} cents) · ` +
            (mode === "nightcore" ? "dry" : `reverb mix ${reverbMix}% · 2 s tail`) +
            ` · ${secs.toFixed(1)} s`);
    return { channels: out, sampleRate, length: out[0].length };
  };

  return (
    <EditToolShell
      settingsKey={[mode, speed, reverbMix].join(":")}
      transform={transform}
      processLabel="Create edit"
      outputSuffix={mode === "nightcore" ? "-nightcore.wav" : "-slowed.wav"}
      showPreview={false}
      footer={<p className="text-xs text-muted-foreground">{report}</p>}
    >
      <div>
        <p className="text-sm font-medium text-foreground">Style</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(["slowed", "nightcore"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                if (m === mode) return;
                setMode(m);
                setSpeed(m === "slowed" ? 85 : 120);
              }}
              className={
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors " +
                (mode === m
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground")
              }
            >
              {m === "slowed" ? "Slowed + Reverb" : "Nightcore"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">Speed: {speed}%</span>
          <input type="range" min={mode === "slowed" ? 60 : 105} max={mode === "slowed" ? 100 : 150}
            step={5} value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))} className="w-full" />
          <span className="text-xs text-muted-foreground">
            {mode === "slowed"
              ? "80–90% is the classic slowed edit — pitch drops with it, like tape."
              : "115–130% is the classic nightcore lift — brighter and faster."}
          </span>
        </label>
        {mode === "slowed" && (
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">Reverb mix: {reverbMix}%</span>
            <input type="range" min={0} max={60} step={5} value={reverbMix}
              onChange={(e) => setReverbMix(Number(e.target.value))} className="w-full" />
            <span className="text-xs text-muted-foreground">
              30–40% puts the track “in the room”. The tail rings past the end.
            </span>
          </label>
        )}
      </div>

    </EditToolShell>
  );
}
