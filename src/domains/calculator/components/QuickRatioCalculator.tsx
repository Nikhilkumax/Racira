"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateQuickRatio(cash: number, securities: number, receivables: number, liabilities: number) {
  const quick = sumBalances([cash, securities, receivables]);
  if (quick === null || sumBalances([liabilities]) === null) return null;
  return { quick, ratio: liabilities > 0 ? quick / liabilities : null, cushion: quick - liabilities };
}

export default function QuickRatioCalculator() {
  return <NumericCalculator slug="quick-ratio-calculator"
    fields={[
      { id: "cash", label: "Cash and equivalents ($)", initial: 50000 },
      { id: "securities", label: "Eligible short-term marketable securities ($)", initial: 30000 },
      { id: "receivables", label: "Current net receivables ($)", initial: 80000 },
      { id: "liabilities", label: "Current liabilities ($)", initial: 100000 },
    ]}
    error="Enter non-negative amounts from the same balance-sheet date."
    evaluate={({ cash, securities, receivables, liabilities }) => {
      const r = calculateQuickRatio(cash, securities, receivables, liabilities);
      return r && { label: "Quick ratio", value: r.ratio === null ? "Unavailable with zero current liabilities" : `${number(r.ratio, 4)}×`,
        details: [["Quick assets", usd(r.quick)], ["Current liabilities", usd(liabilities)], ["Quick assets less current liabilities", usd(r.cushion)]] };
    }}
  />;
}
