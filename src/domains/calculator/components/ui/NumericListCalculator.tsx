"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { CopyCalculatorResult } from "./CopyCalculatorResult";
import { readCalculatorNumber } from "../../lib/read-number";

export default function NumericListCalculator({ slug, initial, modes, evaluate, error }: {
  slug: string;
  initial: string;
  modes?: readonly [string, string][];
  evaluate: (data: number[], mode: string) => { label: string; value: string; details: readonly [string, string][] } | null;
  error: string;
}) {
  const initialMode = modes?.[0]?.[0] ?? "";
  const [raw, setRaw] = useState(initial);
  const [mode, setMode] = useState(initialMode);
  const tokens = raw.trim().split(/[;,\n]/).flatMap(value => value.trim().split(/\s+/));
  const result = evaluate(tokens.map(readCalculatorNumber), mode);
  return <div className="racira-page-container py-4">
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={event => event.preventDefault()} className="grid min-w-0 content-start gap-3">
        {modes && <label className="grid gap-1 text-sm font-medium">Calculation
          <select className="min-w-0 rounded-md border bg-background p-2" value={mode} onChange={event => setMode(event.target.value)}>
            {modes.map(([id, label]) => <option value={id} key={id}>{label}</option>)}
          </select>
        </label>}
        <label className="grid min-w-0 gap-1 text-sm font-medium">
          Values separated by commas, spaces, semicolons or line breaks
          <textarea value={raw} onChange={event => setRaw(event.target.value)} rows={4} maxLength={18000}
            className="w-full min-w-0 rounded-md border bg-background p-2" />
        </label>
        <button type="button" className="justify-self-start rounded-md border px-3 py-2"
          onClick={() => { setRaw(initial); setMode(initialMode); }}>Reset</button>
      </form>
      <div className="min-w-0 space-y-3 [overflow-wrap:anywhere]" aria-live="polite">
        {result ? <>
          <h2 className="text-sm font-semibold">{result.label}</h2>
          <p className="text-3xl font-bold text-primary">{result.value}</p>
          <dl className="space-y-2 text-sm">
            {result.details.map(([label, value]) => (
              <div className="flex flex-wrap justify-between gap-2" key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <CopyCalculatorResult text={[[result.label, result.value], ...result.details].map(([label, value]) => `${label}: ${value}`).join("; ")} />
        </> : <p role="alert">{error}</p>}
      </div>
    </div>
    <PopularCalculators exclude={`/calculator/${slug}`} />
  </div>;
}
