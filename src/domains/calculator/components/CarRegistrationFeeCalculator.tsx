"use client";

import { useState, useEffect } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, Printer, RotateCcw, Calculator } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";

// 1. TypeScript interfaces
interface RegistrationFeeResults {
  totalRegistrationFee: number;
  adValoremTax: number;
  baseAndPlateFees: number;
  localTaxes: number;
  latePenalty: number;
  breakdown: {
    baseFee: number;
    plateFee: number;
    titleFee: number;
    adValorem: number;
    localTax: number;
    lateFee: number;
  };
  isError: boolean;
  errorMsg?: string;
}

// 2. Pure calculation function
export const calculateRegistrationFee = (inputs: typeof DEFAULTS): RegistrationFeeResults => {
  const vehicleValue = readCalculatorNumber(inputs.vehicleValue);
  const baseFee = readCalculatorNumber(inputs.baseFee);
  const adValoremRate = readCalculatorNumber(inputs.adValoremRate) / 100 || 0;
  const plateFee = readCalculatorNumber(inputs.plateFee);
  const titleFee = readCalculatorNumber(inputs.titleFee);
  
  // Advanced
  const localTax = readCalculatorNumber(inputs.localTax);
  const lateFee = readCalculatorNumber(inputs.lateFee);

  if (![vehicleValue, baseFee, plateFee, titleFee, localTax, lateFee].every(value => Number.isFinite(value) && value >= 0 && value <= 1e9) || !Number.isFinite(adValoremRate) || adValoremRate < 0 || adValoremRate > 1) {
    return {
      totalRegistrationFee: 0, adValoremTax: 0, baseAndPlateFees: 0, localTaxes: 0, latePenalty: 0,
      breakdown: { baseFee: 0, plateFee: 0, titleFee: 0, adValorem: 0, localTax: 0, lateFee: 0 },
      isError: true, errorMsg: "Enter valid non-negative amounts up to one billion and a tax rate between 0% and 100%."
    };
  }

  // Value-based tax
  const adValorem = Math.round(vehicleValue * adValoremRate * 100) / 100;

  // Summaries
  const baseAndPlateFees = baseFee + plateFee + titleFee;
  const totalRegistrationFee = Math.round((baseAndPlateFees + adValorem + localTax + lateFee) * 100) / 100;

  return {
    totalRegistrationFee,
    adValoremTax: adValorem,
    baseAndPlateFees,
    localTaxes: localTax,
    latePenalty: lateFee,
    breakdown: {
      baseFee,
      plateFee,
      titleFee,
      adValorem,
      localTax,
      lateFee
    },
    isError: false
  };
};

// 3. DEFAULTS object
const DEFAULTS = {
  vehicleValue: "25000",
  baseFee: "50",
  adValoremRate: "1.5",
  plateFee: "25",
  titleFee: "15",
  // Advanced
  localTax: "0",
  lateFee: "0"
};

const CompactInput = ({ id, label, value, onChange, prefix, suffix, tooltip, type = "number", options }: any) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      {prefix && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{prefix}</span>}
      {options ? (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none border-none text-foreground font-medium">
          {options.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      ) : (
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none border-none text-foreground" />
      )}
      {suffix && <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{suffix}</span>}
    </div>
  </div>
);

// 4. Component
export default function CarRegistrationFeeCalculator() {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [results, setResults] = useState<RegistrationFeeResults>(calculateRegistrationFee(DEFAULTS));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (key: keyof typeof DEFAULTS, val: string) => {
    setInputs(prev => ({ ...prev, [key]: val }));
  };

  const handleCalculate = () => {
    setResults(calculateRegistrationFee(inputs));
    if (window.innerWidth < 1024) {
      window.scrollTo({ top: document.getElementById('results-section')?.offsetTop || 0, behavior: 'smooth' });
    }
  };

  const handleReset = () => {
    setInputs(DEFAULTS);
    setResults(calculateRegistrationFee(DEFAULTS));
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);

  const pieData = results.isError ? [] : [
    { name: "Base Fee", value: results.breakdown.baseFee, color: "#3b82f6" },
    { name: "Value Tax", value: results.breakdown.adValorem, color: "#10b981" },
    { name: "Plate/Title", value: results.breakdown.plateFee + results.breakdown.titleFee, color: "#f59e0b" },
    { name: "Local Tax", value: results.breakdown.localTax, color: "#8b5cf6" },
    { name: "Late Fee", value: results.breakdown.lateFee, color: "#ef4444" },
  ].filter(d => d.value > 0);


  return (
    <>
      <div className="racira-page-container py-4">
        
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT 460px */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">
            
            <div className="flex flex-col">
              <label htmlFor="vehicle-assessed-value" className="text-base font-medium text-foreground mb-1.5">Official assessed value</label>
              <div className="flex items-center rounded-md border border-input bg-primary/5 h-12 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20">
                <span className="pl-4 text-primary font-bold text-lg">$</span>
                <input id="vehicle-assessed-value" type="number" value={inputs.vehicleValue} onChange={e => handleChange("vehicleValue", e.target.value)} className="w-full h-full px-2 text-xl font-bold bg-transparent outline-none border-none text-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">Use the assessed value on your bill. The default inputs illustrate a hypothetical rate and fee schedule.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="base-fee" label="State Base Fee" value={inputs.baseFee} onChange={(v: string) => handleChange("baseFee", v)} prefix="$" />
              <CompactInput id="ad-valorem" label="Value Tax Rate" value={inputs.adValoremRate} onChange={(v: string) => handleChange("adValoremRate", v)} suffix="%" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="plate-fee" label="License Plate Fee" value={inputs.plateFee} onChange={(v: string) => handleChange("plateFee", v)} prefix="$" />
              <CompactInput id="title-fee" label="Title Transfer Fee" value={inputs.titleFee} onChange={(v: string) => handleChange("titleFee", v)} prefix="$" />
            </div>

            {/* Advanced Options */}
            <div>
              <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none">
                Advanced Options <ChevronDown className={`h-3 w-3 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>
              {showAdvanced && (
                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up">
                  <div className="col-span-2 text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Local Fees & Penalties</div>
                  <CompactInput id="local-tax" label="Local / County Tax" value={inputs.localTax} onChange={(v: string) => handleChange("localTax", v)} prefix="$" />
                  <CompactInput id="late-fee" label="Late Penalties" value={inputs.lateFee} onChange={(v: string) => handleChange("lateFee", v)} prefix="$" />
                </div>
              )}
            </div>

            <div className="flex gap-2.5 mt-2.5">
              <button type="button" onClick={handleCalculate} className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary/95 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm">Calculate</button>
              <button type="button" onClick={handleReset} className="w-10 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground h-10 transition-colors flex items-center justify-center focus:outline-none">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* RIGHT fluid */}
          <div id="results-section" className="flex min-w-0 flex-col gap-4">
            {!results.isError && <CopyCalculatorResult text={`Modeled registration fees: $${results.totalRegistrationFee.toFixed(2)}`} />}
            {results.isError ? (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Error</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            ) : (
              <>
                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <div className="flex justify-end absolute top-3 right-3">
                    <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus:outline-none">
                      <Printer className="h-3.5 w-3.5" /> Print
                    </button>
                  </div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Total Registration Due</div>
                  <div className="text-4xl font-bold text-primary mb-1">{formatCurrency(results.totalRegistrationFee)}</div>
                  <div className="text-sm text-muted-foreground">This is the estimated total cost to register, tag, and title your vehicle.</div>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="flex bg-card border border-border rounded-lg shadow-sm overflow-hidden">
                  <div className="flex-1 p-3 text-center border-r border-border">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Base & Plates</div>
                    <div className="text-lg font-bold text-foreground">{formatCurrency(results.baseAndPlateFees)}</div>
                  </div>
                  <div className="flex-1 p-3 text-center border-r border-border">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Value Tax</div>
                    <div className="text-lg font-bold text-emerald-600">{formatCurrency(results.adValoremTax)}</div>
                  </div>
                  <div className="flex-1 p-3 text-center">
                    <div className="text-xs text-muted-foreground uppercase font-semibold mb-1">Late Penalties</div>
                    <div className="text-lg font-bold text-red-500">{formatCurrency(results.latePenalty)}</div>
                  </div>
                </div>

                {/* 3. Breakdown Table */}
                <div className="card-calculator !p-0 overflow-hidden border border-border bg-card shadow-sm">
                  <div className="px-4 py-3 bg-muted/30 border-b border-border">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Fee Breakdown</h3>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex justify-between items-center px-4 py-2.5 text-base border-b border-border/50">
                      <span className="text-muted-foreground">State Base Registration</span>
                      <span className="font-medium text-foreground">{formatCurrency(results.breakdown.baseFee)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-base border-b border-border/50">
                      <span className="text-muted-foreground">Ad Valorem (Value Tax)</span>
                      <span className="font-medium text-foreground">{formatCurrency(results.breakdown.adValorem)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-base border-b border-border/50">
                      <span className="text-muted-foreground">License Plate Fee</span>
                      <span className="font-medium text-foreground">{formatCurrency(results.breakdown.plateFee)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-base border-b border-border/50">
                      <span className="text-muted-foreground">Title Transfer Fee</span>
                      <span className="font-medium text-foreground">{formatCurrency(results.breakdown.titleFee)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-base border-b border-border/50">
                      <span className="text-muted-foreground">Local / County Tax</span>
                      <span className="font-medium text-foreground">{formatCurrency(results.breakdown.localTax)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-2.5 text-base border-b border-border/50 last:border-0">
                      <span className="text-muted-foreground">Late Fees / Penalties</span>
                      <span className="font-medium text-red-500">{formatCurrency(results.breakdown.lateFee)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 text-base border-t-2 border-border font-bold bg-muted/10">
                      <span>Total Amount Due</span>
                      <span className="text-primary">{formatCurrency(results.totalRegistrationFee)}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Chart */}
                <div className="card-calculator !p-5 border border-border bg-card shadow-sm">
                  <h3 className="text-base font-semibold text-foreground mb-4">Cost Distribution</h3>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                          {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                        </Pie>
                        <RechartsTooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)' }} />
                        <Legend />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* SEO CONTENT */}
        <PopularCalculators exclude="/calculator/car-registration-fee-calculator" />
      </div>
    </>
  );
}
