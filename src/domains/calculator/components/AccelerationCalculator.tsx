"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function calculateAcceleration(initial: number, final: number, seconds: number) {
  if (![initial, final, seconds].every(value => Number.isFinite(value) && Math.abs(value) <= 1e100) || seconds <= 0) return null;
  const change = final - initial;
  const acceleration = change / seconds;
  return Number.isFinite(acceleration) ? { acceleration, change } : null;
}

export default function AccelerationCalculator() {
  return <NumericCalculator slug="acceleration-calculator"
    fields={[
      { id: "initial", label: "Signed initial velocity (m/s)", initial: 0 },
      { id: "final", label: "Signed final velocity (m/s)", initial: 30 },
      { id: "seconds", label: "Elapsed time (s)", initial: 6 },
    ]}
    error="Enter finite signed velocities and a positive elapsed time in seconds."
    evaluate={({ initial, final, seconds }) => {
      const r = calculateAcceleration(initial, final, seconds);
      return r && { label: "Average acceleration", value: `${number(r.acceleration, 8)} m/s²`,
        details: [["Signed change in velocity", `${number(r.change, 8)} m/s`]] };
    }}
  />;
}
