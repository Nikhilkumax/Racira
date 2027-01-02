"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";

export function calculateFixedCharges(ebit: number, leases: number, interest: number, principal: number) {
  if (!Number.isFinite(ebit) || Math.abs(ebit) > 1e12 ||
      ![leases, interest, principal].every(amount => Number.isFinite(amount) && amount >= 0 && amount <= 1e12)) return null;
  const available = ebit + leases;
  const charges = leases + interest + principal;
  return { available, charges, cushion: available - charges, coverage: charges > 0 ? available / charges : null };
}

export default function FixedChargeCoverageRatioCalculator() {
  return <NumericCalculator slug="fixed-charge-coverage-ratio-calculator" printable
    fields={[
      { id: "ebit", label: "EBIT after the included lease expense ($)", initial: 180000 },
      { id: "leases", label: "Lease expense included in EBIT and due as payment ($)", initial: 40000 },
      { id: "interest", label: "Interest due in the same period ($)", initial: 50000 },
      { id: "principal", label: "Scheduled principal due in the same period ($)", initial: 60000 },
    ]}
    error="Enter earnings before interest and taxes and non-negative fixed charges from the same period."
    evaluate={({ ebit, leases, interest, principal }) => {
      const r = calculateFixedCharges(ebit, leases, interest, principal);
      return r && { label: "Fixed-charge coverage with scheduled principal", value: r.coverage === null ? "Unavailable with zero charges" : `${number(r.coverage, 4)}×`,
        details: [["Income before included fixed charges", usd(r.available)], ["Specified fixed charges", usd(r.charges)], ["Income left after charges", usd(r.cushion)]] };
    }}
  />;
}
