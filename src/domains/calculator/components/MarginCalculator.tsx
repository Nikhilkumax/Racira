"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { calculateGrossMargin } from "./GrossMarginCalculator";

export function solveMargin(mode: string, cost: number, revenue: number, margin: number, markup: number) {
  if (mode === "costMargin") {
    if (!Number.isFinite(margin) || margin >= 100 || cost <= 0) return null;
    revenue = cost / (1 - margin / 100);
  } else if (mode === "revenueMargin") {
    if (!Number.isFinite(margin) || margin > 100 || revenue <= 0) return null;
    cost = revenue * (1 - margin / 100);
  } else if (mode === "costMarkup") {
    if (!Number.isFinite(markup) || markup < -100 || cost <= 0) return null;
    revenue = cost * (1 + markup / 100);
  } else if (mode !== "costRevenue") return null;
  const result = calculateGrossMargin(revenue, cost);
  return result && { ...result, cost, revenue };
}

export default function MarginCalculator() {
  return <NumericCalculator slug="margin-calculator"
    modes={[{ id: "costRevenue", label: "Find margin and markup from cost and revenue" }, { id: "costMargin", label: "Find revenue from cost and margin" },
      { id: "revenueMargin", label: "Find cost from revenue and margin" }, { id: "costMarkup", label: "Find revenue from cost and markup" }]}
    fields={[
      { id: "cost", label: "Cost ($)", initial: 60, modes: ["costRevenue", "costMargin", "costMarkup"] },
      { id: "revenue", label: "Revenue ($)", initial: 100, modes: ["costRevenue", "revenueMargin"] },
      { id: "margin", label: "Target margin (% of revenue)", initial: 40, modes: ["costMargin", "revenueMargin"] },
      { id: "markup", label: "Markup (% of cost)", initial: 50, modes: ["costMarkup"] },
    ]}
    error="Enter valid amounts and percentages. Solving revenue from cost requires positive cost and a margin below 100%."
    evaluate={({ cost, revenue, margin, markup }, mode) => {
      const r = solveMargin(mode, cost, revenue, margin, markup);
      return r && { label: "Gross profit", value: usd(r.profit), details: [
        ["Revenue", usd(r.revenue)], ["Cost", usd(r.cost)],
        ["Gross margin", r.margin === null ? "Unavailable with zero revenue" : percent(r.margin, 6)],
        ["Markup", r.markup === null ? "Unavailable with zero cost" : percent(r.markup, 6)],
      ] };
    }}
  />;
}
