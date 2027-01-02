"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const fields = {
  impact: "Area of impact (acres)", ratio: "Required compensation acres per impact acre",
  debit: "Functional credits to replace", yield: "Expected eligible credits per compensation acre",
  buffer: "Additional buffer acreage", cost: "Modeled price per acre ($)",
} as const;
type Field = keyof typeof fields;
type Mode = "ratio" | "credits" | "both";
const defaults = { impact: "2", ratio: "2", debit: "3", yield: "0.5", buffer: "1", cost: "10000" };

export function calculateWetland(mode: Mode, input: Record<Field, number>) {
  if (!["ratio", "credits", "both"].includes(mode)) return null;
  const ratioInputs = mode !== "credits" ? [input.impact, input.ratio] : [];
  const creditInputs = mode !== "ratio" ? [input.debit, input.yield] : [];
  if (![...ratioInputs, ...creditInputs, input.buffer, input.cost].every(value =>
    Number.isFinite(value) && value >= 0 && value <= 1e9
  ) || (mode !== "ratio" && input.yield < 0.000001)) return null;
  const ratioAcres = mode === "credits" ? null : input.impact * input.ratio;
  const creditAcres = mode === "ratio" ? null : input.debit / input.yield;
  const replacement = Math.max(ratioAcres ?? 0, creditAcres ?? 0);
  const acres = replacement + input.buffer;
  return { ratioAcres, creditAcres, replacement, acres, cost: acres * input.cost };
}

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });

export default function WetlandMitigationRatioCalculator() {
  const [mode, setMode] = useState<Mode>("ratio");
  const [raw, setRaw] = useState(defaults);
  const values = Object.fromEntries((Object.keys(fields) as Field[]).map(key => [key, readCalculatorNumber(raw[key])])) as Record<Field, number>;
  const result = calculateWetland(mode, values);
  const field = (key: Field) => (
    <label className="grid min-w-0 gap-1 text-sm font-medium">
      {fields[key]}
      <input type="number" min="0" step="any" className="min-w-0 rounded-md border border-input bg-background p-2"
        value={raw[key]} onChange={event => setRaw({ ...raw, [key]: event.target.value })} />
    </label>
  );

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          <label className="grid gap-1 text-sm font-medium">
            Model basis
            <select className="min-w-0 rounded-md border border-input bg-background p-2" value={mode}
              onChange={event => setMode(event.target.value as Mode)}>
              <option value="ratio">Acreage ratio</option><option value="credits">Functional credits</option>
              <option value="both">Both requirements apply</option>
            </select>
          </label>
          {mode !== "credits" && <>{field("impact")}{field("ratio")}</>}
          {mode !== "ratio" && <>{field("debit")}{field("yield")}</>}
          {field("buffer")}
          {field("cost")}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2" onClick={() => {
            setMode("ratio"); setRaw(defaults);
          }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Modeled compensation and buffer area</h2>
            <p className="break-words text-3xl font-bold text-primary">{number.format(result.acres)} acres</p>
            {result.ratioAcres !== null && <p>Acreage ratio result: {number.format(result.ratioAcres)} acres</p>}
            {result.creditAcres !== null && <p>Functional credit result: {number.format(result.creditAcres)} acres</p>}
            <p>Modeled cost: {result.cost.toLocaleString("en-US", { style: "currency", currency: "USD" })}</p>
            <CopyCalculatorResult text={`Modeled total area: ${number.format(result.acres)} acres; modeled cost: $${number.format(result.cost)}`} />
          </> : <p role="alert">Use non-negative amounts up to one billion. The functional method needs a positive eligible credit yield.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/wetland-mitigation-ratio-calculator" />
    </div>
  );
}
