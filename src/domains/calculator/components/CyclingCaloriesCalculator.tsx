"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

export const CYCLING_ACTIVITIES = {
  "01010": { label: "Leisure road cycling, under 10 mph", met: 4 },
  "01020": { label: "Road cycling, 10–11.9 mph", met: 6.8 },
  "01030": { label: "Road cycling, 12–13.9 mph", met: 8 },
  "01040": { label: "Road cycling, 14–15.9 mph", met: 10 },
  "01050": { label: "Road racing, 16–19 mph without drafting", met: 12 },
  "01060": { label: "Road racing, over 20 mph without drafting", met: 16.8 },
  "01008": { label: "BMX", met: 8.5 },
  "01009": { label: "Mountain biking, general", met: 8.5 },
  "01003": { label: "Mountain biking uphill, vigorous", met: 14 },
  "01200": { label: "Stationary cycling, general", met: 6.8 },
  "01210": { label: "Stationary cycling, 25–30 watts", met: 3.5 },
  "01228": { label: "Stationary cycling, 126–150 watts", met: 8 },
  "01270": { label: "Indoor spin class", met: 9 },
} as const;

type Activity = keyof typeof CYCLING_ACTIVITIES;
type Unit = "lb" | "kg";
const DEFAULTS = { weight: "175", unit: "lb", minutes: "45", activity: "01030" } as const;

export function calcCycling(weight: number, unit: Unit, minutes: number, activity: Activity) {
  const kg = unit === "lb" ? weight * 0.45359237 : weight;
  const selected = CYCLING_ACTIVITIES[activity];
  if (!selected || !["lb", "kg"].includes(unit) ||
      !Number.isFinite(kg) || kg <= 0 || kg > 500 ||
      !Number.isFinite(minutes) || minutes < 0 || minutes > 1440) return null;
  const grossPerMinute = selected.met * 3.5 * kg / 200;
  const activePerMinute = (selected.met - 1) * 3.5 * kg / 200;
  return { gross: minutes * grossPerMinute, active: minutes * activePerMinute, perHour: 60 * grossPerMinute, met: selected.met };
}

const number = (value: number) => Math.round(value).toLocaleString("en-US");

export default function CyclingCaloriesCalculator() {
  const [weight, setWeight] = useState<string>(DEFAULTS.weight);
  const [unit, setUnit] = useState<Unit>(DEFAULTS.unit);
  const [minutes, setMinutes] = useState<string>(DEFAULTS.minutes);
  const [activity, setActivity] = useState<Activity>(DEFAULTS.activity);
  const result = calcCycling(readCalculatorNumber(weight), unit, readCalculatorNumber(minutes), activity);
  const inputClass = "min-w-0 rounded-md border border-input bg-background p-2";

  function changeUnit(target: Unit) {
    const value = readCalculatorNumber(weight);
    if (target !== unit && Number.isFinite(value)) {
      const converted = target === "kg" ? value * 0.45359237 : value / 0.45359237;
      setWeight(String(Number(converted.toPrecision(13))));
    }
    setUnit(target);
  }

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <label className="grid gap-1 text-sm font-medium">
              Body weight
              <input className={inputClass} type="number" min="0" step="any" value={weight} onChange={event => setWeight(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Unit
              <select className={inputClass} value={unit} onChange={event => changeUnit(event.target.value as Unit)}>
                <option value="lb">lb</option><option value="kg">kg</option>
              </select>
            </label>
          </div>
          <label className="grid gap-1 text-sm font-medium">
            Active riding time (minutes)
            <input className={inputClass} type="number" min="0" step="any" value={minutes} onChange={event => setMinutes(event.target.value)} />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Activity
            <select className={inputClass} value={activity} onChange={event => setActivity(event.target.value as Activity)}>
              {Object.entries(CYCLING_ACTIVITIES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
            </select>
          </label>
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2" onClick={() => {
            setWeight(DEFAULTS.weight); setUnit(DEFAULTS.unit); setMinutes(DEFAULTS.minutes); setActivity(DEFAULTS.activity);
          }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Estimated total energy during the ride</h2>
            <p className="break-words text-3xl font-bold text-primary">{number(result.gross)} kcal</p>
            <p>{number(result.active)} kcal above resting energy · {number(result.perHour)} kcal per hour</p>
            <p className="text-sm text-muted-foreground">{result.met} MET · Adult Compendium, 2024, code {activity}</p>
            <CopyCalculatorResult text={`Total energy: ${number(result.gross)} kcal; above rest: ${number(result.active)} kcal; intensity: ${result.met} MET`} />
          </> : <p role="alert">Enter a positive weight up to 500 kg (about 1,102 lb), and a duration from zero to 1,440 minutes.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/cycling-calories-calculator" />
    </div>
  );
}
