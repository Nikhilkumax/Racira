"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const fields = {
  elements: "Recognized element values, separated by commas",
  requirements: "Awarded composition or group requirements",
  connections: "Awarded connection and bonus points",
  execution: "Execution score after execution deductions",
  neutral: "Separate neutral deductions",
};
type Mode = "women" | "men" | "custom";
const defaults = {
  elements: "0.3, 0.3, 0.3, 0.4, 0.4, 0.4, 0.5, 0.5",
  requirements: "2", connections: "0.6", execution: "9", neutral: "0.1",
};

export function calculateGymnastics(mode: Mode, elements: number[], requirements: number, connections: number,
  execution: number | null, neutral: number) {
  if (!["women", "men", "custom"].includes(mode)) return null;
  const limit = mode === "custom" ? 20 : 8;
  if (elements.length > limit || !elements.every(value => Number.isFinite(value) && value > 0 && value <= (mode === "custom" ? 10 : 2)) ||
      !Number.isFinite(requirements) || requirements < 0 || requirements > (mode === "women" ? 2 : 10) ||
      ![connections, neutral].every(value => Number.isFinite(value) && value >= 0 && value <= 10) ||
      (execution !== null && (!Number.isFinite(execution) || execution < 0 || execution > 10))) return null;
  const difficulty = elements.reduce((total, value) => total + value, 0) + requirements + connections;
  return { difficulty, finalScore: execution === null ? null : difficulty + execution - neutral };
}

const number = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 3 });

export default function GymnasticsDifficultyScoreCalculator() {
  const [input, setInput] = useState(defaults);
  const [mode, setMode] = useState<Mode>("women");
  const [final, setFinal] = useState(true);
  const elementList = input.elements.trim() === "" ? [] : input.elements.slice(0, 500).split(",").map(readCalculatorNumber);
  const result = calculateGymnastics(mode, elementList, readCalculatorNumber(input.requirements),
    readCalculatorNumber(input.connections), final ? readCalculatorNumber(input.execution) : null,
    final ? readCalculatorNumber(input.neutral) : 0);
  const field = (name: keyof typeof fields) => (
    <label key={name} className="grid min-w-0 gap-1 text-sm font-medium">
      {fields[name]}
      <input className="min-w-0 rounded-md border border-input bg-background p-2"
        type={name === "elements" ? "text" : "number"} step={name === "elements" ? undefined : "any"} maxLength={name === "elements" ? 500 : undefined}
        value={input[name]} onChange={event => setInput({ ...input, [name]: event.target.value })} />
    </label>
  );
  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={event => event.preventDefault()} className="grid min-w-0 content-start gap-3">
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Scoring mode
            <select className="min-w-0 rounded-md border border-input bg-background p-2" value={mode}
              onChange={event => setMode(event.target.value as Mode)}>
              <option value="women">2025–2028 FIG women’s artistic, non-vault</option>
              <option value="men">2025–2028 FIG men’s artistic, non-vault</option>
              <option value="custom">Manual score breakdown</option>
            </select>
          </label>
          {field("elements")}
          <p className="text-sm">Enter only elements already selected for difficulty credit, one numeric point value per element.</p>
          {field("requirements")}
          {field("connections")}
          <label className="flex items-baseline gap-2 text-sm">
            <input type="checkbox" checked={final} onChange={event => setFinal(event.target.checked)} />
            Add execution and subtract neutral deductions
          </label>
          {final && <>{field("execution")}{field("neutral")}</>}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2" onClick={() => {
            setInput(defaults); setMode("women"); setFinal(true);
          }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Difficulty score (D)</h2>
            <p className="break-words text-3xl font-bold text-primary">{number.format(result.difficulty)}</p>
            {result.finalScore !== null && <p>Combined score after neutral deductions: {number.format(result.finalScore)}</p>}
            <CopyCalculatorResult text={`Difficulty score: ${number.format(result.difficulty)}${
              result.finalScore === null ? "" : `; combined score: ${number.format(result.finalScore)}`
            }`} />
          </> : <p role="alert">Check the credited element list and scores. Use up to eight FIG elements or twenty manual values, with 0–10 for execution.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/gymnastics-difficulty-score-calculator" />
    </div>
  );
}
