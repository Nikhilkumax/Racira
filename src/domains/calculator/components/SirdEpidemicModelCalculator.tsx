"use client";
import { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { RotateCcw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

interface SirdInput {
  population: number;
  initialInfected: number;
  transmissionRate: number; // beta
  recoveryRate: number; // gamma
  fatalityRate: number; // CFR as %
  days: number;
}

interface SirdResult {
  r0: number;
  herdImmunity: number;
  peakInfected: number;
  peakDay: number;
  totalInfected: number;
  totalRecovered: number;
  totalDeceased: number;
  finalSusceptible: number;
  chartData: { day: number; infected: number; recovered: number; deceased: number }[];
  breakdown: { label: string; value: string }[];
  summaryStats: { label: string; value: string }[];
}

export function calcSird(input: SirdInput): SirdResult | null {
  const pop = input.population;
  if (!Number.isInteger(pop) || pop < 1 || pop > 1e9 ||
      !Number.isInteger(input.initialInfected) || input.initialInfected < 0 || input.initialInfected > pop ||
      !Number.isFinite(input.transmissionRate) || input.transmissionRate < 0 || input.transmissionRate > 1 ||
      !Number.isFinite(input.recoveryRate) || input.recoveryRate < 0.000001 || input.recoveryRate > 1 ||
      !Number.isFinite(input.fatalityRate) || input.fatalityRate < 0 || input.fatalityRate > 100 ||
      !Number.isInteger(input.days) || input.days < 1 || input.days > 3650) return null;

  const cfr = input.fatalityRate / 100;
  let S = pop - input.initialInfected;
  let I = input.initialInfected;
  let R = 0;
  let D = 0;

  const r0 = input.recoveryRate > 0 ? input.transmissionRate / input.recoveryRate : 0;
  const herdImmunity = r0 > 1 ? (1 - 1 / r0) * 100 : 0;

  let peakInfected = I;
  let peakDay = 0;
  const chartData = [{ day: 0, infected: I, recovered: 0, deceased: 0 }];

  for (let day = 1; day <= input.days; day++) {
    const newInfections = (input.transmissionRate * S * I) / pop;
    const newRecoveries = input.recoveryRate * I;
    const deaths = newRecoveries * cfr;
    const recoveries = newRecoveries - deaths;

    S -= newInfections;
    I += newInfections - newRecoveries;
    R += recoveries;
    D += deaths;

    if (I > peakInfected) {
      peakInfected = I;
      peakDay = day;
    }
    if (day % Math.ceil(input.days / 60) === 0 || day === input.days) {
      chartData.push({ day, infected: Math.round(I), recovered: Math.round(R), deceased: Math.round(D) });
    }
  }

  const totalInfected = pop - S;
  const totalDeceased = D;

  const breakdown = [
    { label: "Population", value: pop.toLocaleString() },
    { label: "Initial Infected", value: input.initialInfected.toLocaleString() },
    { label: "Transmission Rate (β)", value: input.transmissionRate.toFixed(2) },
    { label: "Removal Rate (γ)", value: input.recoveryRate.toFixed(2) },
    { label: "Basic Reproduction Number (R₀)", value: r0.toFixed(2) },
    { label: "Herd Immunity Threshold", value: `${herdImmunity.toFixed(1)}%` },
    { label: "Peak Active Infections", value: `${Math.round(peakInfected).toLocaleString()} (day ${peakDay})` },
    { label: "Total Infected", value: `${Math.round(totalInfected).toLocaleString()}` },
    { label: "Recovered", value: `${Math.round(R).toLocaleString()}` },
    { label: "Deceased (CFR ${(cfr * 100).toFixed(0)}%)", value: `${Math.round(totalDeceased).toLocaleString()}` },
  ];

  const summaryStats = [
    { label: "R₀ (Basic Rep. Number)", value: r0.toFixed(2) },
    { label: "Peak Active Infections", value: `${Math.round(peakInfected).toLocaleString()}` },
    { label: "Peak Day", value: `${peakDay}` },
    { label: "Total Infected", value: `${Math.round(totalInfected).toLocaleString()}` },
    { label: "Recovered", value: `${Math.round(R).toLocaleString()}` },
    { label: "Deceased", value: `${Math.round(totalDeceased).toLocaleString()}` },
  ];

  return { r0, herdImmunity, peakInfected, peakDay, totalInfected, totalRecovered: R, totalDeceased, finalSusceptible: S, chartData, breakdown, summaryStats };
}

const DEFAULTS: SirdInput = { population: 100000, initialInfected: 100, transmissionRate: 0.3, recoveryRate: 0.1, fatalityRate: 2, days: 180 };

const inp = "flex items-center rounded-md border border-input bg-background h-10 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary";
const ci = "w-full h-full px-3 text-base bg-transparent outline-none border-none text-foreground";

export default function SirdEpidemicModelCalculator() {
  const [population, setPopulation] = useState(String(DEFAULTS.population));
  const [initialInfected, setInitialInfected] = useState(String(DEFAULTS.initialInfected));
  const [beta, setBeta] = useState(String(DEFAULTS.transmissionRate));
  const [gamma, setGamma] = useState(String(DEFAULTS.recoveryRate));
  const [cfr, setCfr] = useState(String(DEFAULTS.fatalityRate));
  const [days, setDays] = useState(String(DEFAULTS.days));
  const [result, setResult] = useState<SirdResult | null>(() => calcSird(DEFAULTS));


  const calculate = () =>
    setResult(calcSird({
      population: readCalculatorNumber(population),
      initialInfected: readCalculatorNumber(initialInfected),
      transmissionRate: readCalculatorNumber(beta),
      recoveryRate: readCalculatorNumber(gamma),
      fatalityRate: readCalculatorNumber(cfr),
      days: readCalculatorNumber(days),
    }));
  const reset = () => {
    setPopulation(String(DEFAULTS.population));
    setInitialInfected(String(DEFAULTS.initialInfected));
    setBeta(String(DEFAULTS.transmissionRate));
    setGamma(String(DEFAULTS.recoveryRate));
    setCfr(String(DEFAULTS.fatalityRate));
    setDays(String(DEFAULTS.days));
    setResult(calcSird(DEFAULTS));
  };



  return (
    <>

      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          <div className="card-calculator flex flex-col gap-4 !p-5 border border-border bg-card shadow-sm">
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Population</label>
                <div className={inp}><input type="number" value={population} onChange={(e) => setPopulation(e.target.value)} className={ci} /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Initial Infected</label>
                <div className={inp}><input type="number" value={initialInfected} onChange={(e) => setInitialInfected(e.target.value)} className={ci} /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Transmission Rate (β)</label>
                <div className={inp}><input type="number" value={beta} onChange={(e) => setBeta(e.target.value)} step={0.01} className={ci} /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Removal Rate (γ)</label>
                <div className={inp}><input type="number" value={gamma} onChange={(e) => setGamma(e.target.value)} step={0.01} className={ci} /></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Case Fatality Rate</label>
                <div className={inp}><input type="number" value={cfr} onChange={(e) => setCfr(e.target.value)} step={0.1} className={ci} /><span className="pr-3 text-muted-foreground text-sm">%</span></div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Simulation Days</label>
                <div className={inp}><input type="number" value={days} onChange={(e) => setDays(e.target.value)} className={ci} /></div>
              </div>
            </div>

            <div className="flex gap-3 mt-1">
              <button onClick={calculate} className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all shadow-sm">Calculate</button>
              <button onClick={reset} className="w-10 h-10 rounded-md border border-border bg-background hover:bg-secondary flex items-center justify-center" aria-label="Reset">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {!result && <p role="alert">Enter a whole population from 1 to 1 billion, an infected count from zero to population, transmission from 0 to 1, removal from 0.000001 to 1, fatality share from 0% to 100% and a whole duration from 1 to 3,650 days.</p>}
          {result && (
              <>
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5">
                  <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Peak Active Infections</div>
                  <div className="text-4xl font-extrabold tracking-tight text-primary">{Math.round(result.peakInfected).toLocaleString()}</div>
                  <CopyCalculatorResult text={`Peak active: ${Math.round(result.peakInfected)} on day ${result.peakDay}; total infected: ${Math.round(result.totalInfected)}; recovered: ${Math.round(result.totalRecovered)}; deceased: ${Math.round(result.totalDeceased)}`} />
                  <div className="text-sm text-muted-foreground mt-1">on day {result.peakDay} · R₀ = {result.r0.toFixed(2)} · herd immunity at {result.herdImmunity.toFixed(1)}%</div>
                </div>

                <div className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-0 border border-border rounded-lg overflow-hidden bg-card">
                  {[["R₀", result.r0.toFixed(2)], ["Total Infected", `${Math.round(result.totalInfected).toLocaleString()}`], ["Deceased", `${Math.round(result.totalDeceased).toLocaleString()}`]].map(([l, v], i) => (
                    <div key={i} className={`p-4 text-center ${i > 0 ? "border-l border-border" : ""}`}>
                      <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">{l}</div>
                      <div className="text-base font-bold">{v}</div>
                    </div>
                  ))}
                </div>

                <div className="card-calculator !p-5 border border-border bg-card">
                  <h3 className="text-base font-bold mb-4">Model Breakdown</h3>
                  <table className="w-full text-base"><tbody>
                    {result.breakdown.map((r, i) => (
                      <tr key={i} className={`border-b border-border/50 last:border-0 ${i === 6 ? "bg-secondary/30 font-bold" : ""}`}>
                        <td className="py-2.5 px-3 text-muted-foreground">{r.label}</td>
                        <td className="py-2.5 px-3 text-right font-semibold">{r.value}</td>
                      </tr>
                    ))}
                  </tbody></table>
                </div>

                <div className="card-calculator !p-5 border border-border bg-card">
                  <h3 className="text-base font-bold mb-4">Epidemic Curve</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={result.chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}K`} />
                      <Tooltip formatter={(v: number) => [v.toLocaleString(), ""]} labelFormatter={(l) => `Day ${l}`} />
                      <Legend />
                      <Line type="monotone" dataKey="infected" name="Infected" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="recovered" name="Recovered" stroke="#10b981" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="deceased" name="Deceased" stroke="#ef4444" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-muted/30 rounded-lg p-5">
                  <h3 className="text-base font-bold mb-4">Summary Statistics</h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-base">
                    {result.summaryStats.map((s, i) => (
                      <div key={i} className="flex justify-between"><span className="text-muted-foreground">{s.label}:</span><span className="font-semibold">{s.value}</span></div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <PopularCalculators exclude="/calculator/sird-epidemic-model-calculator" />
      </div>
    </>
  );
}
