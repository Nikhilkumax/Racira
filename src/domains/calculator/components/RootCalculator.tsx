"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateRoot(value: number, degree: number) {
  if (!Number.isFinite(value) || !Number.isSafeInteger(degree) || degree === 0 || Math.abs(degree) > 1e6 ||
      (value === 0 && degree < 0)) return null;
  const magnitude = Math.abs(value) ** (1 / degree);
  if (!Number.isFinite(magnitude)) return null;
  if (value >= 0) return { real: magnitude, imaginary: 0 };
  if (degree % 2 !== 0) return { real: -magnitude, imaginary: 0 };
  return { real: Math.abs(degree) === 2 ? 0 : magnitude * Math.cos(Math.PI / degree),
    imaginary: magnitude * Math.sin(Math.PI / degree) };
}

export default function RootCalculator() {
  return <NumericCalculator slug="root-calculator"
    fields={[{ id: "value", label: "Radicand", initial: 81 }, { id: "degree", label: "Nonzero whole degree", initial: 2 }]}
    error="Use a nonzero whole degree up to one million in magnitude. Zero has no reciprocal root, and results must be finite."
    evaluate={({ value, degree }) => {
      const r = calculateRoot(value, degree);
      if (!r) return null;
      const imag = `${number(Math.abs(r.imaginary), 12)}i`;
      return { label: r.imaginary === 0 ? "Real root" : "Principal complex root",
        value: r.imaginary === 0 ? number(r.real, 12) : r.real === 0 ? `${r.imaginary < 0 ? "−" : ""}${imag}` :
          `${number(r.real, 12)} ${r.imaginary < 0 ? "−" : "+"} ${imag}` };
    }}
  />;
}
