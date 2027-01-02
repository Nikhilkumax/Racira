"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateGrossMargin(revenue: number, cost: number) {
  if (sumBalances([revenue, cost]) === null) return null;
  const profit = revenue - cost;
  return { profit, margin: revenue > 0 ? profit / revenue * 100 : null, markup: cost > 0 ? profit / cost * 100 : null };
}

export default function GrossMarginCalculator() {
  return <NumericCalculator slug="gross-margin-calculator"
    fields={[
      { id: "revenue", label: "Net sales revenue ($)", initial: 100 },
      { id: "cost", label: "Cost of sales ($)", initial: 60 },
    ]}
    error="Enter non-negative sales and cost of sales in the same currency and period."
    evaluate={({ revenue, cost }) => {
      const r = calculateGrossMargin(revenue, cost);
      return r && { label: "Gross margin", value: r.margin === null ? "Unavailable with zero sales" : percent(r.margin), details: [
        ["Gross profit", usd(r.profit)], ["Markup on cost", r.markup === null ? "Unavailable with zero cost" : percent(r.markup)],
      ] };
    }}
  />;
}
