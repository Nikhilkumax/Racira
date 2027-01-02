"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const fields = {
  voltage: "System voltage under load (V)",
  idle: "Available current at idle (A)",
  running: "Available current at chosen running speed (A)",
  base: "Vehicle and existing equipment draw (A)",
  audio: "Audio equipment electrical input (W)",
  lighting: "Additional lighting electrical input (W)",
  extra: "Other simultaneous current draw (A)",
} as const;
type Field = keyof typeof fields;
const defaults = { voltage: "14", idle: "75", running: "120", base: "30", audio: "280", lighting: "140", extra: "0" };

export function calculateAlternator(input: Record<Field, number>) {
  const { voltage, idle, running, base, audio, lighting, extra } = input;
  if (!Number.isFinite(voltage) || voltage < 1 || voltage > 60 ||
      ![idle, running, base, extra].every(value => Number.isFinite(value) && value >= 0 && value <= 10000) ||
      ![audio, lighting].every(value => Number.isFinite(value) && value >= 0 && value <= 100000)) return null;
  const wattsCurrent = (audio + lighting) / voltage;
  const total = base + extra + wattsCurrent;
  return { wattsCurrent, total, idleMargin: idle - total, runningMargin: running - total };
}

const amps = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export default function AlternatorOutputCalculator() {
  const [input, setInput] = useState(defaults);
  const result = calculateAlternator(Object.fromEntries(
    (Object.keys(fields) as Field[]).map(key => [key, readCalculatorNumber(input[key])]),
  ) as Record<Field, number>);

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          {(Object.keys(fields) as Field[]).map(key => (
            <label key={key} className="grid min-w-0 gap-1 text-sm font-medium">
              {fields[key]}
              <input className="min-w-0 rounded-md border border-input bg-background p-2" type="number" min="0" step="any"
                value={input[key]} onChange={event => setInput({ ...input, [key]: event.target.value })} />
            </label>
          ))}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => setInput(defaults)}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Estimated combined current draw</h2>
            <p className="break-words text-3xl font-bold text-primary">{amps.format(result.total)} A</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Audio and lighting draw", result.wattsCurrent],
                ["Idle current margin", result.idleMargin],
                ["Running current margin", result.runningMargin],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0 break-words"><dt className="font-medium">{label}</dt><dd>{amps.format(Number(value))} A</dd></div>
              ))}
            </dl>
            <p className="text-sm">A negative margin means the entered loads exceed the available current at that operating point.</p>
            <CopyCalculatorResult text={`Combined draw: ${amps.format(result.total)} A; idle margin: ${amps.format(result.idleMargin)} A; running margin: ${amps.format(result.runningMargin)} A`} />
          </> : <p role="alert">Enter 1–60 V, currents from 0 to 10,000 A and electrical power from 0 to 100,000 W.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/alternator-output-calculator" />
    </div>
  );
}
