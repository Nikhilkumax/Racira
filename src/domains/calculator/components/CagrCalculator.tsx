"use client";

import NumericCalculator, { number, percent, usd } from "./ui/NumericCalculator";

export function calculateGrowth(mode: string, start: number, end: number, years: number, rate: number) {
  if (!Number.isFinite(start) || start <= 0 || start > 1e12) return null;
  if (mode === "cagr") {
    if (!Number.isFinite(end) || end < 0 || end > 1e12 || !Number.isFinite(years) || years < 0.01 || years > 200) return null;
    const annualRate = (end === 0 ? -1 : Math.expm1(Math.log(end / start) / years)) * 100;
    return Number.isFinite(annualRate) && Math.abs(annualRate) <= 1e12 ? annualRate : null;
  }
  if (!Number.isFinite(rate) || rate < -100 || rate > 1000) return null;
  if (mode === "future") {
    if (!Number.isFinite(years) || years < 0 || years > 200) return null;
    const future = start * (1 + rate / 100) ** years;
    return future <= 1e12 ? future : null;
  }
  if (mode !== "years" || !Number.isFinite(end) || end <= 0 || end > 1e12) return null;
  if (end === start) return 0;
  if (rate === 0 || rate === -100) return null;
  const duration = Math.log(end / start) / Math.log1p(rate / 100);
  return duration > 0 && duration <= 200 ? duration : null;
}

export default function CagrCalculator() {
  return <NumericCalculator slug="cagr-calculator"
    modes={[{ id: "cagr", label: "Find the annual growth rate" }, { id: "future", label: "Find the future value" }, { id: "years", label: "Find the years required" }]}
    fields={[
      { id: "start", label: "Starting value", initial: 10000 },
      { id: "end", label: "Ending or target value", initial: 20000, modes: ["cagr", "years"] },
      { id: "years", label: "Years elapsed", initial: 5, modes: ["cagr", "future"] },
      { id: "rate", label: "Annual growth rate (%)", initial: 8, modes: ["future", "years"] },
    ]}
    error="Check the starting and ending values, time and rate. The target must be reachable in the specified growth direction."
    evaluate={({ start, end, years, rate }, mode) => {
      const result = calculateGrowth(mode, start, end, years, rate);
      if (result === null) return null;
      if (mode === "years") return { label: "Time to target", value: `${number(result, 3)} years`, details: [["Approximate months", number(result * 12, 2)]] };
      if (mode === "future") return { label: "Future value", value: usd(result), details: [["Change over the period", usd(result - start)]] };
      return { label: "Compound annual growth rate", value: percent(result, 4), details: [["Total return", percent((end / start - 1) * 100)]] };
    }}
  />;
}
