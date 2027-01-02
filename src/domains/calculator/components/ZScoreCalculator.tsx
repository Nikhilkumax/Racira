"use client";

import NumericCalculator, { number, percent } from "./ui/NumericCalculator";

function normalUpperTail(z: number) {
  const t = 1 / (1 + 0.2316419 * z);
  const polynomial = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return Math.exp(-z * z / 2) * polynomial / Math.sqrt(2 * Math.PI);
}

export function calculateZScore(value: number, mean: number, deviation: number) {
  if (![value, mean, deviation].every(n => Number.isFinite(n) && Math.abs(n) <= 1e150) || deviation <= 0) return null;
  const z = (value - mean) / deviation;
  if (!Number.isFinite(z)) return null;
  if (z === 0) return { z, below: 0.5, above: 0.5, twoTail: 1 };
  const tail = normalUpperTail(Math.abs(z));
  return { z, below: z > 0 ? 1 - tail : tail, above: z < 0 ? 1 - tail : tail, twoTail: 2 * tail };
}

export default function ZScoreCalculator() {
  return <NumericCalculator slug="z-score-calculator"
    fields={[
      { id: "value", label: "Observed value", initial: 75 },
      { id: "mean", label: "Reference mean", initial: 60 },
      { id: "deviation", label: "Reference standard deviation", initial: 10 },
    ]}
    error="Enter finite observation and mean values and a standard deviation greater than zero."
    evaluate={({ value, mean, deviation }) => {
      const r = calculateZScore(value, mean, deviation);
      return r && { label: "Z-score", value: number(r.z, 8),
        details: [["Normal model: percent below", percent(r.below * 100, 6)], ["Normal model: percent above", percent(r.above * 100, 6)],
          ["Normal model: two-tail probability", percent(r.twoTail * 100, 6)]] };
    }}
  />;
}
