"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const options = [
  [1.2, "Minimal daily movement"],
  [1.375, "Light activity"],
  [1.55, "Moderate activity"],
  [1.725, "High activity"],
  [1.9, "Very high activity"],
] as const;

type Sex = "male" | "female";

export function estimateCalorieNeeds(sex: Sex, age: number, heightCm: number, weightKg: number, activity: number) {
  if (!["male", "female"].includes(sex) || !Number.isInteger(age) || age < 19 || age > 78 ||
      !Number.isFinite(heightCm) || heightCm < 80 || heightCm > 260 ||
      !Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350 ||
      !options.some(([multiplier]) => activity === multiplier)) return null;
  const resting = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  if (resting <= 0) return null;
  return { resting, daily: resting * activity, scenarios: options.map(([factor, label]) => ({ factor, label, daily: resting * factor })) };
}

const defaults = { sex: "male" as Sex, age: "30", height: "178", weight: "78", activity: "1.55" };
const inputClass = "min-w-0 rounded-md border border-input bg-background p-2";
const kcal = (amount: number) => Math.round(amount).toLocaleString("en-US");

export default function CalorieCalculator() {
  const [input, setInput] = useState(defaults);
  const result = estimateCalorieNeeds(input.sex, readCalculatorNumber(input.age),
    readCalculatorNumber(input.height), readCalculatorNumber(input.weight), readCalculatorNumber(input.activity));

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          <label className="grid gap-1 text-sm font-medium">
            Sex coefficient in the published equation
            <select className={inputClass} value={input.sex} onChange={event => setInput({ ...input, sex: event.target.value as Sex })}>
              <option value="male">Male (+5)</option><option value="female">Female (−161)</option>
            </select>
          </label>
          {([
            ["age", "Age (years)", "1"], ["height", "Height (cm)", "any"], ["weight", "Weight (kg)", "any"],
          ] as const).map(([key, label, step]) => (
            <label key={key} className="grid gap-1 text-sm font-medium">
              {label}
              <input className={inputClass} type="number" min="0" step={step} value={input[key]}
                onChange={event => setInput({ ...input, [key]: event.target.value })} />
            </label>
          ))}
          <label className="grid gap-1 text-sm font-medium">
            Activity scenario
            <select className={inputClass} value={input.activity} onChange={event => setInput({ ...input, activity: event.target.value })}>
              {options.map(([factor, label]) => <option key={factor} value={factor}>{label} (×{factor})</option>)}
            </select>
          </label>
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => setInput(defaults)}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Estimated daily energy at this activity level</h2>
            <p className="break-words text-3xl font-bold text-primary">{kcal(result.daily)} kcal/day</p>
            <p>Resting estimate: {kcal(result.resting)} kcal/day</p>
            <dl className="space-y-2">
              {result.scenarios.map(({ factor, label, daily }) => (
                <div key={factor} className="flex flex-wrap justify-between gap-2">
                  <dt>{label} (×{factor})</dt>
                  <dd className="font-medium">{kcal(daily)} kcal/day</dd>
                </div>
              ))}
            </dl>
            <CopyCalculatorResult text={`Resting estimate: ${kcal(result.resting)} kcal/day; daily activity scenario: ${kcal(result.daily)} kcal/day`} />
          </> : <p role="alert">Enter a whole age from 19 to 78 years, height from 80 to 260 cm and weight from 25 to 350 kg. This tool requires a positive resting estimate.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/calorie-calculator" />
    </div>
  );
}
