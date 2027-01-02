"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateSafetyMargin(sales: number, breakEven: number) {
  if (sumBalances([sales, breakEven]) === null) return null;
  const margin = sales - breakEven;
  return { margin, percent: sales === 0 ? null : margin / sales * 100 };
}

export default function MarginOfSafetyPercentageCalculator() {
  return <NumericCalculator slug="margin-of-safety-percentage-calculator" printable
    fields={[
      { id: "sales", label: "Actual or forecast sales ($)", initial: 250000 },
      { id: "breakEven", label: "Break-even sales for the same period ($)", initial: 175000 },
    ]}
    error="Enter non-negative sales amounts on a consistent price, cost and period basis."
    evaluate={({ sales, breakEven }) => {
      const r = calculateSafetyMargin(sales, breakEven);
      return r && { label: "Margin of safety", value: r.percent === null ? "Unavailable with zero sales" : percent(r.percent), details: [
        ["Sales above or below break-even", usd(r.margin)], ["Actual or forecast sales", usd(sales)], ["Break-even sales", usd(breakEven)],
      ] };
    }}
  />;
}
