"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { pmt } from "@/lib/auto/autoFinance";

const plans: Readonly<Record<string, readonly number[]>> = { "3-2-1": [3, 2, 1], "2-1": [2, 1], "1-0": [1] };

export function calculateBuyDown(mode: string, principal: number, noteRate: number, years: number) {
  const reductions = plans[mode];
  if (!reductions || !Number.isFinite(principal) || principal < 0.01 || principal > 1e12 ||
      !Number.isFinite(noteRate) || noteRate < reductions[0] || noteRate > 100 ||
      !Number.isInteger(years) || years <= reductions.length || years > 50) return null;
  const normal = pmt(principal, noteRate, years);
  const periods = reductions.map(reduction => {
    const effective = noteRate - reduction;
    const borrower = pmt(principal, effective, years);
    return { effective, borrower, monthlyFunded: normal - borrower };
  });
  return { normal, periods, funds: periods.reduce((sum, row) => sum + row.monthlyFunded * 12, 0) };
}

export default function BuyDownCalculator() {
  return <NumericCalculator slug="buy-down-calculator" printable
    modes={[{ id: "2-1", label: "2–1 temporary buydown" }, { id: "3-2-1", label: "3–2–1 temporary buydown" }, { id: "1-0", label: "1–0 temporary buydown" }]}
    fields={[
      { id: "principal", label: "Loan principal ($)", initial: 350000 },
      { id: "note", label: "Fixed note rate (%)", initial: 7 },
      { id: "years", label: "Original term in whole years", initial: 30 },
    ]}
    error="Use a positive principal, a note rate at least equal to the first-year reduction and a whole term longer than the temporary period."
    evaluate={({ principal, note, years }, mode) => {
      const r = calculateBuyDown(mode, principal, note, years);
      return r && { label: "Estimated funds needed for the temporary buydown", value: usd(r.funds), details: [
        ["Regular principal and interest at note rate", usd(r.normal)],
        ...r.periods.map(({ effective, borrower, monthlyFunded }, index): [string, string] => [
          `Year ${index + 1} borrower payment at ${percent(effective)}`, `${usd(borrower)} per month (${usd(monthlyFunded)} funded monthly)`,
        ]),
      ] };
    }}
  />;
}
