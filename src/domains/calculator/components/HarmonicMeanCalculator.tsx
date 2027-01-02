"use client";

import NumericListCalculator from "./ui/NumericListCalculator";
import { number } from "./ui/NumericCalculator";

export function calculateHarmonicMean(values: number[]) {
  if (values.length < 1 || values.length > 1000 || !values.every(value => Number.isFinite(value) && value > 0)) return null;
  const smallest = Math.min(...values);
  const largest = Math.max(...values);
  const reciprocalSum = values.reduce((sum, value) => sum + smallest / value, 0);
  const scaledSum = values.reduce((sum, value) => sum + value / largest, 0);
  return { harmonic: smallest * (values.length / reciprocalSum), arithmetic: largest * (scaledSum / values.length) };
}

export default function HarmonicMeanCalculator() {
  return <NumericListCalculator slug="harmonic-mean-calculator" initial="1, 2, 4, 8, 16"
    error="Enter between one and 1,000 positive numbers. Zero and negative values are outside this harmonic mean model."
    evaluate={values => {
      const r = calculateHarmonicMean(values);
      return r && { label: "Harmonic mean", value: number(r.harmonic, 10),
        details: [["Arithmetic mean", number(r.arithmetic, 10)], ["Count", number(values.length, 0)]] };
    }}
  />;
}
