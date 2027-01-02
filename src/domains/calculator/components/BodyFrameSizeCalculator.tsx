"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateBodyFrame(sex: string, height: number, wrist: number, inCm: boolean) {
  const inches = (measurement: number) => Math.round(measurement / (inCm ? 2.54 : 1) * 1e9) / 1e9;
  const h = inches(height);
  const w = inches(wrist);
  if (!Number.isFinite(h) || !Number.isFinite(w) || h < 36 || h > 100 || w < 2 || w > 16) return null;
  if (sex === "women") {
    const [smallCutoff, largeCutoff] = h < 62 ? [5.5, 5.75] : h <= 65 ? [6, 6.25] : [6.25, 6.5];
    return { h, w, frame: w < smallCutoff ? "Small" : w > largeCutoff ? "Large" : "Medium" };
  }
  if (sex !== "men") return null;
  if (h <= 65 || w < 5.5) return { h, w, frame: "Outside the published table" };
  return { h, w, frame: w < 6.5 ? "Small" : w === 6.5 ? "Small/medium boundary in the table" : w <= 7.5 ? "Medium" : "Large" };
}

export default function BodyFrameSizeCalculator() {
  return <NumericCalculator slug="body-frame-size-calculator"
    modes={[{ id: "women", label: "Published chart for women" }, { id: "men", label: "Published chart for men" }]}
    fields={[
      { id: "unit", label: "Measurement unit for both entries", initial: 1, options: [{ value: 1, label: "Centimetres" }, { value: 0, label: "Inches" }] },
      { id: "height", label: "Height", initial: 175 },
      { id: "wrist", label: "Wrist circumference", initial: 16.5 },
    ]}
    error="Enter valid adult height and wrist measurements in the selected unit."
    evaluate={({ height, wrist, unit }, mode) => {
      const result = calculateBodyFrame(mode, height, wrist, unit === 1);
      return result && { label: "Frame category on the MedlinePlus chart", value: result.frame,
        details: [["Height used", `${number(result.h, 4)} in`], ["Wrist circumference used", `${number(result.w, 4)} in`]] };
    }}
  />;
}
