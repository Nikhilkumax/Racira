"use client";

import { useState } from "react";
import { number, percent, usd } from "./ui/NumericCalculator";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import { readCalculatorNumber } from "../lib/read-number";
import PopularCalculators from "@/components/PopularCalculators";

export function calculateProfitability(initial: number, flows: number[], discount: number) {
  if (!Number.isFinite(initial) || initial < 0.01 || initial > 1e12 ||
      flows.length < 1 || flows.length > 50 || !flows.every(flow => Number.isFinite(flow) && Math.abs(flow) <= 1e12) ||
      !Number.isFinite(discount) || discount < -50 || discount > 100) return null;
  const pv = (rate: number) => flows.reduce((sum, flow, index) => sum + flow / (1 + rate) ** (index + 1), 0);
  const discounted = pv(discount / 100);
  if (Math.abs(discounted) > 1e12) return null;
  let irr: number | null = null;
  if (flows.every(flow => flow >= 0) && flows.some(flow => flow > 0)) {
    let low = -0.9999;
    let high = 100;
    if (pv(low) >= initial && pv(high) <= initial) {
      for (let count = 0; count < 96; count++) {
        const middle = (low + high) / 2;
        if (pv(middle) > initial) low = middle;
        else high = middle;
      }
      irr = (low + high) * 50;
    }
  }
  return { ratio: discounted / initial, npv: discounted - initial, discounted, irr };
}

const defaults = { investment: "500000", discount: "10", flows: "120000, 150000, 180000, 200000, 210000" };

export default function ProfitabilityIndexCalculator() {
  const [input, setInput] = useState(defaults);
  const flows = input.flows.split(",").map(readCalculatorNumber);
  const result = calculateProfitability(readCalculatorNumber(input.investment), flows, readCalculatorNumber(input.discount));
  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          <label className="grid min-w-0 gap-1 text-sm font-medium">Initial investment ($)
            <input type="number" step="any" value={input.investment} className="min-w-0 rounded-md border p-2"
              onChange={event => setInput({ ...input, investment: event.target.value })} />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">Annual discount rate (%)
            <input type="number" step="any" value={input.discount} className="min-w-0 rounded-md border p-2"
              onChange={event => setInput({ ...input, discount: event.target.value })} />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">Annual cash flows, separated by commas
            <textarea rows={3} maxLength={3000} value={input.flows} className="min-w-0 rounded-md border p-2"
              onChange={event => setInput({ ...input, flows: event.target.value })} />
          </label>
          <button type="button" className="justify-self-start rounded-md border px-3 py-2" onClick={() => setInput(defaults)}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3 [overflow-wrap:anywhere]" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Profitability index</h2>
            <p className="text-3xl font-bold text-primary">{number(result.ratio, 4)}</p>
            <p>Present value of later cash flows: {usd(result.discounted)}</p>
            <p>Net present value: {usd(result.npv)}</p>
            <p>Internal rate of return: {result.irr === null ? "Unavailable for these cash flows" : percent(result.irr, 4)}</p>
            <CopyCalculatorResult text={`Profitability index: ${number(result.ratio, 4)}; net present value: ${usd(result.npv)}`} />
          </> : <p role="alert">Enter a positive investment, 1–50 valid cash flows and a discount rate from −50% to 100%. Check the scale of your inputs.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/profitability-index-calculator" />
    </div>
  );
}
