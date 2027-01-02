"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateNthRoot(value: number, order: number) {
  if (!Number.isFinite(value) || !Number.isSafeInteger(order) || order < 1 || order > 1e6 || (value < 0 && order % 2 === 0)) return null;
  if (order === 1 || value === 0) return value;
  const magnitude = Math.abs(value) ** (1 / order);
  return value < 0 ? -magnitude : magnitude;
}

export default function NthRootCalculator() {
  return <NumericCalculator slug="nth-root-calculator"
    fields={[{ id: "value", label: "Radicand", initial: 64 }, { id: "order", label: "Root degree", initial: 3 }]}
    error="Use a positive whole degree up to one million. A negative radicand needs an odd degree for a real root."
    evaluate={({ value, order }) => {
      const root = calculateNthRoot(value, order);
      return root === null ? null : { label: "Principal real root", value: number(root, 12),
        details: [["Degree", number(order, 0)], ["Radicand", number(value, 12)]] };
    }}
  />;
}
