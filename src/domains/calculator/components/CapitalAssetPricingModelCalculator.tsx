"use client";

import NumericCalculator, { number, percent } from "./ui/NumericCalculator";

export function calculateCapm(riskFree: number, beta: number, market: number) {
  if (![riskFree, market].every(value => Number.isFinite(value) && value >= -100 && value <= 300) ||
      !Number.isFinite(beta) || Math.abs(beta) > 100) return null;
  const marketPremium = market - riskFree;
  const assetPremium = beta * marketPremium;
  return { marketPremium, assetPremium, expected: riskFree + assetPremium };
}

export default function CapitalAssetPricingModelCalculator() {
  return <NumericCalculator slug="capital-asset-pricing-model-calculator"
    fields={[
      { id: "riskFree", label: "Risk-free rate (%)", initial: 4.5 },
      { id: "beta", label: "Asset beta relative to this market", initial: 1.2 },
      { id: "market", label: "Expected market return (%)", initial: 10.5 },
    ]}
    error="Enter rates from −100% to 300% and a beta between −100 and 100."
    evaluate={({ riskFree, beta, market }) => {
      const result = calculateCapm(riskFree, beta, market);
      return result && {
        label: "CAPM expected return", value: percent(result.expected),
        details: [["Market risk premium", percent(result.marketPremium)], ["Asset risk premium", percent(result.assetPremium)],
          ["Beta used", number(beta, 4)]],
      };
    }}
  />;
}
