"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";
import { fixedMonthlyLoan } from "../lib/fixed-monthly-loan";

export function compareEarlyPayoff(balance: number, rate: number, months: number, extra: number, lump: number, lumpMonth: number) {
  const original = fixedMonthlyLoan(balance, rate, months);
  const accelerated = fixedMonthlyLoan(balance, rate, months, extra, lump, lumpMonth);
  if (!original || !accelerated) return null;
  return {
    original, accelerated, interestSaved: Math.max(0, original.interest - accelerated.interest),
    monthsSaved: original.monthsPaid - accelerated.monthsPaid,
  };
}

export default function EarlyLoanPayoffSavingsCalculator() {
  return <NumericCalculator slug="early-loan-payoff-savings-calculator" printable
    fields={[
      { id: "balance", label: "Current loan balance ($)", initial: 18000 },
      { id: "rate", label: "Contract annual interest rate (%)", initial: 7.2 },
      { id: "months", label: "Scheduled months remaining", initial: 54 },
      { id: "extra", label: "Extra principal each month ($)", initial: 150 },
      { id: "lump", label: "One-time additional principal ($)", initial: 2000 },
      { id: "lumpMonth", label: "Month of one-time payment", initial: 1 },
    ]}
    error="Use non-negative principal and extras, a rate of 0–100% and 1–600 whole months. A lump sum requires a month within the schedule."
    evaluate={({ balance, rate, months, extra, lump, lumpMonth }) => {
      const r = compareEarlyPayoff(balance, rate, months, extra, lump, lumpMonth);
      return r && { label: "Estimated interest saved", value: usd(r.interestSaved), schedule: r.accelerated.schedule,
        details: [["Required monthly payment before extras", usd(r.original.payment)], ["Months saved", number(r.monthsSaved)],
          ["Accelerated payoff months", number(r.accelerated.monthsPaid)], ["Original scheduled interest", usd(r.original.interest)],
          ["Accelerated interest", usd(r.accelerated.interest)]] };
    }}
  />;
}
