"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

export function convertMicrowave(fromWatts: number, toWatts: number, minutes: number, seconds: number) {
  if (![fromWatts, toWatts].every(watts => Number.isFinite(watts) && watts >= 1 && watts <= 1e5) ||
      !Number.isInteger(minutes) || minutes < 0 || minutes > 1440 || !Number.isFinite(seconds) || seconds < 0 || seconds >= 60) return null;
  const original = minutes * 60 + seconds;
  return { original, equivalent: original * fromWatts / toWatts, energy: original * fromWatts };
}

export default function MicrowaveWattageConversionCalculator() {
  return <NumericCalculator slug="microwave-wattage-conversion-calculator"
    fields={[
      { id: "from", label: "Reference microwave output power (W)", initial: 1000 },
      { id: "to", label: "Other microwave output power (W)", initial: 800 },
      { id: "minutes", label: "Original whole minutes", initial: 2 },
      { id: "seconds", label: "Additional original seconds", initial: 0 },
    ]}
    error="Enter positive output wattages, whole minutes and additional seconds from zero up to but below 60."
    evaluate={({ from, to, minutes, seconds }) => {
      const r = convertMicrowave(from, to, minutes, seconds);
      if (!r) return null;
      const rounded = Math.round(r.equivalent);
      return { label: "Estimated equal-energy time", value: `${Math.floor(rounded / 60)} min ${rounded % 60} sec`,
        details: [["Unrounded time in seconds", number(r.equivalent, 6)], ["Modeled energy supplied", `${number(r.energy / 1000, 3)} kJ`],
          ["Cooking safety", "Use package instructions and verify the recommended internal temperature separately."]] };
    }}
  />;
}
