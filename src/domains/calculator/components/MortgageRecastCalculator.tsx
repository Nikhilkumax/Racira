"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { pmt } from "@/lib/auto/autoFinance";

export function calculateRecast(balance: number, apr: number, months: number, lumpSum: number, fee: number) {
  if (![balance, lumpSum, fee].every(amount => Number.isFinite(amount) && amount >= 0 && amount <= 1e9) ||
      balance < 0.01 || lumpSum > balance || !Number.isFinite(apr) || apr < 0 || apr > 100 ||
      !Number.isInteger(months) || months < 1 || months > 600) return null;
  const newBalance = balance - lumpSum;
  const oldPayment = pmt(balance, apr, months / 12);
  const payment = pmt(newBalance, apr, months / 12);
  const interestSaved = apr === 0 ? 0 : (oldPayment - payment) * months - lumpSum;
  return { newBalance, oldPayment, payment, monthlyReduction: oldPayment - payment, interestSaved, netSavings: interestSaved - fee };
}

export default function MortgageRecastCalculator() {
  return <NumericCalculator slug="mortgage-recast-calculator" printable
    fields={[
      { id: "balance", label: "Outstanding mortgage principal ($)", initial: 300000 },
      { id: "rate", label: "Contractual annual interest rate (%)", initial: 5.5 },
      { id: "months", label: "Months remaining", initial: 300 },
      { id: "lumpSum", label: "Principal payment before recast ($)", initial: 50000 },
      { id: "fee", label: "Recast fee paid in cash ($)", initial: 250 },
    ]}
    error="Enter a positive mortgage balance, a principal payment up to that balance, a rate of 0–100% and 1–600 whole months."
    evaluate={({ balance, rate, months, lumpSum, fee }) => {
      const result = calculateRecast(balance, rate, months, lumpSum, fee);
      return result && { label: "New monthly principal and interest", value: usd(result.payment), details: [
        ["Previous modeled payment", usd(result.oldPayment)], ["Monthly reduction", usd(result.monthlyReduction)],
        ["New principal", usd(result.newBalance)], ["Interest saved", usd(result.interestSaved)],
        ["Interest savings after the fee", usd(result.netSavings)],
      ] };
    }}
  />;
}
