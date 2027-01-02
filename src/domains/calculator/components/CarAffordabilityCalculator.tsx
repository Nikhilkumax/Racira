"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateAffordability(payment: number, down: number, trade: number, due: number, fees: number, rate: number, months: number, tax: number) {
  if (sumBalances([payment, down, trade, due, fees]) === null || !Number.isInteger(months) || months < 1 || months > 360 ||
      ![rate, tax].every(value => Number.isFinite(value) && value >= 0 && value <= 100)) return null;
  const monthly = rate / 1200;
  const financing = monthly === 0 ? payment * months : payment * -Math.expm1(-months * Math.log1p(monthly)) / monthly;
  const netTrade = trade - due;
  const budgetAfterFees = financing + down + netTrade - fees;
  return { financing, netTrade, price: budgetAfterFees < 0 ? null : Math.floor(budgetAfterFees / (1 + tax / 100) * 100) / 100 };
}

export default function CarAffordabilityCalculator() {
  return <NumericCalculator slug="car-affordability-calculator"
    fields={[
      { id: "payment", label: "Maximum payment for the loan per month ($)", initial: 450 },
      { id: "down", label: "Cash down payment ($)", initial: 3000 },
      { id: "trade", label: "Trade-in allowance ($)", initial: 5000 },
      { id: "due", label: "Payoff owed on trade ($)", initial: 0 },
      { id: "fees", label: "Other fees included in the deal ($)", initial: 500 },
      { id: "rate", label: "Contract annual interest rate (%)", initial: 6.5 },
      { id: "months", label: "Term in whole months", initial: 60 },
      { id: "tax", label: "Sales tax rate on full purchase price (%)", initial: 7 },
    ]}
    error="Use non-negative budgets and fees, rates of 0–100% and 1–360 whole months."
    evaluate={({ payment, down, trade, due, fees, rate, months, tax }) => {
      const r = calculateAffordability(payment, down, trade, due, fees, rate, months, tax);
      return r && { label: "Highest modeled pre-tax vehicle price", value: r.price === null ? "Budget does not cover entered fees and trade payoff" : usd(r.price),
        details: [["Principal supported by payment budget", usd(r.financing)], ["Net trade equity", usd(r.netTrade)]] };
    }}
  />;
}
