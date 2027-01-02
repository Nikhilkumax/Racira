"use client";

import NumericCalculator, { number, percent, usd } from "./ui/NumericCalculator";
import { solvePeriodicYield } from "../lib/bond-yield";

export function calculateYieldToCall(price: number, face: number, couponRate: number, call: number, years: number, frequency: number) {
  if (![price, face, call].every(value => Number.isFinite(value) && value >= 0.01 && value <= 1e9) ||
      !Number.isFinite(couponRate) || couponRate < 0 || couponRate > 100 || ![1, 2, 4, 12].includes(frequency) ||
      !Number.isFinite(years) || years < 1 / frequency || years > 100) return null;
  const periods = Math.round(years * frequency);
  if (Math.abs(years * frequency - periods) > 1e-8) return null;
  const coupon = face * couponRate / 100 / frequency;
  const rate = solvePeriodicYield(price, call, coupon, periods);
  return rate === null ? null : { yield: rate * frequency * 100, coupon, premium: call - face, periods, currentYield: coupon * frequency / price * 100 };
}

export default function YieldToCallCalculator() {
  return <NumericCalculator slug="yield-to-call-calculator"
    fields={[
      { id: "price", label: "Purchase price ($)", initial: 1050 },
      { id: "face", label: "Face value ($)", initial: 1000 },
      { id: "coupon", label: "Annual coupon (%)", initial: 8 },
      { id: "call", label: "Call redemption amount ($)", initial: 1020 },
      { id: "years", label: "Years until the selected call date", initial: 5 },
      { id: "frequency", label: "Coupon frequency", initial: 2, options: [
        { value: 1, label: "Annual" }, { value: 2, label: "Semiannual" }, { value: 4, label: "Quarterly" }, { value: 12, label: "Monthly" },
      ] },
    ]}
    error="Enter positive purchase, face and call amounts and a term ending on a whole coupon period."
    evaluate={({ price, face, coupon, call, years, frequency }) => {
      const result = calculateYieldToCall(price, face, coupon, call, years, frequency);
      return result && { label: "Nominal annual yield to call", value: percent(result.yield, 4), details: [
        ["Coupon per period", usd(result.coupon)], ["Call price relative to face value", usd(result.premium)],
        ["Periods to the selected call date", number(result.periods, 0)], ["Current yield", percent(result.currentYield)],
      ] };
    }}
  />;
}
