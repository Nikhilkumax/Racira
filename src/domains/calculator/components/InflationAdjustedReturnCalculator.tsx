"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";

export function calculateRealReturn(principal: number, nominal: number, inflation: number, years: number) {
  if (!Number.isFinite(principal) || principal < 0 || principal > 1e12 ||
      !Number.isFinite(nominal) || nominal < -100 || nominal > 1000 ||
      !Number.isFinite(inflation) || inflation <= -100 || inflation > 1000 ||
      !Number.isFinite(years) || years < 0 || years > 200) return null;
  const realGrowth = (1 + nominal / 100) / (1 + inflation / 100);
  const nominalEnding = principal * (1 + nominal / 100) ** years;
  const purchasingPower = principal * realGrowth ** years;
  return Number.isFinite(realGrowth) && Number.isFinite(nominalEnding) && Number.isFinite(purchasingPower)
    ? { real: (realGrowth - 1) * 100, nominalEnding, purchasingPower } : null;
}

export default function InflationAdjustedReturnCalculator() {
  return <NumericCalculator slug="inflation-adjusted-return-calculator"
    fields={[
      { id: "principal", label: "Starting value ($)", initial: 10000 },
      { id: "nominal", label: "Nominal annual return (%)", initial: 8 },
      { id: "inflation", label: "Annual price inflation (%)", initial: 3 },
      { id: "years", label: "Years", initial: 10 },
    ]}
    error="Enter a non-negative starting value and term, a nominal return at or above −100%, and inflation greater than −100%."
    evaluate={({ principal, nominal, inflation, years }) => {
      const r = calculateRealReturn(principal, nominal, inflation, years);
      return r && { label: "Annual real return", value: percent(r.real, 6),
        details: [["Ending amount in future dollars", usd(r.nominalEnding)], ["Purchasing power in today's dollars", usd(r.purchasingPower)]] };
    }}
  />;
}
