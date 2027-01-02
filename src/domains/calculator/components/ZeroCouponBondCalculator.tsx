"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";

export function calculateZeroCoupon(face: number, yieldPercent: number, years: number) {
  if (!Number.isFinite(face) || face < 0.01 || face > 1e9 || !Number.isFinite(yieldPercent) ||
      yieldPercent <= -100 || yieldPercent > 100 || !Number.isFinite(years) || years <= 0 || years > 100) return null;
  const logGrowth = years * Math.log1p(yieldPercent / 100);
  const price = face * Math.exp(-logGrowth);
  const totalReturn = Math.expm1(logGrowth) * 100;
  if (price < 0.005 || price > 1e12 || !Number.isFinite(totalReturn)) return null;
  return { price, discount: face - price, totalReturn };
}

export default function ZeroCouponBondCalculator() {
  return <NumericCalculator slug="zero-coupon-bond-calculator"
    fields={[
      { id: "face", label: "Redemption value at maturity ($)", initial: 10000 },
      { id: "yieldPercent", label: "Effective annual yield (%)", initial: 5 },
      { id: "years", label: "Years until redemption", initial: 10 },
    ]}
    error="Use a positive redemption value and term up to 100 years, with yield above −100% and at most 100%."
    evaluate={({ face, yieldPercent, years }) => {
      const result = calculateZeroCoupon(face, yieldPercent, years);
      return result && { label: "Present value", value: usd(result.price), details: [
        ["Amount at redemption", usd(face)], ["Dollar difference at redemption", usd(result.discount)],
        ["Total return over the modeled term", percent(result.totalReturn)],
      ] };
    }}
  />;
}
