"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateAssetCoverage(assets: number, intangibles: number, current: number, short: number, totalDebt: number) {
  if (sumBalances([assets, intangibles, current, short, totalDebt]) === null ||
      intangibles > assets || short > current || short > totalDebt) return null;
  const tangible = assets - intangibles;
  const nonDebt = current - short;
  const available = tangible - nonDebt;
  const ratio = totalDebt === 0 ? null : available / totalDebt;
  return { tangible, nonDebt, available, ratio: ratio !== null && Number.isFinite(ratio) ? ratio : null };
}

export default function AssetCoverageRatioCalculator() {
  return <NumericCalculator slug="asset-coverage-ratio-calculator"
    fields={[
      { id: "assets", label: "Total book assets ($)", initial: 10000000 },
      { id: "intangibles", label: "Intangible assets included above ($)", initial: 1500000 },
      { id: "current", label: "Total current liabilities ($)", initial: 2000000 },
      { id: "short", label: "Short-term debt included in current liabilities ($)", initial: 500000 },
      { id: "debt", label: "Total debt including the short-term debt above ($)", initial: 3000000 },
    ]}
    error="Use non-negative balances. The short-term debt cannot exceed either total debt or current liabilities, and intangibles cannot exceed assets."
    evaluate={({ assets, intangibles, current, short, debt }) => {
      const r = calculateAssetCoverage(assets, intangibles, current, short, debt);
      return r && { label: "Tangible asset coverage", value: r.ratio === null ? "Unavailable for the entered debt" : `${number(r.ratio, 4)}×`,
        details: [["Tangible assets", usd(r.tangible)], ["Non-debt current liabilities", usd(r.nonDebt)], ["Net assets in the coverage numerator", usd(r.available)]] };
    }}
  />;
}
