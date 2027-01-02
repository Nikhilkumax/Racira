"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { debtToAssets } from "../lib/balance-sheet-ratios";

export function calculateTotalDebt(v: Record<string, number>) {
  return debtToAssets([v.mortgage, v.auto, v.student, v.cards, v.otherDebt],
    [v.property, v.cash, v.investments, v.otherAssets]);
}

export default function TotalDebtRatioCalculator() {
  return <NumericCalculator slug="total-debt-ratio-calculator"
    fields={[
      { id: "mortgage", label: "Mortgage debt ($)", initial: 200000 },
      { id: "auto", label: "Auto loan balances ($)", initial: 15000 },
      { id: "student", label: "Student loan balances ($)", initial: 25000 },
      { id: "cards", label: "Credit card balances ($)", initial: 5000 },
      { id: "otherDebt", label: "Other debt ($)", initial: 5000 },
      { id: "property", label: "Real estate market value ($)", initial: 350000 },
      { id: "cash", label: "Cash and deposits ($)", initial: 30000 },
      { id: "investments", label: "Investment assets ($)", initial: 75000 },
      { id: "otherAssets", label: "Vehicles and other assets ($)", initial: 45000 },
    ]}
    error="Use non-negative balances. The assets must total at least $0.01."
    evaluate={v => {
      const r = calculateTotalDebt(v);
      return r && { label: "Total debt as a percentage of assets", value: percent(r.ratio), details: [
        ["Total included debt", usd(r.totalDebt)], ["Total included assets", usd(r.totalAssets)], ["Net value of included assets", usd(r.equity)],
      ] };
    }}
  />;
}
