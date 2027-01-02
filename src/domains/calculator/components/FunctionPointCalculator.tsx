"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const categories = [
  ["External input", [3, 4, 6]],
  ["External output", [4, 5, 7]],
  ["External inquiry", [3, 4, 6]],
  ["Internal logical file", [7, 10, 15]],
  ["External interface file", [5, 7, 10]],
] as const;
const levels = ["Low", "Average", "High"] as const;
const defaults = [["0", "8", "0"], ["0", "4", "0"], ["0", "6", "0"], ["0", "2", "0"], ["0", "1", "0"]];

export function calculateFunctionPoints(counts: readonly (readonly number[])[]) {
  if (counts.length !== categories.length || counts.some(row => row.length !== levels.length ||
      row.some(count => !Number.isInteger(count) || count < 0 || count > 1e6))) return null;
  const subtotals = counts.map((row, rowIndex) => row.reduce((sum, count, level) => sum + count * categories[rowIndex][1][level], 0));
  return { subtotals, points: subtotals.reduce((sum, points) => sum + points, 0) };
}

export function estimateFunctionPointEffort(points: number, pointRate: number, costRate: number) {
  if (!Number.isFinite(pointRate) || pointRate < 0.01 || pointRate > 1e6 ||
      !Number.isFinite(costRate) || costRate < 0 || costRate > 1e9) return null;
  const effort = points / pointRate;
  return { effort, cost: effort * costRate };
}

export default function FunctionPointCalculator() {
  const [counts, setCounts] = useState(defaults);
  const [productivity, setProductivity] = useState("10");
  const [cost, setCost] = useState("8000");
  const [estimate, setEstimate] = useState(false);
  const result = calculateFunctionPoints(counts.map(row => row.map(readCalculatorNumber)));
  const projection = result && estimateFunctionPointEffort(result.points, readCalculatorNumber(productivity),
    cost.trim() === "" ? 0 : readCalculatorNumber(cost));

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-4" onSubmit={event => event.preventDefault()}>
          {categories.map(([name, weights], row) => (
            <fieldset className="grid min-w-0 grid-cols-3 gap-2" key={name}>
              <legend className="mb-1 text-sm font-semibold">{name}</legend>
              {levels.map((level, column) => (
                <label className="grid min-w-0 gap-1 text-xs" key={level}>
                  {level} ({weights[column]})
                  <input type="number" min="0" step="1" className="min-w-0 rounded-md border border-input bg-background p-2 text-base"
                    value={counts[row][column]} onChange={event => setCounts(counts.map((values, y) =>
                      y === row ? values.map((value, x) => x === column ? event.target.value : value) : values,
                    ))} />
                </label>
              ))}
            </fieldset>
          ))}
          <button type="button" aria-expanded={estimate} className="justify-self-start text-sm font-medium text-primary"
            onClick={() => setEstimate(!estimate)}>Effort and cost estimate</button>
          {estimate && <div className="grid gap-3">
            <label className="grid gap-1 text-sm">Observed points delivered per person-month
              <input type="number" min="0.01" step="any" className="min-w-0 rounded-md border border-input bg-background p-2"
                value={productivity} onChange={event => setProductivity(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">Cost per person-month ($)
              <input type="number" min="0" step="any" className="min-w-0 rounded-md border border-input bg-background p-2"
                value={cost} onChange={event => setCost(event.target.value)} />
            </label>
          </div>}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2" onClick={() => {
            setCounts(defaults); setProductivity("10"); setCost("8000"); setEstimate(false);
          }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Unadjusted function points</h2>
            <p className="break-words text-3xl font-bold text-primary">{result.points.toLocaleString("en-US")}</p>
            <dl className="space-y-2 text-sm">
              {result.subtotals.map((points, index) => (
                <div className="flex flex-wrap justify-between gap-2" key={categories[index][0]}>
                  <dt>{categories[index][0]}</dt><dd>{points.toLocaleString("en-US")} FP</dd>
                </div>
              ))}
            </dl>
            {estimate && (projection ? <p className="break-words">
              {projection.effort.toLocaleString("en-US", { maximumFractionDigits: 2 })} person-months
              {cost.trim() !== "" && ` · ${projection.cost.toLocaleString("en-US", { style: "currency", currency: "USD" })}`}
            </p> : <p role="alert">Enter a point rate from 0.01 to one million and a non-negative monthly cost up to one billion.</p>)}
            <CopyCalculatorResult text={`Unadjusted function points: ${result.points}${
              estimate && projection ? `; effort: ${projection.effort.toFixed(2)} person-months${
                cost.trim() === "" ? "" : `; cost: $${projection.cost.toFixed(2)}`
              }` : ""
            }`} />
          </> : <p role="alert">Enter whole counts from zero to one million for each type and complexity.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/function-point-calculator" />
    </div>
  );
}
