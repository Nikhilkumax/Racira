"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateMpg(mode: string, trip: number, previous: number, current: number, gallons: number, price: number, tank: number) {
  if (sumBalances([gallons, price, tank]) === null || gallons <= 0 ||
      (mode === "odometer" && sumBalances([previous, current]) === null)) return null;
  const distance = mode === "trip" ? trip : mode === "odometer" ? current - previous : NaN;
  if (!Number.isFinite(distance) || distance < 0 || distance > 1e12) return null;
  const mpg = distance / gallons;
  const tripCost = gallons * price;
  const metric = distance > 0 ? 100 * (gallons / distance) * (3.785411784 / 1.609344) : null;
  if (!Number.isFinite(mpg) || !Number.isFinite(mpg * tank) ||
      (distance > 0 && (!Number.isFinite(tripCost / distance) || !Number.isFinite(metric)))) return null;
  return { distance, mpg, tripCost, perMile: distance > 0 ? tripCost / distance : null,
    metric,
    tankRange: tank > 0 ? mpg * tank : null };
}

export default function MilesPerGallonCalculator() {
  return <NumericCalculator slug="miles-per-gallon-calculator-advanced"
    modes={[{ id: "trip", label: "Enter trip distance" }, { id: "odometer", label: "Subtract odometer readings" }]}
    fields={[
      { id: "trip", label: "Trip distance (mi)", initial: 300, modes: ["trip"] },
      { id: "previous", label: "Starting odometer (mi)", initial: 45000, modes: ["odometer"] },
      { id: "current", label: "Ending odometer (mi)", initial: 45300, modes: ["odometer"] },
      { id: "gallons", label: "Fuel consumed (US gallons)", initial: 12 },
      { id: "price", label: "Fuel price per US gallon ($)", initial: 3.5 },
      { id: "tank", label: "Tank capacity (US gallons, 0 to omit)", initial: 16 },
    ]}
    error="Enter a non-negative driving distance, positive fuel consumed and non-negative fuel price and optional tank capacity."
    evaluate={({ trip, previous, current, gallons, price, tank }, mode) => {
      const r = calculateMpg(mode, trip, previous, current, gallons, price, tank);
      return r && { label: "Miles per US gallon", value: number(r.mpg, 6), details: [
        ["Distance traveled", `${number(r.distance, 6)} mi`], ["Fuel cost for the measured interval", usd(r.tripCost)],
        ["Fuel cost per mile", r.perMile === null ? "Unavailable at zero miles" : usd(r.perMile)],
        ["Metric fuel consumption", r.metric === null ? "Unavailable at zero miles" : `${number(r.metric, 6)} L/100 km`],
        ["Theoretical range at measured efficiency", r.tankRange === null ? "No tank capacity entered" : `${number(r.tankRange, 2)} mi`],
      ] };
    }}
  />;
}
