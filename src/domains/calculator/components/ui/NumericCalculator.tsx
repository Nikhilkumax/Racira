"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import AmortizationTable, { type AmortRow } from "./AmortizationTable";
import { CopyCalculatorResult } from "./CopyCalculatorResult";
import { readCalculatorNumber } from "../../lib/read-number";

export interface NumericField {
  id: string;
  label: string;
  initial: number;
  modes?: readonly string[];
  options?: readonly { value: number; label: string }[];
}

interface NumericResult {
  label: string;
  value: string;
  details?: readonly [string, string][];
  schedule?: { monthly: AmortRow[]; yearly: AmortRow[] };
}

export const number = (value: number, digits = 2) => {
  if (!Number.isFinite(value)) return "Unavailable";
  const magnitude = Math.abs(value);
  if (magnitude >= 1e15 || (magnitude > 0 && magnitude < 0.5 * 10 ** -digits)) {
    return value.toExponential(Math.min(digits, 6));
  }
  return value.toLocaleString("en-US", { maximumFractionDigits: digits });
};
export const usd = (value: number) => Number.isFinite(value)
  ? value.toLocaleString("en-US", { style: "currency", currency: "USD" }) : "Unavailable";
export const percent = (value: number, digits = 2) => Number.isFinite(value) ? `${number(value, digits)}%` : "Unavailable";

export default function NumericCalculator({ slug, fields, modes, evaluate, error, printable = false }: {
  slug: string;
  fields: readonly NumericField[];
  modes?: readonly { id: string; label: string }[];
  evaluate: (values: Record<string, number>, mode: string) => NumericResult | null;
  error: string;
  printable?: boolean;
}) {
  const initialMode = modes?.[0]?.id ?? "";
  const defaults = Object.fromEntries(fields.map(field => [field.id, String(field.initial)]));
  const [mode, setMode] = useState(initialMode);
  const [values, setValues] = useState(defaults);
  const [yearly, setYearly] = useState(true);
  const visibleFields = fields.filter(field => !field.modes || field.modes.includes(mode));
  const inputs = Object.fromEntries(visibleFields.map(field => [field.id, readCalculatorNumber(values[field.id])]));
  const result = Object.values(inputs).every(Number.isFinite) ? evaluate(inputs, mode) : null;
  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          {modes && <label className="grid min-w-0 gap-1 text-sm font-medium">
            Calculation
            <select className="min-w-0 rounded-md border border-input bg-background p-2" value={mode}
              onChange={event => setMode(event.target.value)}>
              {modes.map(option => <option value={option.id} key={option.id}>{option.label}</option>)}
            </select>
          </label>}
          {visibleFields.map(field => (
            <label key={field.id} className="grid min-w-0 gap-1 text-sm font-medium">
              {field.label}
              {field.options ?
                <select className="min-w-0 rounded-md border border-input bg-background p-2" value={values[field.id]}
                  onChange={event => setValues({ ...values, [field.id]: event.target.value })}>
                  {field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select> :
                <input type="number" step="any" className="w-full min-w-0 rounded-md border border-input bg-background p-2"
                  value={values[field.id]} onChange={event => setValues({ ...values, [field.id]: event.target.value })} />}
            </label>
          ))}
          <button type="button" onClick={() => { setValues(defaults); setMode(initialMode); setYearly(true); }}
            className="justify-self-start rounded-md border border-input px-3 py-2">Reset</button>
        </form>
        <div aria-live="polite" className="min-w-0 space-y-3 [overflow-wrap:anywhere]">
          {result ? <>
            <h2 className="text-sm font-semibold">{result.label}</h2>
            <p className="text-3xl font-bold text-primary">{result.value}</p>
            {result.details?.length ? <dl className="space-y-2 text-sm">
              {result.details.map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1"><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl> : null}
            <CopyCalculatorResult text={[[result.label, result.value], ...result.details ?? []].map(([label, value]) =>
              `${label}: ${value}`
            ).join("; ")} />
            {printable && <button type="button" onClick={() => window.print()} className="print:hidden text-sm text-primary underline">Print result</button>}
          </> : <p role="alert">{error}</p>}
        </div>
      </div>
      {result?.schedule && <div className="mt-6 min-w-0 space-y-3">
        <label className="flex flex-wrap items-center gap-2 text-sm font-medium">
          Payment schedule
          <select className="rounded-md border border-input bg-background p-2" value={yearly ? "yearly" : "monthly"}
            onChange={event => setYearly(event.target.value === "yearly")}>
            <option value="yearly">Yearly</option><option value="monthly">Monthly</option>
          </select>
        </label>
        <AmortizationTable rows={yearly ? result.schedule.yearly : result.schedule.monthly} yearly={yearly} />
      </div>}
      <PopularCalculators exclude={`/calculator/${slug}`} />
    </div>
  );
}
