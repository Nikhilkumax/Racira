"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import { DATA_SIZE_UNITS, convertDataSize, type DataSizeUnit } from "../lib/data-size";
import { readCalculatorNumber } from "../lib/read-number";

const defaults = { value: "1024", from: "MiB", to: "GiB" } as const;
const units = Object.keys(DATA_SIZE_UNITS) as DataSizeUnit[];
const digits = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 12 });
const format = (value: number) => value !== 0 && (Math.abs(value) < 0.000001 || value >= 1e15)
  ? value.toExponential(8)
  : digits.format(value);

export default function DataSizeConverter() {
  const [value, setValue] = useState<string>(defaults.value);
  const [from, setFrom] = useState<DataSizeUnit>(defaults.from);
  const [to, setTo] = useState<DataSizeUnit>(defaults.to);
  const result = convertDataSize(readCalculatorNumber(value), from, to);
  const output = result && `${format(result.converted)} ${to}`;

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid content-start gap-4" onSubmit={event => event.preventDefault()}>
          <label className="grid gap-1 text-sm font-medium">
            Amount
            <input type="number" step="any" min="0" className="min-w-0 rounded-md border border-input bg-background p-2"
              value={value} onChange={event => setValue(event.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid min-w-0 gap-1 text-sm font-medium">
              From
              <select className="min-w-0 rounded-md border border-input bg-background p-2" value={from}
                onChange={event => setFrom(event.target.value as DataSizeUnit)}>
                {units.map(unit => <option key={unit}>{unit}</option>)}
              </select>
            </label>
            <label className="grid min-w-0 gap-1 text-sm font-medium">
              To
              <select className="min-w-0 rounded-md border border-input bg-background p-2" value={to}
                onChange={event => setTo(event.target.value as DataSizeUnit)}>
                {units.map(unit => <option key={unit}>{unit}</option>)}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="rounded-md bg-primary px-3 py-2 font-semibold text-primary-foreground"
              onClick={() => { setFrom(to); setTo(from); }}>Swap units</button>
            <button type="button" className="rounded-md border border-input px-3 py-2"
              onClick={() => { setValue(defaults.value); setFrom(defaults.from); setTo(defaults.to); }}>Reset</button>
          </div>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result && output ? (
            <>
              <h2 className="text-sm font-semibold">Converted size</h2>
              <p className="break-words text-3xl font-bold text-primary">{output}</p>
              <CopyCalculatorResult text={output} />
              <p className="break-words text-sm">{format(result.bytes)} B · {format(result.bits)} bits</p>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                {units.filter(unit => unit !== "B").map(unit => (
                  <div key={unit} className="min-w-0 break-words">
                    <dt className="font-medium">{unit}</dt>
                    <dd>{format(result.bytes / DATA_SIZE_UNITS[unit])}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : <p role="alert">Enter a non-negative amount within the converter’s numeric range.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/data-size-converter" />
    </div>
  );
}
