"use client";

import NumericCalculator, { number, percent } from "./ui/NumericCalculator";

export function calculateForex(mode: string, entry: number, exit: number, size: number, lots: number, pip: number,
  conversion: number, leverage: number, stop: number, target: number) {
  if (!["long", "short"].includes(mode) ||
      ![entry, exit, size, lots, pip, conversion, leverage].every(value => Number.isFinite(value) && value >= 1e-10 && value <= 1e6) ||
      ![stop, target].every(value => Number.isFinite(value) && value >= 0 && value <= 1e6) || leverage < 1) return null;
  const units = size * lots;
  const direction = mode === "long" ? 1 : -1;
  const move = direction * (exit - entry);
  const gross = move * units * conversion;
  const margin = entry * units * conversion / leverage;
  const risk = direction * (entry - stop);
  const reward = direction * (target - entry);
  if (![gross, margin, move / pip, gross / margin, pip * units * conversion].every(Number.isFinite)) return null;
  return { gross, margin, pips: move / pip, pipValue: pip * units * conversion, exposure: margin * leverage,
    marginReturn: gross / margin * 100, riskReward: stop > 0 && target > 0 && risk > 0 && reward > 0 ? reward / risk : null };
}

export default function ForexProfitCalculator() {
  return <NumericCalculator slug="forex-profit-calculator"
    modes={[{ id: "long", label: "Long (buy base currency)" }, { id: "short", label: "Short (sell base currency)" }]}
    fields={[
      { id: "entry", label: "Entry quote per unit of base currency", initial: 1.085 },
      { id: "exit", label: "Exit quote per unit of base currency", initial: 1.092 },
      { id: "size", label: "Base currency units per lot", initial: 100000 },
      { id: "lots", label: "Number of lots", initial: 1 },
      { id: "pip", label: "Size of one pip in quote units", initial: 0.0001 },
      { id: "conversion", label: "Account currency units per one quote unit (1 if equal)", initial: 1 },
      { id: "leverage", label: "Leverage multiple", initial: 100 },
      { id: "stop", label: "Stop price (0 to omit)", initial: 1.08 },
      { id: "target", label: "Target price (0 to omit)", initial: 1.095 },
    ]}
    error="Use positive prices, size, pip and conversion. Leverage begins at 1. Omit a stop or target with zero."
    evaluate={({ entry, exit, size, lots, pip, conversion, leverage, stop, target }, mode) => {
      const r = calculateForex(mode, entry, exit, size, lots, pip, conversion, leverage, stop, target);
      return r && { label: "Gross profit or loss in account currency", value: number(r.gross), details: [
        ["Signed pips", number(r.pips)], ["Pip value in account currency", number(r.pipValue, 4)],
        ["Entry exposure in account currency", number(r.exposure)], ["Modeled margin", number(r.margin)],
        ["Gross return on modeled margin", percent(r.marginReturn)], ["Target reward per unit of stop risk", r.riskReward === null ? "Needs a stop and target on the correct sides" : number(r.riskReward, 4)],
      ] };
    }}
  />;
}
