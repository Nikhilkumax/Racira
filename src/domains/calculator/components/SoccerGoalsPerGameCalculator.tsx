"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const fields = {
  goals: "Goals scored", appearances: "Player appearances", minutes: "Total minutes played",
  projected: "Appearances in a projection", team: "Team goals in the same matches (optional)",
} as const;
type Field = keyof typeof fields;
const defaults = { goals: "12", appearances: "20", minutes: "1600", projected: "38", team: "" };

export function calculateGoals(goals: number, appearances: number, minutes: number, projected: number, team?: number) {
  if (![goals, appearances, projected].every(value => Number.isInteger(value) && value >= 0 && value <= 1e6) ||
      appearances === 0 || !Number.isFinite(minutes) || minutes < 0.001 || minutes > 1e9 ||
      (team !== undefined && (!Number.isInteger(team) || team < goals || team > 1e6))) return null;
  return {
    goalsPerGame: goals / appearances, per90: goals * 90 / minutes,
    minutesPerGoal: goals === 0 ? null : minutes / goals,
    projectedGoals: goals / appearances * projected,
    teamShare: team === undefined || team === 0 ? null : goals / team * 100,
  };
}

export default function SoccerGoalsPerGameCalculator() {
  const [input, setInput] = useState(defaults);
  const [digits, setDigits] = useState("2");
  const number = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: Number(digits) });
  const result = calculateGoals(readCalculatorNumber(input.goals), readCalculatorNumber(input.appearances),
    readCalculatorNumber(input.minutes), readCalculatorNumber(input.projected),
    input.team.trim() === "" ? undefined : readCalculatorNumber(input.team));

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          {(Object.keys(fields) as Field[]).map(key => (
            <label key={key} className="grid min-w-0 gap-1 text-sm font-medium">
              {fields[key]}
              <input className="min-w-0 rounded-md border border-input bg-background p-2" type="number" min="0"
                step={key === "minutes" ? "any" : "1"} value={input[key]}
                onChange={event => setInput({ ...input, [key]: event.target.value })} />
            </label>
          ))}
          <label className="grid gap-1 text-sm">Maximum decimal places
            <select className="min-w-0 rounded-md border border-input bg-background p-2" value={digits}
              onChange={event => setDigits(event.target.value)}>
              {[0, 1, 2, 3, 4].map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2" onClick={() => {
            setInput(defaults); setDigits("2");
          }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Goals per appearance</h2>
            <p className="break-words text-3xl font-bold text-primary">{number(result.goalsPerGame)}</p>
            <dl className="space-y-2 text-sm">
              {[
                ["Goals per 90 minutes", number(result.per90)],
                ["Minutes per goal", result.minutesPerGoal === null ? "Unavailable with zero goals" : number(result.minutesPerGoal)],
                ["Projected goals at this rate", number(result.projectedGoals)],
                ["Share of team goals", result.teamShare === null ? "Unavailable without positive team goals" : `${number(result.teamShare)}%`],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-2"><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <CopyCalculatorResult text={`Goals per appearance: ${number(result.goalsPerGame)}; goals per 90 minutes: ${number(result.per90)}`} />
          </> : <p role="alert">Enter whole counts, with at least one appearance and positive minutes. Team goals, if given, must include all the player’s goals.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/soccer-goals-per-game-calculator" />
    </div>
  );
}
