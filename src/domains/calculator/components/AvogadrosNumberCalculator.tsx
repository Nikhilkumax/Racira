"use client";

import NumericCalculator, { number } from "./ui/NumericCalculator";

const AVOGADRO = 6.02214076e23;
const IDEAL_GAS_LITRES_ATM = 1000 * 8.31446261815324 / 101325;

export function calculateAvogadro(mode: string, amount: number, mass: number, temperature: number, pressure: number) {
  if (!Number.isFinite(amount) || amount < 0 || amount > 1e100) return null;
  if (mode === "particles") return { moles: amount, particles: amount * AVOGADRO };
  if (mode === "mass") {
    if (!Number.isFinite(mass) || mass <= 0 || mass > 1e100) return null;
    const moles = amount / mass;
    return Number.isFinite(moles * AVOGADRO) ? { moles, particles: moles * AVOGADRO } : null;
  }
  if (mode !== "gas" || !Number.isFinite(temperature) || temperature <= -273.15 || temperature > 1e6 ||
      !Number.isFinite(pressure) || pressure <= 0 || pressure > 1e6) return null;
  const volume = amount * IDEAL_GAS_LITRES_ATM * (temperature + 273.15) / pressure;
  return Number.isFinite(volume) ? { moles: amount, volume } : null;
}

export default function AvogadrosNumberCalculator() {
  return <NumericCalculator slug="avogadros-number-calculator"
    modes={[{ id: "particles", label: "Moles to entities" }, { id: "mass", label: "Mass to moles and entities" }, { id: "gas", label: "Moles to ideal gas volume" }]}
    fields={[
      { id: "moles", label: "Amount (mol)", initial: 2, modes: ["particles", "gas"] },
      { id: "grams", label: "Sample mass (g)", initial: 18.015, modes: ["mass"] },
      { id: "molar", label: "Molar mass (g/mol)", initial: 18.015, modes: ["mass"] },
      { id: "temperature", label: "Gas temperature (°C)", initial: 0, modes: ["gas"] },
      { id: "pressure", label: "Absolute pressure (atm)", initial: 1, modes: ["gas"] },
    ]}
    error="Enter non-negative amount, positive molar mass or absolute pressure, and temperature above absolute zero in gas mode."
    evaluate={({ moles, grams, molar, temperature, pressure }, mode) => {
      const r = calculateAvogadro(mode, moles ?? grams, molar, temperature, pressure);
      if (!r) return null;
      if ("volume" in r && r.volume !== undefined) return { label: "Ideal gas volume", value: `${number(r.volume, 8)} L` };
      if (r.particles === undefined) return null;
      return { label: mode === "mass" ? "Amount of substance" : "Number of entities",
        value: mode === "mass" ? `${number(r.moles, 9)} mol` : r.particles.toExponential(8),
        details: mode === "mass" ? [["Number of entities", r.particles.toExponential(8)]] : [] };
    }}
  />;
}
