"use client";

import { useState, useEffect } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { Clock, RotateCcw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine, Legend } from "recharts";

// 1. TypeScript interfaces
interface ChartPoint {
  Speed: number;
  "1.5 second example": number;
  "3.0 second example": number;
  "Your Reaction Time": number;
}

interface ScheduleRow {
  speed: number;
  alert: number;
  distracted: number;
  user: number;
}

interface ReactionResults {
  distanceFt: number;
  distanceM: number;
  speed: number;
  delay: number;
  chartData: ChartPoint[];
  schedule: ScheduleRow[];
  isError: boolean;
  errorMsg?: string;
}

// 2. Pure calculation function
export const calculateReaction = (inputs: typeof DEFAULTS): ReactionResults => {
  const speedMph = readCalculatorNumber(inputs.speed);
  const reactionTime = readCalculatorNumber(inputs.reactionTime);

  if (!Number.isFinite(speedMph) || speedMph < 0 || speedMph > 400 || !Number.isFinite(reactionTime) || reactionTime < 0 || reactionTime > 60) {
    return {
      distanceFt: 0, distanceM: 0, speed: 0, delay: 0,
      chartData: [], schedule: [], isError: true, errorMsg: "Enter a speed from 0 to 400 mph and a delay from 0 to 60 seconds."
    };
  }

  // Distance traveled during reaction time
  // Speed in ft/s = Speed in MPH * (5280 / 3600)
  const speedFps = speedMph * (5280 / 3600);
  const distanceFt = speedFps * reactionTime;
  const distanceM = distanceFt * 0.3048;

  // Generate chart data comparing Alert (1.5s), Distracted (3.0s), and Current
  const chartData = [];
  const schedule = [];
  
  for (let s = 20; s <= 100; s += 10) {
    const fps = s * (5280 / 3600);
    const alertDist = fps * 1.5;
    const distDist = fps * 3.0;
    const userDist = fps * reactionTime;
    
    chartData.push({
      Speed: s,
      "1.5 second example": Math.round(alertDist),
      "3.0 second example": Math.round(distDist),
      "Your Reaction Time": Math.round(userDist)
    });

    if (s % 20 === 0) {
      schedule.push({
        speed: s,
        alert: Math.round(alertDist),
        distracted: Math.round(distDist),
        user: Math.round(userDist)
      });
    }
  }

  return {
    distanceFt: Number(distanceFt.toFixed(1)),
    distanceM: Number(distanceM.toFixed(1)),
    speed: speedMph, delay: reactionTime,
    chartData,
    schedule,
    isError: false
  };
};

// 3. DEFAULTS object
const DEFAULTS = {
  speed: "60",
  reactionTime: "1.5"
};

interface CompactInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  suffix?: string;
  step?: string;
}

const CompactInput = ({ id, label, value, onChange, placeholder, suffix, step }: CompactInputProps) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="text-[11px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      <input id={id} type="number" step={step || "any"} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full h-full px-3 py-1 text-base bg-transparent outline-none border-none text-foreground font-medium" />
      {suffix && <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0 font-semibold">{suffix}</span>}
    </div>
  </div>
);

// 4. Component
export default function ReactionTimeCalculator() {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [results, setResults] = useState<ReactionResults>(calculateReaction(DEFAULTS));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (key: keyof typeof DEFAULTS, val: string) => {
    const newInputs = { ...inputs, [key]: val };
    setInputs(newInputs);
    // Auto calculate on change
    const r = calculateReaction(newInputs);
    if (!r.isError) setResults(r);
  };

  const handlePreset = (val: string) => {
    handleChange("reactionTime", val);
  };

  const handleReset = () => {
    setInputs(DEFAULTS);
    setResults(calculateReaction(DEFAULTS));
  };

  const handleCalculate = () => {
    setResults(calculateReaction(inputs));
  };


  return (
    <>
      <div className="racira-page-container py-4">

        
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT 460px */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">
            
            <p className="text-sm text-muted-foreground mb-2">Calculate exactly how many feet your vehicle travels while your brain processes a hazard and moves your foot to the brake pedal.</p>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="speed" label="Vehicle Speed" value={inputs.speed} onChange={(v: string) => handleChange("speed", v)} suffix="MPH" placeholder="60" />
              <CompactInput id="react" label="Reaction Time" value={inputs.reactionTime} onChange={(v: string) => handleChange("reactionTime", v)} suffix="sec" step="0.1" placeholder="1.5" />
            </div>

            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-2 border-b border-border/50 pb-1">Quick Presets</div>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button type="button" onClick={() => handlePreset("1.0")} className="text-xs py-2 px-3 border border-border rounded-md hover:bg-secondary transition-colors text-left font-medium">F1 Driver (1.0s)</button>
              <button type="button" onClick={() => handlePreset("1.5")} className="text-xs py-2 px-3 border border-border rounded-md hover:bg-secondary transition-colors text-left font-medium">1.5 second example</button>
              <button type="button" onClick={() => handlePreset("2.5")} className="text-xs py-2 px-3 border border-border rounded-md hover:bg-secondary transition-colors text-left font-medium">Tired/Complex (2.5s)</button>
              <button type="button" onClick={() => handlePreset("4.0")} className="text-xs py-2 px-3 border border-border rounded-md hover:bg-secondary transition-colors text-left font-medium">Texting (4.0s)</button>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="button" onClick={handleCalculate} className="h-10 w-full rounded-md bg-primary text-primary-foreground font-semibold hover:opacity-90 transition">
                Calculate
              </button>
              <button type="button" onClick={handleReset} aria-label="Reset" title="Reset" className="h-10 w-10 shrink-0 rounded-md border border-input bg-background text-foreground hover:bg-muted/50 transition flex items-center justify-center">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            
          </div>

          {/* RIGHT fluid */}
          <div id="results-section" className="flex flex-col gap-4">
            {!results.isError && <CopyCalculatorResult text={`Reaction distance: ${results.distanceFt.toFixed(1)} ft / ${results.distanceM.toFixed(1)} m at ${results.speed} mph over ${results.delay} s`} />}
            {results.isError ? (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Error</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            ) : (
              <>
                {/* 1. Primary Result Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-6 relative overflow-hidden shadow-sm">
                    <div className="text-xs uppercase tracking-wide text-orange-600 dark:text-orange-500 mb-2 font-bold">Reaction distance</div>
                    <div className="flex items-end gap-3 mb-1">
                      <div className="text-4xl font-black text-orange-600 dark:text-orange-500 tracking-tighter">{results.distanceFt}</div>
                      <div className="text-2xl font-bold text-orange-600 dark:text-orange-500 mb-1">ft</div>
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-lg p-6 relative overflow-hidden shadow-sm">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Metric Distance</div>
                    <div className="flex items-end gap-3 mb-1">
                      <div className="text-4xl font-black text-foreground tracking-tighter">{results.distanceM}</div>
                      <div className="text-xl font-bold text-muted-foreground mb-1">meters</div>
                    </div>
                  </div>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-card border border-border rounded-lg p-4 text-center shadow-sm">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Speed</div>
                    <div className="text-2xl font-bold text-foreground">{results.speed} mph</div>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4 text-center shadow-sm">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Reaction Time</div>
                    <div className="text-2xl font-bold text-blue-500">{results.delay} s</div>
                  </div>
                </div>

                {/* 4. Chart */}
                <div className="card-calculator !p-5 border border-border bg-card shadow-sm mt-2">
                  <h3 className="text-base font-semibold text-foreground mb-4">Reaction Distance Comparison</h3>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={results.chartData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="Speed" tickFormatter={(val) => `${val} MPH`} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} type="number" domain={['dataMin', 'dataMax']} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(val) => `${val} ft`} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} domain={['auto', 'auto']} axisLine={false} tickLine={false} />
                        <ReferenceLine x={results.speed} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" label={{ position: 'top', value: 'Target', fill: 'hsl(var(--muted-foreground))', fontSize: 12, fontWeight: 'bold' }} />
                        
                        <RechartsTooltip 
                          formatter={(value: number, name: string) => [`${value} ft`, name]}
                          labelFormatter={(label) => `Speed: ${label} MPH`}
                          contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)' }} 
                        />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', marginTop: '10px' }} />
                        <Line type="monotone" name="1.5 second example" dataKey="1.5 second example" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} activeDot={{r: 6}} />
                        <Line type="monotone" name="3.0 second example" dataKey="3.0 second example" stroke="hsl(var(--destructive))" strokeWidth={3} dot={false} activeDot={{r: 6}} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="text-xs text-muted-foreground mt-3">The two reference lines use illustrative delays of 1.5 and 3 seconds.</div>
                </div>

                {/* 3. Breakdown Table */}
                <div className="card-calculator !p-0 overflow-hidden border border-border bg-card shadow-sm mt-2">
                  <div className="px-4 py-3 bg-muted/30 border-b border-border flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Distance Matrix by Speed</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted/10 border-b border-border text-muted-foreground uppercase text-[11px] tracking-wider">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Speed (MPH)</th>
                          <th className="px-4 py-3 font-semibold text-right">Alert (1.5s)</th>
                          <th className="px-4 py-3 font-semibold text-right text-destructive">Distracted (3.0s)</th>
                          <th className="px-4 py-3 font-semibold text-right text-orange-500">Your Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {results.schedule.map((row) => (
                          <tr key={row.speed} className={`hover:bg-muted/20 transition-colors ${row.speed === results.speed ? 'bg-orange-500/10 font-medium' : ''}`}>
                            <td className="px-4 py-3 text-foreground">{row.speed} MPH</td>
                            <td className="px-4 py-3 text-right text-primary font-bold">{row.alert} ft</td>
                            <td className="px-4 py-3 text-right text-destructive">{row.distracted} ft</td>
                            <td className="px-4 py-3 text-right text-orange-600 dark:text-orange-500 font-bold">{row.user} ft</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 5. Summary Statistics */}
                <div className="bg-muted/30 rounded-lg p-5 mt-2">
                  <div className="text-sm font-bold text-foreground mb-3">Summary Statistics</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm">
                    {results.schedule.map((row) => (
                      <div key={row.speed} className="flex justify-between gap-3">
                        <span className="text-muted-foreground">{row.speed} MPH</span>
                        <span className="text-foreground font-medium">{row.user} ft at your {results.delay} s</span>
                      </div>
                    ))}
                    <div className="flex justify-between gap-3 sm:col-span-2 border-t border-border pt-2 mt-1">
                      <span className="font-bold text-foreground">At {results.speed} mph</span>
                      <span className="font-bold text-foreground">{results.distanceFt} ft / {results.distanceM} m</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">Distance travelled before the brakes are applied at all. Braking distance is additional.</p>
                </div>

              </>
            )}
          </div>
        </div>
        
        {/* SEO CONTENT */}
        <PopularCalculators exclude="/calculator/reaction-time-calculator" />
      </div>
    </>
  );
}
