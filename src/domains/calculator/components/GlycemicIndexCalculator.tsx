"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateGlycemicLoad(gi: number, availableCarbs: number) {
  if (!Number.isFinite(gi) || gi < 0 || gi > 200 || !Number.isFinite(availableCarbs) || availableCarbs < 0 || availableCarbs > 1000) return null;
  return gi * availableCarbs / 100;
}

export default function GlycemicIndexCalculator() {
  return <NumericCalculator slug="glycemic-index-calculator"
    fields={[
      { id: "gi", label: "Reported glycemic index on the glucose = 100 scale", initial: 60 },
      { id: "carbs", label: "Available carbohydrate in this portion (g)", initial: 25 },
    ]}
    error="Use a glycemic index from 0 to 200 and 0–1,000 grams of available carbohydrate for the portion."
    evaluate={({ gi, carbs }) => {
      const load = calculateGlycemicLoad(gi, carbs);
      return load === null ? null : { label: "Estimated glycemic load for the portion", value: number(load, 3),
        details: [["Reported glycemic index", number(gi)], ["Available carbohydrate", `${number(carbs)} g`]] };
    }}
  />;
}
