"use client";

import NumericCalculator, { number, percent, usd } from "./ui/NumericCalculator";
import { calculateApr } from "./aprApyLogic";
import { amortize, yearlySchedule } from "@/lib/auto/autoFinance";

export function calculateBusinessLoan(principal: number, interestRate: number, months: number, fee: number, availableCash: number) {
  if (!Number.isFinite(availableCash) || Math.abs(availableCash) > 1e9) return null;
  const loan = calculateApr({ loanAmount: principal, interestRate, loanTerm: months, originationFee: fee, otherFees: 0 });
  if (!loan) return null;
  const monthly = amortize(principal, interestRate, months / 12);
  return { ...loan, totalIncludingFee: loan.totalPaid + fee, coverage: availableCash / loan.monthlyPayment,
    schedule: { monthly, yearly: yearlySchedule(monthly) } };
}

export default function BusinessLoanPaymentCalculator() {
  return <NumericCalculator slug="business-loan-payment-calculator" printable
    fields={[
      { id: "principal", label: "Loan principal ($)", initial: 250000 },
      { id: "rate", label: "Contractual annual interest rate (%)", initial: 7.5 },
      { id: "months", label: "Term in months", initial: 60 },
      { id: "fee", label: "Origination fee withheld ($)", initial: 2500 },
      { id: "cash", label: "Monthly cash available for this debt service ($)", initial: 10000 },
    ]}
    error="Use a positive principal, fee below principal, interest of 0–100% and 1–600 whole months."
    evaluate={({ principal, rate, months, fee, cash }) => {
      const result = calculateBusinessLoan(principal, rate, months, fee, cash);
      return result && { label: "Monthly loan payment", value: usd(result.monthlyPayment), schedule: result.schedule, details: [
        ["Net loan proceeds", usd(result.netAmount)], ["Interest in the scheduled payments", usd(result.totalInterest)],
        ["Interest and withheld fee", usd(result.totalInterest + fee)], ["Nominal cost rate on net proceeds", percent(result.apr, 4)],
        ["Coverage from entered available cash", `${number(result.coverage, 3)}×`],
      ] };
    }}
  />;
}
