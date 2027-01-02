"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateHousingRatio(mode: string, income: number, items: number[], target: number) {
  const costs = sumBalances(items);
  if (!["annual", "monthly"].includes(mode) || costs === null || !Number.isFinite(income) || income < .01 || income > 1e12 ||
      !Number.isFinite(target) || target < 0 || target > 100) return null;
  const monthly = mode === "annual" ? income / 12 : income;
  const cap = monthly * target / 100;
  return { monthly, costs, ratio: costs / monthly * 100, remaining: monthly - costs, cap, gap: cap - costs };
}

export default function HousingRatioCalculator() {
  return <NumericCalculator slug="housing-ratio-calculator" printable
    modes={[{ id: "annual", label: "Annual gross income" }, { id: "monthly", label: "Monthly gross income" }]}
    fields={[
      { id: "annual", label: "Annual gross income ($)", initial: 120000, modes: ["annual"] },
      { id: "monthly", label: "Monthly gross income ($)", initial: 10000, modes: ["monthly"] },
      { id: "pi", label: "Monthly mortgage principal and interest ($)", initial: 2200 },
      { id: "tax", label: "Monthly property tax ($)", initial: 400 },
      { id: "insurance", label: "Monthly homeowners insurance ($)", initial: 150 },
      { id: "hoa", label: "Monthly association charges ($)", initial: 200 },
      { id: "pmi", label: "Monthly mortgage insurance ($)", initial: 0 },
      { id: "target", label: "Housing ratio used for your scenario (%)", initial: 28 },
    ]}
    error="Use positive gross income, non-negative monthly costs and a comparison ratio from 0% to 100%."
    evaluate={({ annual, monthly, pi, tax, insurance, hoa, pmi, target }, mode) => {
      const r = calculateHousingRatio(mode, annual ?? monthly, [pi, tax, insurance, hoa, pmi], target);
      return r && { label: "Housing costs as a share of gross income", value: percent(r.ratio), details: [
        ["Included monthly housing costs", usd(r.costs)], ["Monthly gross income", usd(r.monthly)],
        ["Monthly housing amount at the entered ratio", usd(r.cap)], ["Headroom against the entered ratio", usd(r.gap)],
        ["Gross monthly income less housing costs", usd(r.remaining)],
      ] };
    }}
  />;
}
