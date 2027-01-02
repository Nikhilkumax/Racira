"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateMetCalories(mass: number, pounds: boolean, minutes: number, met: number) {
  if (!Number.isFinite(mass) || mass <= 0 || mass > 1500 || !Number.isFinite(minutes) || minutes < 0 || minutes > 1440 ||
      !Number.isFinite(met) || met <= 0 || met > 40) return null;
  const kilograms = pounds ? mass * 0.45359237 : mass;
  const rate = 3.5 * kilograms / 200;
  return { total: rate * met * minutes, aboveRest: rate * (met - 1) * minutes, perMinute: rate * met };
}

export default function MetsBasedCalorieBurnCalculator() {
  return <NumericCalculator slug="mets-based-calorie-burn-calculator" printable
    modes={[{ id: "walking", label: "Walking 2.8–3.4 mph (3.8 MET)" }, { id: "cycling", label: "Cycling for transport, moderate effort (6.8 MET)" }, { id: "custom", label: "Enter a MET value" }]}
    fields={[
      { id: "mass", label: "Body mass", initial: 70 },
      { id: "pounds", label: "Mass unit", initial: 0, options: [{ value: 0, label: "Kilograms" }, { value: 1, label: "Pounds" }] },
      { id: "minutes", label: "Minutes in the activity", initial: 30 },
      { id: "met", label: "MET value from your reference", initial: 5, modes: ["custom"] },
    ]}
    error="Enter positive mass, 0–1,440 activity minutes and a positive MET input up to 40."
    evaluate={({ mass, pounds, minutes, met }, mode) => {
      const usedMet = mode === "walking" ? 3.8 : mode === "cycling" ? 6.8 : met;
      const r = calculateMetCalories(mass, pounds === 1, minutes, usedMet);
      return r && { label: "Estimated total energy", value: `${number(r.total)} kcal`,
        details: [["MET value used", number(usedMet)], ["Above modeled rest", `${number(r.aboveRest)} kcal`], ["Total energy per minute", `${number(r.perMinute)} kcal/min`]] };
    }}
  />;
}
