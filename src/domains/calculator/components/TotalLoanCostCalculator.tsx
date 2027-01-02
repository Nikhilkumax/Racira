"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { fixedMonthlyLoan } from "../lib/fixed-monthly-loan";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateTotalLoan(mode: string, principal: number, rate: number, months: number, origination: number, document: number) {
  const fees = sumBalances([origination, document]);
  if (sumBalances([principal]) === null || fees === null || !["upfront", "financed"].includes(mode)) return null;
  const upfront = mode === "upfront" ? fees : 0;
  const financed = principal + (mode === "financed" ? fees : 0);
  const schedule = fixedMonthlyLoan(financed, rate, months);
  return schedule && { ...schedule, total: schedule.paid + upfront, financingCost: schedule.interest + fees, financed, upfront };
}

export default function TotalLoanCostCalculator() {
  return <NumericCalculator slug="total-loan-cost-calculator" printable
    modes={[{ id: "upfront", label: "Fees paid upfront" }, { id: "financed", label: "Fees financed with the loan" }]}
    fields={[
      { id: "principal", label: "Underlying loan principal before these fees ($)", initial: 25000 },
      { id: "rate", label: "Contract annual interest rate (%)", initial: 8.4 },
      { id: "months", label: "Number of monthly payments", initial: 60 },
      { id: "origination", label: "Origination fee ($)", initial: 250 },
      { id: "document", label: "Documentation fee ($)", initial: 150 },
    ]}
    error="Use non-negative amounts, a rate of 0–100% and 1–600 whole months."
    evaluate={({ principal, rate, months, origination, document }, mode) => {
      const r = calculateTotalLoan(mode, principal, rate, months, origination, document);
      return r && { label: "Total loan-related outlay", value: usd(r.total), schedule: r.schedule,
        details: [["Scheduled monthly payment", usd(r.payment)], ["Financed amount", usd(r.financed)], ["Fees paid upfront", usd(r.upfront)],
          ["Interest paid", usd(r.interest)], ["Interest and all entered fees", usd(r.financingCost)]] };
    }}
  />;
}
