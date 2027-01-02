"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateBai(hip: number, height: number, inches: boolean) {
  const centimetres = inches ? 2.54 : 1;
  const hipCm = hip * centimetres;
  const heightM = height * centimetres / 100;
  if (!Number.isFinite(hipCm) || hipCm < 35 || hipCm > 250 || !Number.isFinite(heightM) || heightM < 0.9 || heightM > 2.6) return null;
  const bai = hipCm / heightM ** 1.5 - 18;
  return bai >= 0 && bai <= 100 ? bai : null;
}

export default function BodyAdiposityIndexBaiCalculator() {
  return <NumericCalculator slug="body-adiposity-index-bai-calculator" printable
    fields={[
      { id: "unit", label: "Measurement unit for both entries", initial: 0, options: [{ value: 0, label: "Centimetres" }, { value: 1, label: "Inches" }] },
      { id: "hip", label: "Hip circumference", initial: 100 },
      { id: "height", label: "Height", initial: 175 },
    ]}
    error="Check that height and hip measurements use the same unit and are within the calculator's adult measurement range."
    evaluate={({ hip, height, unit }) => {
      const result = calculateBai(hip, height, unit === 1);
      return result === null ? null : { label: "Calculated body adiposity index", value: number(result, 3) };
    }}
  />;
}
