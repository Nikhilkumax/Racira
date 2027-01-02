"use client";

import NumericListCalculator from "./ui/NumericListCalculator";
import { number, percent } from "./ui/NumericCalculator";

export function calculateVariation(values: number[], mode: string) {
  if (!["sample", "population"].includes(mode) || values.length < (mode === "sample" ? 2 : 1) || values.length > 1000 ||
      !values.every(value => Number.isFinite(value) && value >= 0)) return null;
  const largest = Math.max(...values);
  if (largest === 0) return null;
  const normalized = values.map(value => value / largest);
  const mean = normalized.reduce((sum, value) => sum + value, 0) / normalized.length;
  const divisor = normalized.length - (mode === "sample" ? 1 : 0);
  const deviation = Math.sqrt(normalized.reduce((sum, value) => sum + (value - mean) ** 2, 0) / divisor);
  return { mean: mean * largest, deviation: deviation * largest, cv: deviation / mean * 100 };
}

export default function CoefficientOfVariationCalculator() {
  return <NumericListCalculator slug="coefficient-of-variation-calculator" initial="10, 12, 23, 23, 16, 23, 21, 16"
    modes={[["sample", "Sample standard deviation"], ["population", "Population standard deviation"]]}
    error="Enter non-negative measurements on a common ratio scale, including at least one positive value. Sample mode needs two or more values."
    evaluate={(values, mode) => {
      const r = calculateVariation(values, mode);
      return r && { label: "Coefficient of variation", value: percent(r.cv, 8),
        details: [["Count", number(values.length, 0)], ["Arithmetic mean", number(r.mean, 8)], ["Selected standard deviation", number(r.deviation, 8)]] };
    }}
  />;
}
