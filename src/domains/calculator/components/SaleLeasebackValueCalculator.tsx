"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const fields = {
  price: "Sale proceeds at closing ($)",
  closingCost: "Seller transaction costs at closing ($)",
  annualRent: "First-year lease cost ($)",
  rentGrowth: "Annual lease cost change (%)",
  avoidedCost: "Annual ownership costs avoided ($)",
  terminalValue: "Foregone net asset value at the end ($)",
  discount: "Annual discount rate (%)",
  years: "Comparison years",
};
type Field = keyof typeof fields;
const defaults = {
  price: "1000000", closingCost: "20000", annualRent: "80000", rentGrowth: "0",
  avoidedCost: "20000", terminalValue: "900000", discount: "10", years: "2",
};

export function calculateSaleLeaseback(input: Record<Field, number>) {
  const { price, closingCost, annualRent, rentGrowth, avoidedCost, terminalValue, discount, years } = input;
  if (![price, closingCost, annualRent, avoidedCost, terminalValue].every(value =>
    Number.isFinite(value) && value >= 0 && value <= 1e12
  ) || !Number.isFinite(discount) || discount < 0 || discount > 100 ||
      !Number.isFinite(rentGrowth) || rentGrowth < -50 || rentGrowth > 50 ||
      !Number.isInteger(years) || years < 1 || years > 50) return null;
  const initial = price - closingCost;
  const growth = 1 + rentGrowth / 100;
  const rate = 1 + discount / 100;
  let leasePV = 0;
  let avoidedPV = 0;
  for (let year = 1; year <= years; year++) {
    const factor = rate ** year;
    leasePV += annualRent * growth ** (year - 1) / factor;
    avoidedPV += avoidedCost / factor;
  }
  const foregonePV = terminalValue / rate ** years;
  return { initial, leasePV, avoidedPV, foregonePV, npv: initial - leasePV + avoidedPV - foregonePV };
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function SaleLeasebackValueCalculator() {
  const [raw, setRaw] = useState(defaults);
  const result = calculateSaleLeaseback(Object.fromEntries((Object.keys(fields) as Field[]).map(name =>
    [name, readCalculatorNumber(raw[name])]
  )) as Record<Field, number>);
  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={event => event.preventDefault()} className="grid min-w-0 content-start gap-3">
          {(Object.keys(fields) as Field[]).map(name => (
            <label key={name} className="grid min-w-0 gap-1 text-sm font-medium">
              {fields[name]}
              <input className="min-w-0 rounded-md border border-input bg-background p-2" type="number"
                step={name === "years" ? "1" : "any"} value={raw[name]}
                onChange={event => setRaw({ ...raw, [name]: event.target.value })} />
            </label>
          ))}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => setRaw(defaults)}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3 break-words" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Net present value of selling and leasing versus holding</h2>
            <p className="text-3xl font-bold text-primary">{money.format(result.npv)}</p>
            <dl className="space-y-2 text-sm">
              {[
                ["Net proceeds at closing", result.initial],
                ["Present value of lease costs", -result.leasePV],
                ["Present value of ownership costs avoided", result.avoidedPV],
                ["Present value of the asset given up", -result.foregonePV],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-2"><dt>{label}</dt><dd>{money.format(Number(value))}</dd></div>
              ))}
            </dl>
            <CopyCalculatorResult text={`Modeled sale-leaseback NPV versus holding: ${money.format(result.npv)}`} />
          </> : <p role="alert">Enter non-negative amounts, 1–50 whole years, a discount rate from 0% to 100% and an annual lease change from −50% to 50%.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/sale-leaseback-value-calculator" />
    </div>
  );
}
