"use client";

import React, { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, RotateCcw } from "lucide-react";

type UnitBase = "decimal" | "binary";

interface SsdInputs {
  capacityGb: number;
  tbwTb: number;
  dailyWritesGb: number;
  warrantyYears: number;
  annualGrowthPct: number;
  unitBase: UnitBase;
  decimals: number;
}

export const DEFAULTS: SsdInputs = {
  capacityGb: 1000,
  tbwTb: 600,
  dailyWritesGb: 50,
  warrantyYears: 5,
  annualGrowthPct: 0,
  unitBase: "decimal",
  decimals: 1,
};

const fmt = (v: number, d = 1) =>
  Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";

const fmtInt = (v: number) => (Number.isFinite(v) ? Math.round(v).toLocaleString("en-US") : "—");
const timeLabel = (years: number | null, places: number) =>
  years === null ? "Unreached at zero writes" : `${fmt(years, places)} years`;

interface BreakdownRow {
  label: string;
  value: string;
  highlight?: boolean;
}

interface SsdResult {
  valid: boolean;
  errorMsg: string;
  bytesPerTb: number;
  tbwBytes: number;
  dailyBytes: number;
  dwpd: number;
  annualWritesTb: number;
  annualPct: number;
  yearsConstant: number | null;
  yearsWithGrowth: number | null;
  warrantyWritesTb: number;
  warrantyPct: number;
  endurancePerGb: number;
  ratioToWarranty: number | null;
  verdict: string;
  verdictColor: string;
  breakdown: BreakdownRow[];
}

export function calculateSsd(input: SsdInputs): SsdResult {
  const blank = (errorMsg: string): SsdResult => ({
    valid: false,
    errorMsg,
    bytesPerTb: 0,
    tbwBytes: 0,
    dailyBytes: 0,
    dwpd: 0,
    annualWritesTb: 0,
    annualPct: 0,
    yearsConstant: null,
    yearsWithGrowth: null,
    warrantyWritesTb: 0,
    warrantyPct: 0,
    endurancePerGb: 0,
    ratioToWarranty: null,
    verdict: "",
    verdictColor: "text-muted-foreground",
    breakdown: [],
  });

  const nums = [input.capacityGb, input.tbwTb, input.dailyWritesGb, input.warrantyYears, input.annualGrowthPct, input.decimals];
  if (!nums.every((v) => Number.isFinite(v))) return blank("Enter a number in every field to size the endurance.");
  if (nums.some(value => value > 1e9)) return blank("Keep values at or below one billion.");
  if (input.capacityGb < 0.000001) return blank("Capacity must be greater than zero.");
  if (input.tbwTb < 0.000001) return blank("TBW rating must be greater than zero.");
  if (input.dailyWritesGb < 0) return blank("Daily writes cannot be negative.");
  if (input.warrantyYears < 0 || input.warrantyYears > 20) return blank("Warranty should be between 0 and 20 years.");
  if (input.annualGrowthPct < 0 || input.annualGrowthPct > 200) return blank("Annual growth should be between 0% and 200%.");
  if (input.dailyWritesGb > 0 && input.dailyWritesGb < 0.000001) return blank("Enter daily writes of zero or at least 0.000001 in the selected units.");

  if (!Number.isInteger(input.decimals) || input.decimals < 0 || input.decimals > 2 ||
      !["decimal", "binary"].includes(input.unitBase)) return blank("Select valid units and display precision.");
  const d = input.decimals;
  const smallUnit = input.unitBase === "decimal" ? "GB" : "GiB";
  const largeUnit = input.unitBase === "decimal" ? "TB" : "TiB";
  const bytesPerTb = input.unitBase === "decimal" ? 1e12 : 1024 ** 4;
  const bytesPerGb = input.unitBase === "decimal" ? 1e9 : 1024 ** 3;

  const tbwBytes = input.tbwTb * bytesPerTb;
  const dailyBytes = input.dailyWritesGb * bytesPerGb;

  // Drive writes per day: host bytes written per day relative to the drive's capacity.
  const dwpd = dailyBytes / (input.capacityGb * bytesPerGb);
  const annualWritesTb = (dailyBytes * 365) / bytesPerTb;
  const annualPct = (annualWritesTb / input.tbwTb) * 100;

  const yearsConstant = dailyBytes === 0 ? null : tbwBytes / (dailyBytes * 365);

  // Growth occurs at each anniversary, with constant daily writes within a year.
  const growth = input.annualGrowthPct / 100;
  const logGrowth = Math.log1p(growth);
  const yearlyTotal = (years: number) => growth === 0 ? years : Math.expm1(years * logGrowth) / growth;
  let yearsWithGrowth = yearsConstant;
  if (yearsConstant !== null && growth > 0 && logGrowth > 0) {
    const fullYears = Math.floor(Math.log1p(yearsConstant * growth) / logGrowth);
    const fraction = Math.max(0, yearsConstant - yearlyTotal(fullYears)) / Math.exp(fullYears * logGrowth);
    yearsWithGrowth = fullYears + fraction;
  }
  const fullWarrantyYears = Math.floor(input.warrantyYears);
  const warrantyWritesTb = annualWritesTb * (
    yearlyTotal(fullWarrantyYears) + (input.warrantyYears - fullWarrantyYears) * Math.exp(fullWarrantyYears * logGrowth)
  );
  const warrantyPct = (warrantyWritesTb / input.tbwTb) * 100;
  const endurancePerGb = input.tbwTb * (bytesPerTb / bytesPerGb) / input.capacityGb;
  const ratioToWarranty = input.warrantyYears >= 0.000001 && yearsWithGrowth !== null ? yearsWithGrowth / input.warrantyYears : null;

  const reachesBeforeWarranty = yearsWithGrowth !== null && warrantyPct > 100;
  const verdict = reachesBeforeWarranty
    ? "Modeled writes reach the rating before the entered warranty duration"
    : "Modeled writes through the entered warranty duration stay within the rating";
  const verdictColor = reachesBeforeWarranty ? "text-orange-600" : "text-foreground";

  const breakdown: BreakdownRow[] = [
    { label: "Drive capacity", value: `${fmt(input.capacityGb, d)} ${smallUnit}` },
    { label: "Endurance rating", value: `${fmt(input.tbwTb, d)} ${largeUnit} written` },
    { label: "Rated bytes written", value: `${fmtInt(tbwBytes)} bytes` },
    { label: "Host writes per day", value: `${fmt(input.dailyWritesGb, 1)} ${smallUnit}` },
    { label: "Drive writes per day (DWPD)", value: fmt(dwpd, 3), highlight: true },
    { label: "Annual writes", value: `${fmt(annualWritesTb, 1)} ${largeUnit} · ${fmt(annualPct, 2)}% of TBW` },
    { label: `Endurance per ${largeUnit} of capacity`, value: `${fmt(endurancePerGb, 1)} ${largeUnit} written per ${largeUnit} capacity` },
    { label: "Time to rated writes at a constant write rate", value: timeLabel(yearsConstant, 2), highlight: true },
    {
      label: `Time to rated writes with ${fmt(input.annualGrowthPct, 0)}% annual write growth`,
      value: timeLabel(yearsWithGrowth, 2),
    },
    { label: `Total written across a ${fmt(input.warrantyYears, 2)}-year warranty`, value: `${fmt(warrantyWritesTb, 2)} ${largeUnit}` },
    { label: "TBW consumed within the warranty", value: `${fmt(warrantyPct, 1)}%` },
  ];

  return {
    valid: true,
    errorMsg: "",
    bytesPerTb,
    tbwBytes,
    dailyBytes,
    dwpd,
    annualWritesTb,
    annualPct,
    yearsConstant,
    yearsWithGrowth,
    warrantyWritesTb,
    warrantyPct,
    endurancePerGb,
    ratioToWarranty,
    verdict,
    verdictColor,
    breakdown,
  };
}

interface CompactInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
  hint?: string;
  error?: string;
  type?: string;
  min?: string;
  max?: string;
  step?: string;
  suffix?: string;
  tooltip?: string;
}

const CompactInput = ({
  id,
  label,
  value,
  onChange,
  onEnter,
  hint,
  error,
  type = "number",
  min,
  max,
  step,
  suffix,
  tooltip,
}: CompactInputProps) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1" title={tooltip}>
      {label}
    </label>
    <div
      className={`relative w-full flex items-center rounded-md border bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all ${
        error ? "border-destructive" : "border-input"
      }`}
    >
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter) onEnter();
        }}
        className="w-full h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
      />
      {suffix && (
        <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{suffix}</span>
      )}
    </div>
    {hint && !error && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
    {error && <p className="text-[11px] text-destructive mt-1">{error}</p>}
  </div>
);

const CompactSelect = ({
  id,
  label,
  value,
  onChange,
  options,
  tooltip,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  tooltip?: string;
}) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1" title={tooltip}>
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-full px-3 py-1 text-base bg-background outline-none focus:outline-none border-none text-foreground"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  </div>
);

const SubSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">{title}</div>
    {children}
  </div>
);

export default function SsdTbwCalculator() {
  const [capacityGb, setCapacityGb] = useState(String(DEFAULTS.capacityGb));
  const [tbwTb, setTbwTb] = useState(String(DEFAULTS.tbwTb));
  const [dailyWritesGb, setDailyWritesGb] = useState(String(DEFAULTS.dailyWritesGb));
  const [warrantyYears, setWarrantyYears] = useState(String(DEFAULTS.warrantyYears));
  const [annualGrowthPct, setAnnualGrowthPct] = useState(String(DEFAULTS.annualGrowthPct));
  const [unitBase, setUnitBase] = useState<string>(DEFAULTS.unitBase);
  const [decimals, setDecimals] = useState(String(DEFAULTS.decimals));
  const [showAdv, setShowAdv] = useState(false);

  const getInputs = (): SsdInputs => ({
    capacityGb: readCalculatorNumber(capacityGb),
    tbwTb: readCalculatorNumber(tbwTb),
    dailyWritesGb: readCalculatorNumber(dailyWritesGb),
    warrantyYears: readCalculatorNumber(warrantyYears),
    annualGrowthPct: readCalculatorNumber(annualGrowthPct),
    unitBase: unitBase as UnitBase,
    decimals: readCalculatorNumber(decimals),
  });

  const [calcInputs, setCalcInputs] = useState<SsdInputs>(() => DEFAULTS);
  const [results, setResults] = useState<SsdResult>(() => calculateSsd(DEFAULTS));

  const runCalculate = () => {
    const inputs = getInputs();
    setCalcInputs(inputs);
    setResults(calculateSsd(inputs));
  };

  const reset = () => {
    setCapacityGb(String(DEFAULTS.capacityGb));
    setTbwTb(String(DEFAULTS.tbwTb));
    setDailyWritesGb(String(DEFAULTS.dailyWritesGb));
    setWarrantyYears(String(DEFAULTS.warrantyYears));
    setAnnualGrowthPct(String(DEFAULTS.annualGrowthPct));
    setUnitBase(DEFAULTS.unitBase);
    setDecimals(String(DEFAULTS.decimals));
    setShowAdv(false);
    setCalcInputs(DEFAULTS);
    setResults(calculateSsd(DEFAULTS));
  };

  const capNum = readCalculatorNumber(capacityGb);
  const tbwNum = readCalculatorNumber(tbwTb);
  const dailyNum = readCalculatorNumber(dailyWritesGb);
  const warrantyNum = readCalculatorNumber(warrantyYears);

  const errors = {
    capacityGb: !Number.isFinite(capNum) || capNum <= 0 ? "Must be greater than zero" : "",
    tbwTb: !Number.isFinite(tbwNum) || tbwNum <= 0 ? "Must be greater than zero" : "",
    dailyWritesGb:
      !Number.isFinite(dailyNum) || dailyNum < 0 ? "Cannot be negative" : dailyNum === 0 ? "Enter the expected writes" : "",
    warrantyYears: !Number.isFinite(warrantyNum) || warrantyNum < 0 || warrantyNum > 20 ? "Use 0–20 years" : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);


  return (
    <>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUTS */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">
            <SubSection title="Drive & Workload">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="capacity"
                  label="Drive Capacity"
                  value={capacityGb}
                  onChange={setCapacityGb}
                  onEnter={runCalculate}
                  min="1"
                  step="any"
                  suffix={unitBase === "decimal" ? "GB" : "GiB"}
                  error={errors.capacityGb}
                  tooltip="Advertised capacity of the SSD."
                />
                <CompactInput
                  id="tbw-rating"
                  label="TBW Rating"
                  value={tbwTb}
                  onChange={setTbwTb}
                  onEnter={runCalculate}
                  min="1"
                  step="any"
                  suffix={unitBase === "decimal" ? "TB" : "TiB"}
                  error={errors.tbwTb}
                  hint="Use the host-write rating stated by the manufacturer."
                  tooltip="Endurance rating from the datasheet."
                />
              </div>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                <CompactInput
                  id="daily-writes"
                  label="Daily Host Writes"
                  value={dailyWritesGb}
                  onChange={setDailyWritesGb}
                  onEnter={runCalculate}
                  min="0"
                  step="any"
                  suffix={unitBase === "decimal" ? "GB/day" : "GiB/day"}
                  error={errors.dailyWritesGb}
                  tooltip="Total data written to the drive each day."
                />
                <CompactInput
                  id="warranty"
                  label="Warranty Period"
                  value={warrantyYears}
                  onChange={setWarrantyYears}
                  onEnter={runCalculate}
                  min="0"
                  max="20"
                  step="1"
                  suffix="years"
                  error={errors.warrantyYears}
                  tooltip="Manufacturer warranty, compared against the TBW-limited life."
                />
              </div>
            </SubSection>

            {/* ADVANCED OPTIONS */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdv(!showAdv)}
                className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none"
              >
                Advanced Options
                <ChevronDown className={`h-3 w-3 transition-transform ${showAdv ? "rotate-180" : ""}`} />
              </button>

              {showAdv && (
                <div className="flex flex-col gap-4 p-4 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up !overflow-visible">
                  <SubSection title="Workload Growth & Units">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="annual-growth"
                        label="Annual Write Growth"
                        value={annualGrowthPct}
                        onChange={setAnnualGrowthPct}
                        onEnter={runCalculate}
                        min="0"
                        max="200"
                        step="any"
                        suffix="%/yr"
                        tooltip="Compounding growth in daily writes, such as more video or larger datasets."
                      />
                      <CompactSelect
                        id="unit-base"
                        label="Capacity Units"
                        value={unitBase}
                        onChange={setUnitBase}
                        options={[
                          { value: "decimal", label: "Decimal — 1 TB = 1000 GB" },
                          { value: "binary", label: "Binary — 1 TiB = 1024 GiB" },
                        ]}
                        tooltip="Manufacturers quote decimal; operating systems often report binary."
                      />
                    </div>
                  </SubSection>
                  <SubSection title="Display">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="decimals"
                        label="Decimals"
                        value={decimals}
                        onChange={setDecimals}
                        onEnter={runCalculate}
                        min="0"
                        max="2"
                        step="1"
                        tooltip="Decimal places used for the lifespan figures."
                      />
                    </div>
                  </SubSection>
                </div>
              )}
            </div>

            {/* BUTTONS */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={runCalculate}
                disabled={hasErrors}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary/95 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset"
                className="h-10 w-10 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground transition-colors flex items-center justify-center shrink-0 shadow-sm"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* RIGHT: RESULTS */}
          <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
            {!results.valid && (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Check your inputs</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            )}

            {/* 1. PRIMARY RESULT CARD */}
            <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative overflow-hidden">
              <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Time to rated writes</div>
              <div className="break-words text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                {results.valid ? timeLabel(results.yearsConstant, calcInputs.decimals) : "—"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {results.valid
                  ? `${fmt(calcInputs.dailyWritesGb, 1)} ${calcInputs.unitBase === "decimal" ? "GB" : "GiB"} written per day against ${fmt(calcInputs.tbwTb, 2)} ${calcInputs.unitBase === "decimal" ? "TB" : "TiB"} written on a ${fmt(calcInputs.capacityGb, 2)} ${calcInputs.unitBase === "decimal" ? "GB" : "GiB"} drive`
                  : "Fix the highlighted inputs to see the endurance"}
              </div>
            </div>

            {/* 2. 3-STAT BAR */}
            <div className="grid grid-cols-3 gap-2 break-words px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">DWPD</span>
                <span className="font-extrabold text-foreground">{results.valid ? fmt(results.dwpd, 3) : "—"}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">TBW per year</span>
                <span className="font-extrabold text-foreground">
                  {results.valid ? `${fmt(results.annualPct, 2)}%` : "—"}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Vs warranty</span>
                <span className={`font-extrabold ${results.verdictColor}`}>
                  {results.ratioToWarranty === null ? "Unavailable" : `${fmt(results.ratioToWarranty, 1)}×`}
                </span>
              </div>
            </div>

            {/* 3. BREAKDOWN TABLE */}
            {results.valid && <CopyCalculatorResult text={`Drive writes per day: ${fmt(results.dwpd, 3)}; time to rated writes with growth: ${timeLabel(results.yearsWithGrowth, 2)}`} />}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Endurance Measure</th>
                    <th className="p-2.5 pr-3 text-right w-[200px]">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {results.valid ? (
                    results.breakdown.map((row) => (
                      <tr key={row.label} className={row.highlight ? "bg-secondary/20" : "hover:bg-secondary/20 transition-colors"}>
                        <td className="p-2.5 pl-3 font-semibold text-foreground">{row.label}</td>
                        <td className="p-2.5 pr-3 text-right text-foreground">{row.value}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="p-2.5 pl-3 text-muted-foreground" colSpan={2}>
                        Enter the drive and workload figures to see the endurance arithmetic.
                      </td>
                    </tr>
                  )}
                  {results.valid && (
                    <tr className="font-bold bg-secondary/30 border-t-2 border-border">
                      <td className="p-2.5 pl-3 text-foreground">Years until TBW is written</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">
                        {timeLabel(results.yearsConstant, calcInputs.decimals)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. SUMMARY STATISTICS */}
            <div className="bg-muted/30 rounded-lg p-5">
              <div className="text-xs uppercase tracking-wide text-muted-foreground mb-3 font-bold">Summary Statistics</div>
              <div className="grid grid-cols-2 gap-4 break-words">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Capacity</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.capacityGb, 0)} ${calcInputs.unitBase === "decimal" ? "GB" : "GiB"}` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">TBW rating</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.tbwTb, 0)} ${calcInputs.unitBase === "decimal" ? "TB" : "TiB"}` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Daily writes</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.dailyWritesGb, 1)} ${calcInputs.unitBase === "decimal" ? "GB" : "GiB"}` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Annual writes</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.annualWritesTb, 1)} ${calcInputs.unitBase === "decimal" ? "TB" : "TiB"}` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Time to rated writes with growth</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? timeLabel(results.yearsWithGrowth, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Written during warranty</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.warrantyPct, 1)}% of TBW` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Warranty period</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.warrantyYears, 2)} years` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Endurance per {calcInputs.unitBase === "decimal" ? "TB" : "TiB"} of capacity</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.endurancePerGb, 0)} ${calcInputs.unitBase === "decimal" ? "TB" : "TiB"} written` : "—"}
                  </span>
                </div>
              </div>
              {results.valid && <p className={`text-[11px] mt-3 ${results.verdictColor}`}>{results.verdict}.</p>}
            </div>
          </div>
        </div>

        <PopularCalculators exclude="/calculator/ssd-tbw-calculator" />
      </div>
    </>
  );
}
