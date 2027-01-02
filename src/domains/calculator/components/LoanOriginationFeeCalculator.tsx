"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { pmt } from "@/lib/auto/autoFinance";

export function calculateOrigination(mode: string, price: number, downPct: number, feePct: number,
  other: number, rate: number, years: number) {
  if (!["upfront", "rolled", "deducted"].includes(mode) || !Number.isFinite(price) || price <= 0 || price > 1e9 ||
      !Number.isFinite(downPct) || downPct < 0 || downPct > 100 || !Number.isFinite(feePct) || feePct < 0 || feePct > 100 ||
      !Number.isFinite(other) || other < 0 || other > 1e9 || !Number.isFinite(rate) || rate < 0 || rate > 100 ||
      !Number.isInteger(years) || years < 1 || years > 50) return null;
  const cent = (amount: number) => Math.round(amount * 100) / 100;
  const deposit = cent(price * downPct / 100);
  const baseLoan = cent(price - deposit);
  const fee = cent(baseLoan * feePct / 100);
  const financed = baseLoan + (mode === "rolled" ? fee : 0);
  const disbursed = financed - (mode === "upfront" ? 0 : fee);
  const cashToClose = deposit + other + (mode === "rolled" ? 0 : fee);
  const payment = pmt(financed, rate, years);
  const paymentImpact = payment - pmt(baseLoan, rate, years);
  const interestImpact = mode === "rolled" && rate > 0 ? paymentImpact * years * 12 - fee : 0;
  return { fee, baseLoan, financed, disbursed, cashToClose, payment, paymentImpact, interestImpact };
}

export default function LoanOriginationFeeCalculator() {
  return <NumericCalculator slug="loan-origination-fee-calculator" printable
    modes={[{ id: "upfront", label: "Pay the fee upfront" }, { id: "rolled", label: "Finance the fee" }, { id: "deducted", label: "Deduct the fee from proceeds" }]}
    fields={[
      { id: "price", label: "Purchase price ($)", initial: 400000 },
      { id: "down", label: "Down payment (%)", initial: 20 },
      { id: "fee", label: "Origination fee on the base loan (%)", initial: 1 },
      { id: "other", label: "Other cash closing costs ($)", initial: 5000 },
      { id: "rate", label: "Annual interest rate (%)", initial: 6.5 },
      { id: "years", label: "Loan term in whole years", initial: 30 },
    ]}
    error="Enter a positive price, non-negative closing costs, percentages from 0–100% and a term from 1–50 whole years."
    evaluate={({ price, down, fee, other, rate, years }, mode) => {
      const result = calculateOrigination(mode, price, down, fee, other, rate, years);
      return result && { label: "Origination fee", value: usd(result.fee), details: [
        ["Base loan", usd(result.baseLoan)], ["Starting loan balance", usd(result.financed)], ["Disbursed toward purchase", usd(result.disbursed)],
        ["Cash required at closing", usd(result.cashToClose)], ["Monthly principal and interest", usd(result.payment)],
        ["Increase in monthly payment", usd(result.paymentImpact)], ["Additional interest on financing the fee", usd(result.interestImpact)],
      ] };
    }}
  />;
}
