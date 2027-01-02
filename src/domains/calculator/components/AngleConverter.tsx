"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

const units = [
  { label: "Degrees", perTurn: 360 }, { label: "Radians", perTurn: 2 * Math.PI }, { label: "Gradians", perTurn: 400 },
  { label: "Turns", perTurn: 1 }, { label: "Arcminutes", perTurn: 21600 }, { label: "Arcseconds", perTurn: 1296000 },
  { label: "Milliradians", perTurn: 2000 * Math.PI },
] as const;

export function convertAngles(value: number, unit: number) {
  const source = units[unit];
  if (!Number.isFinite(value) || Math.abs(value) > 1e100 || !source) return null;
  return units.map(target => target.perTurn === source.perTurn ? value : value * (target.perTurn / source.perTurn));
}

export default function AngleConverter() {
  return <NumericCalculator slug="angle-converter"
    fields={[{ id: "angle", label: "Angle", initial: 45 }, {
      id: "unit", label: "Input unit", initial: 0, options: units.map((unit, value) => ({ value, label: unit.label })),
    }]}
    error="Enter a valid angle and select its current unit."
    evaluate={({ angle, unit }) => {
      const converted = convertAngles(angle, unit);
      return converted && { label: unit === 1 ? "Angle in degrees" : "Angle in radians", value: number(converted[unit === 1 ? 0 : 1], 10),
        details: units.map(({ label }, index) => [label, number(converted[index], 10)]) };
    }}
  />;
}
