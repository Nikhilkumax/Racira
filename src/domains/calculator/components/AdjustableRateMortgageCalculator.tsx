"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { pmt, totalInterest, yearlySchedule, type AmortRow } from "@/lib/auto/autoFinance";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateArm(price: number, down: number, term: number, initial: number, fixedMonths: number, interval: number,
  adjustment: number, firstLimit: number, laterLimit: number, floor: number, ceiling: number) {
  if (sumBalances([price, down]) === null || price <= 0 || down > price ||
      ![initial, firstLimit, laterLimit, floor, ceiling].every(rate => Number.isFinite(rate) && rate >= 0 && rate <= 100) ||
      floor > initial || ceiling < initial || !Number.isFinite(adjustment) || Math.abs(adjustment) > 100 ||
      ![term, fixedMonths, interval].every(Number.isInteger) || term < 1 || term > 600 ||
      fixedMonths < 0 || fixedMonths > term || interval < 1 || interval > 600) return null;
  const principal = price - down;
  const initialPayment = pmt(principal, initial, term / 12);
  let balance = principal;
  let rate = initial;
  let payment = initialPayment;
  let maxPayment = fixedMonths > 0 ? payment : 0;
  const rows: AmortRow[] = [];
  for (let month = 1; month <= term && balance > 0.005; month++) {
    if (month > fixedMonths && (month - fixedMonths - 1) % interval === 0) {
      const limit = month === fixedMonths + 1 ? firstLimit : laterLimit;
      const boundedChange = Math.max(-limit, Math.min(limit, adjustment));
      rate = Math.max(floor, Math.min(ceiling, rate + boundedChange));
      payment = pmt(balance, rate, (term - month + 1) / 12);
    }
    const interest = balance * rate / 1200;
    const principalPayment = month === term ? balance : Math.min(balance, Math.max(0, payment - interest));
    balance -= principalPayment;
    maxPayment = Math.max(maxPayment, interest + principalPayment);
    rows.push({ period: month, payment: interest + principalPayment, principal: principalPayment, interest, balance });
  }
  return { initialPayment, maxPayment, endingRate: rate, interest: totalInterest(rows),
    actualFirstPayment: rows[0]?.payment ?? 0, schedule: { monthly: rows, yearly: yearlySchedule(rows) } };
}

export default function AdjustableRateMortgageCalculator() {
  return <NumericCalculator slug="adjustable-rate-mortgage-calculator" printable
    fields={[
      { id: "price", label: "Property price ($)", initial: 400000 },
      { id: "down", label: "Cash down payment ($)", initial: 80000 },
      { id: "term", label: "Total loan term (months)", initial: 360 },
      { id: "initial", label: "Starting annual interest rate (%)", initial: 5.5 },
      { id: "fixed", label: "Initial period (months before first reset)", initial: 60 },
      { id: "interval", label: "Months between later resets", initial: 12 },
      { id: "adjustment", label: "Assumed change per reset (percentage points)", initial: .25 },
      { id: "first", label: "Maximum change on first reset (points)", initial: 2 },
      { id: "later", label: "Maximum change on later resets (points)", initial: 2 },
      { id: "floor", label: "Absolute annual interest rate floor (%)", initial: 0 },
      { id: "ceiling", label: "Absolute annual interest rate ceiling (%)", initial: 10.5 },
    ]}
    error="Enter valid amounts, whole months, and a floor and cap that contain the initial rate."
    evaluate={({ price, down, term, initial, fixed, interval, adjustment, first, later, floor, ceiling }) => {
      const r = calculateArm(price, down, term, initial, fixed, interval, adjustment, first, later, floor, ceiling);
      return r && { label: "First modeled monthly loan payment", value: usd(r.actualFirstPayment), schedule: r.schedule,
        details: [["Highest modeled monthly payment", usd(r.maxPayment)], ["Last modeled rate", percent(r.endingRate)], ["Modeled interest", usd(r.interest)]] };
    }}
  />;
}
