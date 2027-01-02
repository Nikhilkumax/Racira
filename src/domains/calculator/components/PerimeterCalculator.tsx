"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculatePerimeter(mode: string, a: number, b = 0, c = 0) {
  const valid = (value: number) => Number.isFinite(value) && value > 0 && value <= 1e100;
  if (!valid(a)) return null;
  if (mode === "square") return 4 * a;
  if (mode === "circle") return 2 * Math.PI * a;
  if (mode === "rectangle" && valid(b)) return 2 * (a + b);
  if (mode === "polygon" && Number.isSafeInteger(b) && b >= 3 && b <= 1e6) return a * b;
  if (mode !== "triangle" || !valid(b) || !valid(c)) return null;
  const [short, middle, long] = [a, b, c].sort((first, second) => first - second);
  return short > long - middle ? short + middle + long : null;
}

export default function PerimeterCalculator() {
  return <NumericCalculator slug="perimeter-calculator"
    modes={[{ id: "rectangle", label: "Rectangle" }, { id: "square", label: "Square" }, { id: "circle", label: "Circle" },
      { id: "triangle", label: "Triangle" }, { id: "polygon", label: "Regular polygon" }]}
    fields={[
      { id: "side", label: "Length of first or equal side", initial: 8, modes: ["rectangle", "square", "triangle", "polygon"] },
      { id: "radius", label: "Radius", initial: 5, modes: ["circle"] },
      { id: "width", label: "Width", initial: 5, modes: ["rectangle"] },
      { id: "b", label: "Length of second side", initial: 6, modes: ["triangle"] },
      { id: "c", label: "Length of third side", initial: 5, modes: ["triangle"] },
      { id: "count", label: "Number of equal sides", initial: 6, modes: ["polygon"] },
    ]}
    error="Enter positive lengths. A triangle needs sides that close, and a regular polygon must have at least three whole sides."
    evaluate={({ side, radius, width, b, c, count }, mode) => {
      const length = calculatePerimeter(mode, mode === "circle" ? radius : side, width ?? b ?? count, c);
      return length === null ? null : { label: mode === "circle" ? "Circumference" : "Perimeter", value: number(length, 8) };
    }}
  />;
}
