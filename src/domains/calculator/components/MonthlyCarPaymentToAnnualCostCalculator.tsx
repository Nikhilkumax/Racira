"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateAnnualCarCost(payment: number, remainingMonths: number, costs: number[]) {
  const running = sumBalances(costs);
  if (running === null || sumBalances([payment]) === null || !Number.isInteger(remainingMonths) || remainingMonths < 0 || remainingMonths > 600) return null;
  const loanYear = payment * Math.min(remainingMonths, 12);
  return { annual: loanYear + running, loanYear, running, monthly: (loanYear + running) / 12,
    fiveYear: payment * Math.min(remainingMonths, 60) + running * 5 };
}

export default function MonthlyCarPaymentToAnnualCostCalculator() {
  return <NumericCalculator slug="monthly-car-payment-to-annual-cost-calculator" printable
    fields={[
      { id: "payment", label: "Monthly car payment ($)", initial: 550 },
      { id: "months", label: "Payments remaining", initial: 60 },
      { id: "insurance", label: "Annual insurance ($)", initial: 1800 },
      { id: "fuel", label: "Annual fuel or charging ($)", initial: 2400 },
      { id: "maintenance", label: "Annual maintenance ($)", initial: 800 },
      { id: "registration", label: "Annual registration ($)", initial: 400 },
      { id: "parking", label: "Annual parking and tolls ($)", initial: 600 },
    ]}
    error="Use non-negative payments and costs and a whole remaining payment count from 0 to 600."
    evaluate={({ payment, months, insurance, fuel, maintenance, registration, parking }) => {
      const r = calculateAnnualCarCost(payment, months, [insurance, fuel, maintenance, registration, parking]);
      return r && { label: "Estimated next 12 months' cash cost", value: usd(r.annual), details: [
        ["Loan payments during the next year", usd(r.loanYear)], ["Operating charges", usd(r.running)],
        ["Average monthly cost over next year", usd(r.monthly)], ["Five-year cash cost with these inputs", usd(r.fiveYear)],
      ] };
    }}
  />;
}
