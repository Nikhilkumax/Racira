"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";

export function calculateLtc(loan: number, cost: number, value: number, policy: number) {
  if (![loan, cost, value].every(amount => Number.isFinite(amount) && amount >= 0 && amount <= 1e12) || cost < 0.01 ||
      !Number.isFinite(policy) || policy < 0 || policy > 100) return null;
  const maximum = cost * policy / 100;
  return {
    ratio: loan / cost * 100, valueRatio: value >= 0.01 ? loan / value * 100 : null, maximum,
    equity: Math.max(0, cost - loan), excess: Math.max(0, loan - cost), withinLimit: loan <= maximum,
  };
}

export default function LoanToCostRatioCalculator() {
  return <NumericCalculator slug="loan-to-cost-ltc-ratio-calculator" printable
    fields={[
      { id: "loan", label: "Loan amount ($)", initial: 650000 },
      { id: "cost", label: "Total eligible project cost ($)", initial: 850000 },
      { id: "value", label: "Appraised value ($, use zero if unavailable)", initial: 1000000 },
      { id: "policy", label: "Quoted maximum loan-to-cost (%)", initial: 80 },
    ]}
    error="Use a positive project cost, non-negative balances and a maximum ratio between 0% and 100%."
    evaluate={({ loan, cost, value, policy }) => {
      const result = calculateLtc(loan, cost, value, policy);
      return result && { label: "Loan-to-cost ratio", value: percent(result.ratio), details: [
        ["Quoted limit comparison", result.withinLimit ? "Within the entered cost limit" : "Above the entered cost limit"],
        ["Loan cap at the entered ratio", usd(result.maximum)], ["Remaining project cost after the loan", usd(result.equity)],
        ["Loan above total cost", usd(result.excess)], ["Loan-to-value", result.valueRatio === null ? "Appraisal needed" : percent(result.valueRatio)],
      ] };
    }}
  />;
}
