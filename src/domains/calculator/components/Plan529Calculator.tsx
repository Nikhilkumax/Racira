"use client";

import { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { RotateCcw } from "lucide-react";

// 1. TypeScript interfaces
interface Plan529Results {
  totalCollegeCost: number;
  totalSavingsAtStart: number;
  shortfallOrSurplus: number;
  monthlyRequiredToCover: number | null;
  chartData: any[];
  schedule: any[];
  isError: boolean;
  errorMsg?: string;
}

// 2. Pure calculation function
export const calculate529 = (inputs: typeof DEFAULTS): Plan529Results => {
  const currentSavings = readCalculatorNumber(inputs.currentSavings);
  const monthlyContribution = readCalculatorNumber(inputs.monthlyContribution);
  const yearsToCollege = readCalculatorNumber(inputs.yearsToCollege);
  const expectedReturn = readCalculatorNumber(inputs.expectedReturn) / 100;
  const annualCollegeCost = readCalculatorNumber(inputs.annualCollegeCost);
  const collegeDuration = readCalculatorNumber(inputs.collegeDuration);
  const collegeInflation = readCalculatorNumber(inputs.collegeInflation) / 100;

  if (![currentSavings, monthlyContribution, annualCollegeCost].every(value => Number.isFinite(value) && value >= 0 && value <= 1e9) ||
      !Number.isInteger(yearsToCollege) || yearsToCollege < 0 || yearsToCollege > 50 ||
      !Number.isInteger(collegeDuration) || collegeDuration < 1 || collegeDuration > 12 ||
      !Number.isFinite(expectedReturn) || expectedReturn < -0.5 || expectedReturn > 1 ||
      !Number.isFinite(collegeInflation) || collegeInflation < -0.5 || collegeInflation > 1) {
    return { totalCollegeCost: 0, totalSavingsAtStart: 0, shortfallOrSurplus: 0,
      monthlyRequiredToCover: null, chartData: [], schedule: [], isError: true,
      errorMsg: "Use non-negative amounts, 0–50 years to enrollment, 1–12 years of education, and rates between −50% and 100%." };
  }

  const monthlyRate = expectedReturn / 12;
  const totalMonths = yearsToCollege * 12;
  const growthPower = totalMonths * Math.log1p(monthlyRate);
  const futureOfCurrent = currentSavings * Math.exp(growthPower);
  const contributionFactor = monthlyRate === 0 ? totalMonths : Math.expm1(growthPower) / monthlyRate;
  const futureSavings = futureOfCurrent + monthlyContribution * contributionFactor;

  // Calculate total college cost accounting for inflation at start of college
  let totalCollegeCost = 0;
  for (let i = 0; i < collegeDuration; i++) {
    const costForYear = annualCollegeCost * Math.pow(1 + collegeInflation, yearsToCollege + i);
    totalCollegeCost += costForYear;
  }

  const shortfallOrSurplus = futureSavings - totalCollegeCost;
  if (Math.max(futureSavings, totalCollegeCost) > 1e12) {
    return { totalCollegeCost: 0, totalSavingsAtStart: 0, shortfallOrSurplus: 0,
      monthlyRequiredToCover: null, chartData: [], schedule: [], isError: true,
      errorMsg: "The modeled savings or costs exceed $1 trillion. Check the amounts and rate assumptions." };
  }

  const remainingNeeded = Math.max(0, totalCollegeCost - futureOfCurrent);
  const requiredMonthly = remainingNeeded === 0 ? 0
    : contributionFactor === 0 ? null : Math.ceil(remainingNeeded / contributionFactor * 100) / 100;

  // Chart data and schedule
  const chartData = [];
  const schedule = [];

  let currentBalance = currentSavings;
  let totalContributions = currentSavings;

  for (let year = 1; year <= yearsToCollege; year++) {
    for (let m = 1; m <= 12; m++) {
      currentBalance = currentBalance * (1 + monthlyRate) + monthlyContribution;
      totalContributions += monthlyContribution;
    }
    chartData.push({
      Year: `Year ${year}`,
      "Total Contributions": Math.round(totalContributions),
      "Interest Earned": Math.round(currentBalance - totalContributions),
      "Total Balance": Math.round(currentBalance)
    });
    schedule.push({
      year,
      contributions: Math.round(totalContributions),
      interest: Math.round(currentBalance - totalContributions),
      balance: Math.round(currentBalance)
    });
  }

  return {
    totalCollegeCost,
    totalSavingsAtStart: futureSavings,
    shortfallOrSurplus,
    monthlyRequiredToCover: requiredMonthly,
    chartData,
    schedule,
    isError: false
  };
};

// 3. DEFAULTS object
const DEFAULTS = {
  currentSavings: "10000",
  monthlyContribution: "300",
  yearsToCollege: "10",
  expectedReturn: "7",
  annualCollegeCost: "25000",
  collegeDuration: "4",
  collegeInflation: "4",
  showAdvanced: false
};

const CompactInput = ({ id, label, value, onChange, placeholder, prefix, suffix, type = "number" }: any) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="text-[11px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      {prefix && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0 font-semibold">{prefix}</span>}
      <input id={id} type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 h-full px-3 py-1 text-sm bg-transparent outline-none border-none text-foreground font-medium" />
      {suffix && <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0 font-semibold">{suffix}</span>}
    </div>
  </div>
);

// 4. Component
export default function Plan529Calculator() {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [results, setResults] = useState<Plan529Results>(calculate529(DEFAULTS));
  const handleChange = (key: keyof typeof DEFAULTS, val: string | boolean) => {
    const newInputs = { ...inputs, [key]: val };
    setInputs(newInputs);
    if (key !== 'showAdvanced') {
      const r = calculate529(newInputs);
      setResults(r);
    }
  };

const handleCalculate = () => {
    const r = calculate529(inputs);
    setResults(r);
  };

  const handleReset = () => {
    setInputs(DEFAULTS);
    setResults(calculate529(DEFAULTS));
  };


  return (
    <>
      <div className="racira-page-container py-4">

        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT 460px */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">


            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="currentSavings" label="Current Savings" value={inputs.currentSavings} onChange={(v: string) => handleChange("currentSavings", v)} prefix="$" />
              <CompactInput id="monthlyContribution" label="Monthly Contribution" value={inputs.monthlyContribution} onChange={(v: string) => handleChange("monthlyContribution", v)} prefix="$" />
              <CompactInput id="yearsToCollege" label="Years to College" value={inputs.yearsToCollege} onChange={(v: string) => handleChange("yearsToCollege", v)} suffix="Years" />
              <CompactInput id="expectedReturn" label="Assumed nominal annual return" value={inputs.expectedReturn} onChange={(v: string) => handleChange("expectedReturn", v)} suffix="%" />
            </div>

            <div className="border-t border-border mt-2 pt-4">
              <button onClick={() => handleChange("showAdvanced", !inputs.showAdvanced)} className="flex items-center justify-between w-full text-sm font-semibold text-foreground hover:text-primary transition-colors">
                <span>Advanced College Cost Options</span>
                <span className="text-muted-foreground">{inputs.showAdvanced ? "▼" : "▶"}</span>
              </button>

              {inputs.showAdvanced && (
                <div className="grid grid-cols-2 gap-4 mt-4 animate-in fade-in slide-in-from-top-2">
                  <CompactInput id="annualCollegeCost" label="Current Annual College Cost" value={inputs.annualCollegeCost} onChange={(v: string) => handleChange("annualCollegeCost", v)} prefix="$" />
                  <CompactInput id="collegeDuration" label="College Duration" value={inputs.collegeDuration} onChange={(v: string) => handleChange("collegeDuration", v)} suffix="Years" />
                  <CompactInput id="collegeInflation" label="College Cost Inflation" value={inputs.collegeInflation} onChange={(v: string) => handleChange("collegeInflation", v)} suffix="%" />
                </div>
              )}
            </div>

            <div className="flex gap-2.5 mt-4">
                            <button type="button" onClick={handleCalculate} className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm">Calculate</button>
              <button type="button" onClick={handleReset} className="flex-1 rounded-md border border-border bg-background hover:bg-secondary text-foreground font-semibold h-11 transition-colors flex items-center justify-center gap-2 focus:outline-none shadow-sm">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </div>

          {/* RIGHT fluid */}
          <div id="results-section" className="flex min-w-0 flex-col gap-4">
            {!results.isError && <CopyCalculatorResult text={`Savings at enrollment: $${results.totalSavingsAtStart.toFixed(2)}; modeled education costs: $${results.totalCollegeCost.toFixed(2)}`} />}
            {results.isError ? (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Error</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-6 relative overflow-hidden shadow-sm">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Total College Cost</div>
                    <div className="flex items-end gap-3 mb-1">
                      <div className="text-4xl font-black text-primary tracking-tighter [overflow-wrap:anywhere]">${results.totalCollegeCost.toLocaleString()}</div>
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">Estimated future cost</div>
                  </div>

                  <div className="bg-card border border-border rounded-lg p-6 relative overflow-hidden shadow-sm">
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">529 Plan Balance</div>
                    <div className="flex items-end gap-3 mb-1">
                      <div className="text-4xl font-black text-foreground tracking-tighter [overflow-wrap:anywhere]">${results.totalSavingsAtStart.toLocaleString()}</div>
                    </div>
                    <div className="text-sm text-muted-foreground font-medium">At start of college</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-card border border-border rounded-lg p-4 text-center shadow-sm">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Shortfall / Surplus</div>
                    <div className={`text-2xl font-bold ${results.shortfallOrSurplus >= 0 ? 'text-emerald-500' : 'text-destructive'}`}>
                      {results.shortfallOrSurplus >= 0 ? '+' : '-'}${Math.abs(results.shortfallOrSurplus).toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4 text-center shadow-sm">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Monthly Required</div>
                    <div className="text-2xl font-bold text-primary">{results.monthlyRequiredToCover === null ? "Fund at enrollment" : `$${results.monthlyRequiredToCover.toLocaleString("en-US", { maximumFractionDigits: 2 })}`}</div>
                  </div>
                  <div className="bg-card border border-border rounded-lg p-4 text-center shadow-sm">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Current Monthly</div>
                    <div className="text-2xl font-bold text-foreground">${parseFloat(inputs.monthlyContribution || '0').toLocaleString()}</div>
                  </div>
                </div>

                <div className="card-calculator !p-5 border border-border bg-card shadow-sm mt-2">
                  <h3 className="text-base font-semibold text-foreground mb-4">529 Plan Growth Projection</h3>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={results.chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="Year" tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(val) => `$${(val/1000)}k`} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} axisLine={false} tickLine={false} width={50} />
                        <RechartsTooltip formatter={(value: number) => `$${value.toLocaleString()}`} contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', marginTop: '10px' }} />
                        <Area type="monotone" dataKey="Total Contributions" stackId="1" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.8} />
                        <Area type="monotone" dataKey="Interest Earned" stackId="1" stroke="hsl(150, 80%, 40%)" fill="hsl(150, 80%, 40%)" fillOpacity={0.8} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card-calculator !p-0 overflow-hidden border border-border bg-card shadow-sm mt-2">
                  <div className="px-4 py-3 bg-muted/30 border-b border-border flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Growth Schedule</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted/10 border-b border-border text-muted-foreground uppercase text-[11px] tracking-wider">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Year</th>
                          <th className="px-4 py-3 font-semibold text-right">Contributions</th>
                          <th className="px-4 py-3 font-semibold text-right text-emerald-600 dark:text-emerald-500">Interest Earned</th>
                          <th className="px-4 py-3 font-semibold text-right text-primary">Total Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {results.schedule.slice(0, 10).map((row) => (
                          <tr key={row.year} className="hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-3 text-foreground font-medium">Year {row.year}</td>
                            <td className="px-4 py-3 text-right text-muted-foreground">${row.contributions.toLocaleString()}</td>
                            <td className="px-4 py-3 text-right text-emerald-600 dark:text-emerald-500">${row.interest.toLocaleString()}</td>
                            <td className="px-4 py-3 text-right text-primary font-bold">${row.balance.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <PopularCalculators exclude="/calculator/plan529-calculator" />
      </div>
    </>
  );
}
