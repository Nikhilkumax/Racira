"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateAdultWeight(heightCm: number, kg: number) {
  if (!Number.isFinite(heightCm) || heightCm < 90 || heightCm > 260 || !Number.isFinite(kg) || kg < 15 || kg > 1000) return null;
  const squared = (heightCm / 100) ** 2;
  const bmi = kg / squared;
  const category = bmi < 18.5 ? "Below the healthy-weight BMI category"
    : bmi < 25 ? "Within the healthy-weight BMI category" : bmi < 30 ? "Overweight BMI category" : "Obesity BMI category";
  return { bmi, lower: squared * 18.5, upperExclusive: squared * 25, category };
}

export default function HealthyWeightCalculator() {
  return <NumericCalculator slug="healthy-weight-calculator"
    fields={[
      { id: "height", label: "Adult height (cm)", initial: 170 },
      { id: "weight", label: "Body mass (kg)", initial: 70 },
    ]}
    error="Check the adult height and body mass in centimetres and kilograms."
    evaluate={({ height, weight }) => {
      const r = calculateAdultWeight(height, weight);
      return r && { label: "Adult body mass index", value: number(r.bmi, 3),
        details: [["CDC screening category", r.category], ["Mass at BMI 18.5", `${number(r.lower, 4)} kg`],
          ["Mass at BMI 25, excluded from healthy-weight category", `${number(r.upperExclusive, 4)} kg`]] };
    }}
  />;
}
