"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const raceScales = [
  [6, 4, 3, 2, 1],
  [13, 10, 8, 6, 5, 4, 3, 2, 1],
  [19, 14, 12, 10, 8, 6, 4, 3, 2, 1],
  [25, 18, 15, 12, 10, 8, 6, 4, 2, 1],
];
const sprintScale = [8, 7, 6, 5, 4, 3, 2, 1];
type Session = "race" | "sprint";
const source = "https://www.fia.com/system/files/documents/fia_2027_f1_regulations_-_section_a_general_provisions_-_iss_01_-_2026-12-10.pdf#page=10";

export function scoreF1(session: Session, position: number, tied: number, completed: number, scheduled: number, clearedTwoLaps: boolean) {
  if (!["race", "sprint"].includes(session) ||
      ![position, tied, completed, scheduled].every(Number.isInteger) ||
      position < 0 || position > 24 || tied < 1 || position + tied - 1 > 24 ||
      completed < 0 || scheduled < 1 || scheduled > 10000 || completed > scheduled) return null;
  if (!clearedTwoLaps || completed < 2 || position === 0) return 0;
  const scale = session === "sprint" ? (2 * completed >= scheduled ? sprintScale : [])
    : raceScales[4 * completed >= 3 * scheduled ? 3 : 2 * completed >= scheduled ? 2 : 4 * completed >= scheduled ? 1 : 0];
  let points = 0;
  for (let index = position - 1; index < position + tied - 1; index++) points += scale[index] ?? 0;
  return points / tied;
}

const defaults = { session: "race" as Session | "custom", position: "1", tied: "1", completed: "60", scheduled: "60", clearedTwoLaps: true, previous: "100", custom: "0" };
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });

export function totalChampionshipPoints(previous: number, event: number | null) {
  if (event === null || ![previous, event].every(value => Number.isFinite(value) && Math.abs(value) <= 1e6)) return null;
  return { event, total: previous + event };
}

export default function ChampionshipPointsCalculator() {
  const [input, setInput] = useState(defaults);
  const previous = readCalculatorNumber(input.previous);
  const event = input.session === "custom" ? readCalculatorNumber(input.custom) : scoreF1(
    input.session, readCalculatorNumber(input.position), readCalculatorNumber(input.tied),
    readCalculatorNumber(input.completed), readCalculatorNumber(input.scheduled), input.clearedTwoLaps,
  );
  const result = totalChampionshipPoints(previous, event);
  const field = (key: "position" | "tied" | "completed" | "scheduled" | "previous" | "custom", label: string, integer = false) => (
    <label className="grid min-w-0 gap-1 text-sm font-medium">
      {label}
      <input type="number" step={integer ? "1" : "any"} className="min-w-0 rounded-md border border-input bg-background p-2"
        value={input[key]} onChange={event => setInput({ ...input, [key]: event.target.value })} />
    </label>
  );

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          <label className="grid gap-1 text-sm font-medium">
            Points source
            <select className="min-w-0 rounded-md border border-input bg-background p-2"
              value={input.session} onChange={event => setInput({ ...input, session: event.target.value as typeof input.session })}>
              <option value="race">2027 Formula 1 race</option>
              <option value="sprint">2027 Formula 1 sprint</option>
              <option value="custom">Enter points from another ruleset</option>
            </select>
          </label>
          {field("previous", "Championship total before this event")}
          {input.session === "custom" ? field("custom", "Net event points, including any penalties") : <>
            {field("position", "Official finishing position (0 if unclassified)", true)}
            {field("tied", "Drivers tied at that position (1 without a tie)", true)}
            {field("scheduled", "Scheduled laps", true)}
            {field("completed", "Laps completed by the leader", true)}
            <label className="flex items-baseline gap-2 text-sm font-medium">
              <input type="checkbox" checked={input.clearedTwoLaps}
                onChange={event => setInput({ ...input, clearedTwoLaps: event.target.checked })} />
              The leader completed two consecutive laps without a Safety Car or Virtual Safety Car
            </label>
          </>}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => setInput(defaults)}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Championship total after the event</h2>
            <p className="break-words text-3xl font-bold text-primary">{number.format(result.total)} points</p>
            <p>This event contributes {number.format(result.event)} points.</p>
            {input.session !== "custom" && <p className="text-sm"><a href={source} className="text-primary underline">FIA Article A2.2, 2027 rules, Issue 01 of December 10, 2026</a></p>}
            <CopyCalculatorResult text={`Event points: ${number.format(result.event)}; championship total: ${number.format(result.total)}`} />
          </> : <p role="alert">Check the position and tie count, then enter scheduled laps and completed laps. Enter prior and manual points within ±1,000,000.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/championship-points-calculator" />
    </div>
  );
}
