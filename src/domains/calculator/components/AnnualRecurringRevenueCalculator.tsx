"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateArr(opening: number, added: number, expansion: number, churn: number, contraction: number) {
  if (sumBalances([opening, added, expansion, churn, contraction]) === null ||
      (opening === 0 && expansion > 0) || churn + contraction > opening + expansion) return null;
  const existing = opening + expansion - churn - contraction;
  const closing = existing + added;
  const rate = opening > 0 ? closing / opening - 1 : null;
  const projection = rate === null ? null : opening * (1 + rate) ** 12 * 12;
  return { currentArr: opening * 12, closingArr: closing * 12, movement: closing - opening, retention: opening > 0 ? existing / opening * 100 : null,
    rate: rate === null ? null : rate * 100, projection: projection !== null && projection <= 1e13 ? projection : null };
}

export default function AnnualRecurringRevenueCalculator() {
  return <NumericCalculator slug="annual-recurring-revenue-calculator"
    fields={[
      { id: "opening", label: "Opening monthly recurring revenue ($)", initial: 50000 },
      { id: "added", label: "New monthly recurring revenue added ($)", initial: 2500 },
      { id: "expansion", label: "Expansion from the opening cohort ($)", initial: 1000 },
      { id: "churn", label: "Cancelled monthly recurring revenue ($)", initial: 800 },
      { id: "contraction", label: "Downgraded monthly recurring revenue ($)", initial: 200 },
    ]}
    error="Use non-negative movements. Losing revenue from the opening cohort cannot exceed its opening revenue plus expansion."
    evaluate={({ opening, added, expansion, churn, contraction }) => {
      const r = calculateArr(opening, added, expansion, churn, contraction);
      return r && { label: "Closing annualized recurring revenue", value: usd(r.closingArr), details: [
        ["Opening annualized recurring revenue", usd(r.currentArr)], ["Net monthly recurring revenue movement", usd(r.movement)],
        ["Opening cohort net revenue retention", r.retention === null ? "Unavailable with no opening cohort" : percent(r.retention)],
        ["Implied monthly growth", r.rate === null ? "Unavailable with zero opening MRR" : percent(r.rate)],
        ["12-month scenario at the same growth rate", r.projection === null ? "Unavailable at this scale or starting balance" : usd(r.projection)],
      ] };
    }}
  />;
}
