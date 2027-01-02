"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { amortize, pmt, totalInterest } from "@/lib/auto/autoFinance";

export function compareRebate(price: number, down: number, rebatePct: number, standard: number, low: number, months: number) {
  if (![price, down].every(amount => Number.isFinite(amount) && amount >= 0 && amount <= 1e9) ||
      price === 0 || down > price || ![rebatePct, standard, low].every(rate => Number.isFinite(rate) && rate >= 0 && rate <= 100) ||
      !Number.isInteger(months) || months < 1 || months > 360) return null;
  const principal = price - down;
  const rebate = Math.round(price * rebatePct) / 100;
  if (rebate > principal) return null;
  const rebateBalance = principal - rebate;
  const rebateRows = amortize(rebateBalance, standard, months / 12);
  const lowRows = amortize(principal, low, months / 12);
  const rebateInterest = totalInterest(rebateRows);
  const lowInterest = totalInterest(lowRows);
  const rebateCost = down + rebateBalance + rebateInterest;
  const lowCost = down + principal + lowInterest;
  const difference = (Math.round(lowCost * 100) - Math.round(rebateCost * 100)) / 100;
  let crossover: number | null = null;
  if (rebate > 0) {
    let cumulative = 0;
    for (let period = 0; period < months; period++) {
      cumulative += (rebateRows[period]?.interest ?? 0) - (lowRows[period]?.interest ?? 0);
      if (Math.round(cumulative * 100) >= Math.round(rebate * 100)) {
        crossover = period + 1;
        break;
      }
    }
  }
  return { rebate, rebateCost, lowCost, difference, crossover, rebateInterest, lowInterest,
    rebatePayment: pmt(rebateBalance, standard, months / 12), lowPayment: pmt(principal, low, months / 12) };
}

export default function CashBackVsLowInterestCalculator() {
  return <NumericCalculator slug="cash-back-vs-low-interest-calculator"
    fields={[
      { id: "price", label: "Vehicle price ($)", initial: 35000 },
      { id: "down", label: "Down payment ($)", initial: 5000 },
      { id: "rebatePct", label: "Rebate as a percentage of price (%)", initial: 4 },
      { id: "standard", label: "Annual rate with rebate (%)", initial: 6.9 },
      { id: "low", label: "Alternative annual rate (%)", initial: 2.9 },
      { id: "months", label: "Term in months", initial: 60 },
    ]}
    error="Use a positive price, rates from 0% to 100% and 1–360 whole months. Cash down plus rebate must fit within the price."
    evaluate={({ price, down, rebatePct, standard, low, months }) => {
      const result = compareRebate(price, down, rebatePct, standard, low, months);
      if (!result) return null;
      return {
        label: "Lower full-term purchase cost",
        value: result.difference > 0 ? "Rebate" : result.difference < 0 ? "Lower-rate offer" : "Same cost",
        details: [
          ["Difference over the full term", usd(Math.abs(result.difference))], ["Rebate applied at purchase", usd(result.rebate)],
          ["Rebate offer monthly payment", usd(result.rebatePayment)], ["Alternative monthly payment", usd(result.lowPayment)],
          ["Total spent with rebate", usd(result.rebateCost)], ["Total spent with alternative", usd(result.lowCost)],
          ["First month the rebate loses its early-payoff advantage", result.crossover === null ? "Unavailable within the loan term" : String(result.crossover)],
        ],
      };
    }}
  />;
}
