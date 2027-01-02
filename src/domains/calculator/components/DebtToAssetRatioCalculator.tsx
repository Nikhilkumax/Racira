"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { debtToAssets } from "../lib/balance-sheet-ratios";

export function calculateDebtToAsset(mode: string, v: Record<string, number>) {
  if (mode === "totals") return debtToAssets([v.debt], [v.assets]);
  if (mode === "details") return debtToAssets([v.mortgage, v.auto, v.cards, v.otherDebt],
    [v.property, v.cash, v.investments, v.otherAssets]);
  return null;
}

export default function DebtToAssetRatioCalculator() {
  return <NumericCalculator slug="debt-to-asset-ratio-calculator" printable
    modes={[{ id: "totals", label: "Enter totals" }, { id: "details", label: "Enter itemized balances" }]}
    fields={[
      { id: "debt", label: "Total selected debt ($)", initial: 250000, modes: ["totals"] },
      { id: "assets", label: "Total selected assets ($)", initial: 500000, modes: ["totals"] },
      { id: "mortgage", label: "Mortgage debt ($)", initial: 220000, modes: ["details"] },
      { id: "auto", label: "Auto loan balances ($)", initial: 20000, modes: ["details"] },
      { id: "cards", label: "Credit card balances ($)", initial: 5000, modes: ["details"] },
      { id: "otherDebt", label: "Other included debt ($)", initial: 5000, modes: ["details"] },
      { id: "property", label: "Property and vehicle value ($)", initial: 400000, modes: ["details"] },
      { id: "cash", label: "Cash ($)", initial: 20000, modes: ["details"] },
      { id: "investments", label: "Investments ($)", initial: 70000, modes: ["details"] },
      { id: "otherAssets", label: "Other included assets ($)", initial: 10000, modes: ["details"] },
    ]}
    error="Enter non-negative amounts and at least $0.01 of assets on a consistent measurement basis."
    evaluate={(v, mode) => {
      const r = calculateDebtToAsset(mode, v);
      return r && { label: "Debt-to-asset ratio", value: percent(r.ratio), details: [
        ["Included debt", usd(r.totalDebt)], ["Included assets", usd(r.totalAssets)], ["Assets less included debt", usd(r.equity)],
      ] };
    }}
  />;
}
