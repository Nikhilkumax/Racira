"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateSequence(mode: string, first: number, factor: number, count: number) {
  if (!Number.isInteger(count) || count < 1 || count > 1000) return null;
  if (mode === "fibonacci") {
    const terms: string[] = [];
    let a = BigInt(0);
    let b = BigInt(1);
    let sum = BigInt(0);
    for (let index = 0; index < count; index++) {
      terms.push(a.toString());
      sum += a;
      [a, b] = [b, a + b];
    }
    return { terms, sum: sum.toString() };
  }
  if (!["arithmetic", "geometric"].includes(mode) || ![first, factor].every(value => Number.isFinite(value) && Math.abs(value) <= 1e100)) return null;
  const terms: string[] = [];
  let term = first;
  let sum = 0;
  for (let index = 0; index < count; index++) {
    sum += term;
    if (!Number.isFinite(term) || !Number.isFinite(sum)) return null;
    terms.push(number(term, 10));
    term = mode === "arithmetic" ? first + (index + 1) * factor : term * factor;
  }
  return { terms, sum: number(sum, 10) };
}

export default function NumberSequenceCalculator() {
  return <NumericCalculator slug="number-sequence-calculator"
    modes={[{ id: "arithmetic", label: "Arithmetic" }, { id: "geometric", label: "Geometric" }, { id: "fibonacci", label: "Fibonacci starting with 0, 1" }]}
    fields={[
      { id: "first", label: "First term", initial: 2, modes: ["arithmetic", "geometric"] },
      { id: "difference", label: "Common difference", initial: 3, modes: ["arithmetic"] },
      { id: "ratio", label: "Common ratio", initial: 2, modes: ["geometric"] },
      { id: "count", label: "Number of terms", initial: 10 },
    ]}
    error="Enter 1–1,000 whole terms and values that keep the sequence and its total within the supported numeric range."
    evaluate={({ first, difference, ratio, count }, mode) => {
      const result = calculateSequence(mode, first, difference ?? ratio, count);
      return result && { label: "Sum of the requested terms", value: result.sum, details: [
        ["Last term", result.terms.at(-1) ?? ""], [count <= 24 ? "Terms" : "First 24 terms", result.terms.slice(0, 24).join(", ")],
        ["Total term count", number(count, 0)],
      ] };
    }}
  />;
}
