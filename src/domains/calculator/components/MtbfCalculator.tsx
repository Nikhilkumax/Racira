"use client";

import NumericCalculator, { number, percent } from "./ui/NumericCalculator";

export function calculateMtbf(operating: number, failures: number, repair: number, mission: number, hoursPerDay: number) {
  if (![operating, repair, mission, hoursPerDay].every(value => Number.isFinite(value) && value >= 0 && value <= 1e12) ||
      operating < .000001 || hoursPerDay <= 0 || hoursPerDay > 24 || !Number.isSafeInteger(failures) || failures < 0 || failures > 1e12) return null;
  const downtime = failures * repair;
  if (failures === 0) return { mtbf: null, rate: null, availability: null, reliability: null, downtime, days: operating / hoursPerDay };
  const rate = failures / operating;
  return { mtbf: operating / failures, rate, availability: operating / (operating + downtime),
    reliability: Math.exp(-rate * mission), downtime, days: operating / hoursPerDay };
}

export default function MtbfCalculator() {
  return <NumericCalculator slug="mean-time-between-failures-mtbf-calculator" printable
    fields={[
      { id: "operating", label: "Total operating exposure, excluding downtime (h)", initial: 8760 },
      { id: "failures", label: "Observed failures", initial: 5 },
      { id: "repair", label: "Mean restoration time per failure (h)", initial: 8 },
      { id: "mission", label: "Mission duration for the constant-rate model (h)", initial: 24 },
      { id: "hoursPerDay", label: "Operating hours per scheduled day", initial: 24 },
    ]}
    error="Enter positive operating exposure, 1–24 scheduled operating hours per day and whole non-negative failures."
    evaluate={({ operating, failures, repair, mission, hoursPerDay }) => {
      const r = calculateMtbf(operating, failures, repair, mission, hoursPerDay);
      if (!r) return null;
      return { label: "Estimated mean time between failures", value: r.mtbf === null ? "No finite estimate with zero observed failures" : `${number(r.mtbf, 3)} h`,
        details: [["Estimated failures per operating hour", r.rate === null ? "Unavailable" : number(r.rate, 8)],
          ["Modeled downtime", `${number(r.downtime)} h`], ["Operating days at the entered schedule", number(r.days, 3)],
          ["Modeled operational fraction", r.availability === null ? "Unavailable" : percent(r.availability * 100)],
          ["No-failure probability for the entered mission", r.reliability === null ? "Unavailable" : percent(r.reliability * 100, 5)]] };
    }}
  />;
}
