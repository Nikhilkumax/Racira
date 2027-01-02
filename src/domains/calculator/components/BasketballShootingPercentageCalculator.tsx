"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const shotFields = {
  fgm: "Field goals made (all)",
  fga: "Field goals attempted (all)",
  threes: "Three-pointers made",
  threeAttempts: "Three-pointers attempted",
  ftm: "Free throws made",
  fta: "Free throws attempted",
} as const;

type Shot = keyof typeof shotFields;
export type ShootingInputs = Record<Shot, number> & { leagueFg: number; leagueThree: number };
const DEFAULTS = { fgm: "8", fga: "16", threes: "2", threeAttempts: "6", ftm: "5", fta: "6", leagueFg: "45", leagueThree: "35" };
const pct = (num: number, denom: number) => denom > 0 ? num * 100 / denom : null;
const percentage = (value: number | null) => value === null ? "Unavailable" : `${value.toFixed(1)}%`;
const difference = (value: number | null, baseline: number) =>
  value === null ? "Unavailable" : `${(value - baseline).toFixed(1)} percentage points`;

export function calculateShooting(input: ShootingInputs) {
  const { fgm, fga, threes, threeAttempts, ftm, fta, leagueFg, leagueThree } = input;
  if (![fgm, fga, threes, threeAttempts, ftm, fta].every(value => Number.isInteger(value) && value >= 0 && value <= 1e9) ||
      ![leagueFg, leagueThree].every(value => Number.isFinite(value) && value >= 0 && value <= 100) ||
      fgm > fga || ftm > fta || threeAttempts > fga || threes > threeAttempts ||
      threes > fgm || fgm - threes > fga - threeAttempts) return null;
  const points = 2 * fgm + threes + ftm;
  const fg = pct(fgm, fga);
  const three = pct(threes, threeAttempts);
  return {
    points, fg, three, freeThrow: pct(ftm, fta),
    effective: pct(fgm + 0.5 * threes, fga),
    trueShooting: pct(points, 2 * (fga + 0.44 * fta)),
    fgVsLeague: difference(fg, leagueFg),
    threeVsLeague: difference(three, leagueThree),
  };
}

export default function BasketballShootingPercentageCalculator() {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [advanced, setAdvanced] = useState(false);
  const input = Object.fromEntries(Object.entries(inputs).map(([key, value]) => [key, readCalculatorNumber(value)])) as ShootingInputs;
  const result = calculateShooting(input);
  const field = (key: keyof ShootingInputs, label: string, step: string) => (
    <label key={key} className="grid min-w-0 gap-1 text-sm font-medium">
      {label}
      <input className="min-w-0 rounded-md border border-input bg-background p-2" type="number" min="0" step={step}
        value={inputs[key]} onChange={event => setInputs({ ...inputs, [key]: event.target.value })} />
    </label>
  );

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid grid-cols-2 gap-3" onSubmit={event => event.preventDefault()}>
          {(Object.keys(shotFields) as Shot[]).map(key => field(key, shotFields[key], "1"))}
          <button type="button" className="justify-self-start text-sm font-medium text-primary" aria-expanded={advanced}
            onClick={() => setAdvanced(!advanced)}>Comparison rates</button>
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2" onClick={() => {
            setInputs(DEFAULTS); setAdvanced(false);
          }}>Reset</button>
          {advanced && <>
            {field("leagueFg", "Reference FG (%)", "any")}
            {field("leagueThree", "Reference 3P (%)", "any")}
          </>}
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Effective field goal percentage</h2>
            <p className="break-words text-3xl font-bold text-primary">{percentage(result.effective)}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Points", result.points.toLocaleString("en-US")],
                ["Field goals", percentage(result.fg)],
                ["Three-pointers", percentage(result.three)],
                ["Free throws", percentage(result.freeThrow)],
                ["True shooting", percentage(result.trueShooting)],
                ["FG vs reference", result.fgVsLeague],
                ["3P vs reference", result.threeVsLeague],
              ].map(([label, value]) => <div key={label} className="min-w-0 break-words"><dt className="font-medium">{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <div className="flex flex-wrap gap-x-4">
              <CopyCalculatorResult text={`Points: ${result.points}; FG: ${percentage(result.fg)}; 3P: ${percentage(result.three)}; FT: ${percentage(result.freeThrow)}; eFG: ${percentage(result.effective)}; TS: ${percentage(result.trueShooting)}`} />
              <button type="button" className="text-sm font-medium text-primary underline" onClick={() => window.print()}>Print</button>
            </div>
          </> : <p role="alert">Use whole shot counts from zero to one billion. Makes must fit attempts for both two- and three-point shots. Check reference rates are 0–100%.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/basketball-shooting-percentage-calculator" />
    </div>
  );
}
