"use client";

import React, { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, RotateCcw } from "lucide-react";

interface KaizenInputs {
  hoursSavedPerWeek: number;
  laborRate: number;
  qualityCostBefore: number;
  eventCost: number;
  workingWeeks: number;
  overtimeHoursPerWeek: number;
  overtimePremium: number;
  qualityReductionPct: number;
  inventoryReduction: number;
  carryingRatePct: number;
  spaceReleased: number;
  spaceRate: number;
  recurringCosts: number;
  paybackTargetMonths: number;
  decimals: number;
}

export const DEFAULTS: KaizenInputs = {
  hoursSavedPerWeek: 12,
  laborRate: 38,
  qualityCostBefore: 60000,
  eventCost: 18000,
  workingWeeks: 48,
  overtimeHoursPerWeek: 0,
  overtimePremium: 1.5,
  qualityReductionPct: 40,
  inventoryReduction: 25000,
  carryingRatePct: 25,
  spaceReleased: 800,
  spaceRate: 9,
  recurringCosts: 0,
  paybackTargetMonths: 12,
  decimals: 0,
};

const fmt = (v: number, d = 0) =>
  Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";

const money = (v: number, d = 0) => `$${fmt(v, d)}`;

interface BreakdownRow {
  label: string;
  value: string;
  highlight?: boolean;
}

interface KaizenResult {
  valid: boolean;
  errorMsg: string;
  laborSavings: number;
  overtimeSavings: number;
  qualitySavings: number;
  inventorySavings: number;
  spaceSavings: number;
  grossSavings: number;
  netSavings: number;
  annualHoursSaved: number;
  paybackMonths: number | null;
  firstYearNet: number;
  roiPct: number | null;
  paybackVerdict: string;
  paybackColor: string;
  meetsTarget: boolean;
  breakdown: BreakdownRow[];
}

export function calculateKaizen(input: KaizenInputs): KaizenResult {
  const blank = (errorMsg: string): KaizenResult => ({
    valid: false,
    errorMsg,
    laborSavings: 0,
    overtimeSavings: 0,
    qualitySavings: 0,
    inventorySavings: 0,
    spaceSavings: 0,
    grossSavings: 0,
    netSavings: 0,
    annualHoursSaved: 0,
    paybackMonths: null,
    firstYearNet: 0,
    roiPct: null,
    paybackVerdict: "",
    paybackColor: "text-muted-foreground",
    meetsTarget: false,
    breakdown: [],
  });

  const nums = [
    input.hoursSavedPerWeek,
    input.laborRate,
    input.qualityCostBefore,
    input.eventCost,
    input.workingWeeks,
    input.overtimeHoursPerWeek,
    input.overtimePremium,
    input.qualityReductionPct,
    input.inventoryReduction,
    input.carryingRatePct,
    input.spaceReleased,
    input.spaceRate,
    input.recurringCosts,
    input.paybackTargetMonths,
    input.decimals,
  ];
  if (!nums.every((v) => Number.isFinite(v))) return blank("Enter a number in every field to total the savings.");
  if (input.hoursSavedPerWeek < 0 || input.overtimeHoursPerWeek < 0) return blank("Saved hours cannot be negative.");
  if (nums.some(v => Math.abs(v) > 1e9)) return blank("Enter figures of one billion or less.");
  if (input.overtimeHoursPerWeek > input.hoursSavedPerWeek) {
    return blank("Overtime saved is part of total hours saved and cannot exceed it.");
  }
  if (input.laborRate < 0) return blank("The labor rate cannot be negative.");
  if (input.workingWeeks < 1 || input.workingWeeks > 52) return blank("Working weeks should be between 1 and 52.");
  if (input.overtimePremium < 1) return blank("The overtime premium cannot be below 1.0.");
  if (input.qualityReductionPct < 0 || input.qualityReductionPct > 100) {
    return blank("The quality cost reduction should be between 0% and 100%.");
  }
  if (input.carryingRatePct < 0 || input.carryingRatePct > 100) {
    return blank("The inventory carrying rate should be between 0% and 100%.");
  }
  const nonNegative = [
    input.qualityCostBefore,
    input.eventCost,
    input.inventoryReduction,
    input.spaceReleased,
    input.spaceRate,
    input.recurringCosts,
    input.paybackTargetMonths,
  ];
  if (nonNegative.some((v) => v < 0)) return blank("Costs, values and the payback target cannot be negative.");

  if (!Number.isInteger(input.decimals) || input.decimals < 0 || input.decimals > 2) {
    return blank("Choose zero, one or two decimal places.");
  }
  const d = input.decimals;
  const laborSavings = input.hoursSavedPerWeek * input.workingWeeks * input.laborRate;
  const overtimeSavings =
    input.overtimeHoursPerWeek * input.workingWeeks * input.laborRate * (input.overtimePremium - 1);
  const qualitySavings = input.qualityCostBefore * (input.qualityReductionPct / 100);
  const inventorySavings = input.inventoryReduction * (input.carryingRatePct / 100);
  const spaceSavings = input.spaceReleased * input.spaceRate;

  const grossSavings = laborSavings + overtimeSavings + qualitySavings + inventorySavings + spaceSavings;
  const netSavings = grossSavings - input.recurringCosts;

  const annualHoursSaved = input.hoursSavedPerWeek * input.workingWeeks;
  const paybackMonths = netSavings > 0 ? (input.eventCost / netSavings) * 12 : null;
  const firstYearNet = netSavings - input.eventCost;
  const roiPct = input.eventCost > 0 ? (firstYearNet / input.eventCost) * 100 : null;
  if ((paybackMonths !== null && !Number.isFinite(paybackMonths)) ||
      (roiPct !== null && !Number.isFinite(roiPct))) {
    return blank("The payback or return is outside the numerical range.");
  }

  const meetsTarget = paybackMonths !== null && paybackMonths <= input.paybackTargetMonths;
  const paybackVerdict = paybackMonths === null
    ? "The event never pays back at these figures"
    : meetsTarget
      ? `Pays back inside the ${fmt(input.paybackTargetMonths, 0)}-month target`
      : `Pays back after the ${fmt(input.paybackTargetMonths, 0)}-month target`;
  const paybackColor = paybackMonths === null ? "text-red-600" : meetsTarget ? "text-emerald-600" : "text-orange-600";

  const breakdown: BreakdownRow[] = [
    {
      label: `Labour saved · ${fmt(annualHoursSaved, 0)} h/yr at ${money(input.laborRate, 2)}/h`,
      value: money(laborSavings, d),
    },
    {
      label: `Overtime premium avoided · ${fmt(input.overtimeHoursPerWeek, 1)} h/wk at ×${fmt(input.overtimePremium, 2)}`,
      value: money(overtimeSavings, d),
    },
    {
      label: `Scrap & rework reduction · ${fmt(input.qualityReductionPct, 0)}% of ${money(input.qualityCostBefore, 0)}`,
      value: money(qualitySavings, d),
    },
    {
      label: `Inventory carrying cost · ${fmt(input.carryingRatePct, 0)}% of ${money(input.inventoryReduction, 0)} released`,
      value: money(inventorySavings, d),
    },
    {
      label: `Floor space released · ${fmt(input.spaceReleased, 0)} ft² at ${money(input.spaceRate, 2)}/ft²`,
      value: money(spaceSavings, d),
    },
    { label: "Gross annual savings", value: money(grossSavings, d), highlight: true },
    { label: "Added recurring annual costs", value: `−${money(input.recurringCosts, d)}` },
    { label: "Net annual savings", value: money(netSavings, d), highlight: true },
    { label: "One-off kaizen event cost", value: money(input.eventCost, d) },
    {
      label: "Payback period",
      value: paybackMonths !== null ? `${fmt(paybackMonths, 1)} months` : "never",
    },
  ];

  return {
    valid: true,
    errorMsg: "",
    laborSavings,
    overtimeSavings,
    qualitySavings,
    inventorySavings,
    spaceSavings,
    grossSavings,
    netSavings,
    annualHoursSaved,
    paybackMonths,
    firstYearNet,
    roiPct,
    paybackVerdict,
    paybackColor,
    meetsTarget,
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
  prefix?: string;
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
  prefix,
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
      {prefix && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{prefix}</span>}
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

const SubSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">{title}</div>
    {children}
  </div>
);

export default function KaizenEventSavingsCalculator() {
  const [hoursSavedPerWeek, setHoursSavedPerWeek] = useState(String(DEFAULTS.hoursSavedPerWeek));
  const [laborRate, setLaborRate] = useState(String(DEFAULTS.laborRate));
  const [qualityCostBefore, setQualityCostBefore] = useState(String(DEFAULTS.qualityCostBefore));
  const [eventCost, setEventCost] = useState(String(DEFAULTS.eventCost));
  const [workingWeeks, setWorkingWeeks] = useState(String(DEFAULTS.workingWeeks));
  const [overtimeHoursPerWeek, setOvertimeHoursPerWeek] = useState(String(DEFAULTS.overtimeHoursPerWeek));
  const [overtimePremium, setOvertimePremium] = useState(String(DEFAULTS.overtimePremium));
  const [qualityReductionPct, setQualityReductionPct] = useState(String(DEFAULTS.qualityReductionPct));
  const [inventoryReduction, setInventoryReduction] = useState(String(DEFAULTS.inventoryReduction));
  const [carryingRatePct, setCarryingRatePct] = useState(String(DEFAULTS.carryingRatePct));
  const [spaceReleased, setSpaceReleased] = useState(String(DEFAULTS.spaceReleased));
  const [spaceRate, setSpaceRate] = useState(String(DEFAULTS.spaceRate));
  const [recurringCosts, setRecurringCosts] = useState(String(DEFAULTS.recurringCosts));
  const [paybackTargetMonths, setPaybackTargetMonths] = useState(String(DEFAULTS.paybackTargetMonths));
  const [decimals, setDecimals] = useState(String(DEFAULTS.decimals));
  const [showAdv, setShowAdv] = useState(false);

  const getInputs = (): KaizenInputs => ({
    hoursSavedPerWeek: readCalculatorNumber(hoursSavedPerWeek),
    laborRate: readCalculatorNumber(laborRate),
    qualityCostBefore: readCalculatorNumber(qualityCostBefore),
    eventCost: readCalculatorNumber(eventCost),
    workingWeeks: readCalculatorNumber(workingWeeks),
    overtimeHoursPerWeek: readCalculatorNumber(overtimeHoursPerWeek),
    overtimePremium: readCalculatorNumber(overtimePremium),
    qualityReductionPct: readCalculatorNumber(qualityReductionPct),
    inventoryReduction: readCalculatorNumber(inventoryReduction),
    carryingRatePct: readCalculatorNumber(carryingRatePct),
    spaceReleased: readCalculatorNumber(spaceReleased),
    spaceRate: readCalculatorNumber(spaceRate),
    recurringCosts: readCalculatorNumber(recurringCosts),
    paybackTargetMonths: readCalculatorNumber(paybackTargetMonths),
    decimals: readCalculatorNumber(decimals),
  });

  const [calcInputs, setCalcInputs] = useState<KaizenInputs>(() => DEFAULTS);
  const [results, setResults] = useState<KaizenResult>(() => calculateKaizen(DEFAULTS));

  const runCalculate = () => {
    const inputs = getInputs();
    setCalcInputs(inputs);
    setResults(calculateKaizen(inputs));
  };

  const reset = () => {
    setHoursSavedPerWeek(String(DEFAULTS.hoursSavedPerWeek));
    setLaborRate(String(DEFAULTS.laborRate));
    setQualityCostBefore(String(DEFAULTS.qualityCostBefore));
    setEventCost(String(DEFAULTS.eventCost));
    setWorkingWeeks(String(DEFAULTS.workingWeeks));
    setOvertimeHoursPerWeek(String(DEFAULTS.overtimeHoursPerWeek));
    setOvertimePremium(String(DEFAULTS.overtimePremium));
    setQualityReductionPct(String(DEFAULTS.qualityReductionPct));
    setInventoryReduction(String(DEFAULTS.inventoryReduction));
    setCarryingRatePct(String(DEFAULTS.carryingRatePct));
    setSpaceReleased(String(DEFAULTS.spaceReleased));
    setSpaceRate(String(DEFAULTS.spaceRate));
    setRecurringCosts(String(DEFAULTS.recurringCosts));
    setPaybackTargetMonths(String(DEFAULTS.paybackTargetMonths));
    setDecimals(String(DEFAULTS.decimals));
    setShowAdv(false);
    setCalcInputs(DEFAULTS);
    setResults(calculateKaizen(DEFAULTS));
  };

  const hoursNum = readCalculatorNumber(hoursSavedPerWeek);
  const rateNum = readCalculatorNumber(laborRate);
  const qualityNum = readCalculatorNumber(qualityCostBefore);
  const eventNum = readCalculatorNumber(eventCost);
  const errors = {
    hoursSavedPerWeek: !Number.isFinite(hoursNum) || hoursNum < 0 ? "Cannot be negative" : "",
    laborRate: !Number.isFinite(rateNum) || rateNum < 0 ? "Enter a non-negative rate" : "",
    qualityCostBefore: !Number.isFinite(qualityNum) || qualityNum < 0 ? "Cannot be negative" : "",
    eventCost: !Number.isFinite(eventNum) || eventNum < 0 ? "Enter a non-negative event cost" : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);


  return (
    <>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUTS */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">
            <SubSection title="Event & Labour">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="hours-saved"
                  label="Total weekly hours saved"
                  value={hoursSavedPerWeek}
                  onChange={setHoursSavedPerWeek}
                  onEnter={runCalculate}
                  min="0"
                  step="any"
                  suffix="h/wk"
                  error={errors.hoursSavedPerWeek}
                  tooltip="Labour hours the new standard work removes each week."
                />
                <CompactInput
                  id="labor-rate"
                  label="Burdened Labour Rate"
                  value={laborRate}
                  onChange={setLaborRate}
                  onEnter={runCalculate}
                  min="1"
                  step="any"
                  prefix="$"
                  suffix="/h"
                  error={errors.laborRate}
                  hint="Wage plus taxes, benefits and supervision overhead."
                  tooltip="Fully burdened hourly cost of the labour released."
                />
              </div>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                <CompactInput
                  id="quality-cost"
                  label="Annual Scrap & Rework Cost"
                  value={qualityCostBefore}
                  onChange={setQualityCostBefore}
                  onEnter={runCalculate}
                  min="0"
                  step="any"
                  prefix="$"
                  error={errors.qualityCostBefore}
                  tooltip="Current yearly cost of defects, scrap and rework in the area."
                />
                <CompactInput
                  id="event-cost"
                  label="Kaizen Event Cost"
                  value={eventCost}
                  onChange={setEventCost}
                  onEnter={runCalculate}
                  min="1"
                  step="any"
                  prefix="$"
                  error={errors.eventCost}
                  hint="Facilitation, training, materials and lost production."
                  tooltip="One-off cost of running the event."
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
                  <SubSection title="Productivity & Quality">
                    <div className="grid grid-cols-3 gap-3">
                      <CompactInput
                        id="working-weeks"
                        label="Working Weeks"
                        value={workingWeeks}
                        onChange={setWorkingWeeks}
                        onEnter={runCalculate}
                        min="1"
                        max="52"
                        step="1"
                        tooltip="Production weeks per year used to annualise the hour savings."
                      />
                      <CompactInput
                        id="overtime-hours"
                        label="Overtime Saved"
                        value={overtimeHoursPerWeek}
                        onChange={setOvertimeHoursPerWeek}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        suffix="h/wk"
                        tooltip="Overtime hours included in the total hours saved."
                      />
                      <CompactInput
                        id="overtime-premium"
                        label="Overtime Premium"
                        value={overtimePremium}
                        onChange={setOvertimePremium}
                        onEnter={runCalculate}
                        min="1"
                        step="0.05"
                        suffix="×"
                        tooltip="Premium multiplier paid for overtime; 1.5 is typical."
                      />
                    </div>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                      <CompactInput
                        id="quality-reduction"
                        label="Quality Cost Reduction"
                        value={qualityReductionPct}
                        onChange={setQualityReductionPct}
                        onEnter={runCalculate}
                        min="0"
                        max="100"
                        step="any"
                        suffix="%"
                        tooltip="Share of the scrap and rework cost the new standard removes."
                      />
                      <CompactInput
                        id="recurring-costs"
                        label="Added Recurring Costs"
                        value={recurringCosts}
                        onChange={setRecurringCosts}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        tooltip="New annual costs the countermeasure introduces, such as consumables."
                      />
                    </div>
                  </SubSection>
                  <SubSection title="Inventory, Space & Target">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="inventory-reduction"
                        label="Inventory Released"
                        value={inventoryReduction}
                        onChange={setInventoryReduction}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        tooltip="Value of inventory taken out of the process."
                      />
                      <CompactInput
                        id="carrying-rate"
                        label="Carrying Cost Rate"
                        value={carryingRatePct}
                        onChange={setCarryingRatePct}
                        onEnter={runCalculate}
                        min="0"
                        max="100"
                        step="any"
                        suffix="%/yr"
                        tooltip="Annual cost of holding inventory; 20–30% is a common planning figure."
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-3">
                      <CompactInput
                        id="space-released"
                        label="Space Released"
                        value={spaceReleased}
                        onChange={setSpaceReleased}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        suffix="ft²"
                        tooltip="Floor area freed by the change."
                      />
                      <CompactInput
                        id="space-rate"
                        label="Space Cost"
                        value={spaceRate}
                        onChange={setSpaceRate}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        suffix="/ft²"
                        tooltip="Annual cost per square foot of floor space."
                      />
                      <CompactInput
                        id="payback-target"
                        label="Payback Target"
                        value={paybackTargetMonths}
                        onChange={setPaybackTargetMonths}
                        onEnter={runCalculate}
                        min="0"
                        step="1"
                        suffix="months"
                        tooltip="The payback the event is expected to beat."
                      />
                    </div>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                      <CompactInput
                        id="kaizen-decimals"
                        label="Decimals"
                        value={decimals}
                        onChange={setDecimals}
                        onEnter={runCalculate}
                        min="0"
                        max="2"
                        step="1"
                        tooltip="Decimal places used for money figures."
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
          <div className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
            {!results.valid && (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Check your inputs</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            )}

            {/* 1. PRIMARY RESULT CARD */}
            <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative overflow-hidden">
              <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Net Annual Savings</div>
              <div className="break-words text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                {results.valid ? money(results.netSavings, calcInputs.decimals) : "—"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {results.valid
                  ? `${money(calcInputs.eventCost, calcInputs.decimals)} event cost recovered in ${results.paybackMonths !== null ? `${fmt(results.paybackMonths, 1)} months` : "no finite period"}`
                  : "Fix the highlighted inputs to see the savings"}
              </div>
            </div>

            {results.valid && <CopyCalculatorResult text={`Net annual savings: ${money(results.netSavings, calcInputs.decimals)}; first-year net: ${money(results.firstYearNet, calcInputs.decimals)}; payback: ${results.paybackMonths === null ? "none" : `${fmt(results.paybackMonths, 1)} months`}`} />}

            {/* Key results */}
            <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Payback</span>
                <span className={`font-extrabold ${results.paybackColor}`}>
                  {results.valid
                    ? results.paybackMonths !== null
                      ? `${fmt(results.paybackMonths, 1)} mo`
                      : "never"
                    : "—"}
                </span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">First-Year Net</span>
                <span className={`font-extrabold ${results.firstYearNet >= 0 ? "text-foreground" : "text-red-600"}`}>
                  {results.valid ? money(results.firstYearNet, calcInputs.decimals) : "—"}
                </span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">First-year ROI</span>
                <span className="font-extrabold text-foreground">{results.valid && results.roiPct !== null ? `${fmt(results.roiPct, 0)}%` : "Unavailable"}</span>
              </div>
            </div>

            {/* 3. BREAKDOWN TABLE */}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Savings Line</th>
                    <th className="p-2.5 pr-3 text-right w-[150px]">Annual</th>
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
                        Enter the event details to see the savings build-up.
                      </td>
                    </tr>
                  )}
                  {results.valid && (
                    <tr className="font-bold bg-secondary/30 border-t-2 border-border">
                      <td className="p-2.5 pl-3 text-foreground">Net annual savings</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">{money(results.netSavings, calcInputs.decimals)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. SUMMARY STATISTICS */}
            <div className="bg-muted/30 rounded-lg p-5">
              <div className="text-xs uppercase tracking-wide text-muted-foreground mb-3 font-bold">Summary Statistics</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Annual hours released</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.annualHoursSaved, 0)} h` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Labour savings</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.laborSavings, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Overtime savings</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.overtimeSavings, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Quality savings</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.qualitySavings, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Inventory carrying</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.inventorySavings, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Space savings</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.spaceSavings, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Gross annual savings</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.grossSavings, calcInputs.decimals) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Recurring costs added</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(calcInputs.recurringCosts, calcInputs.decimals) : "—"}
                  </span>
                </div>
              </div>
              {results.valid && <p className={`text-[11px] mt-3 ${results.paybackColor}`}>{results.paybackVerdict}.</p>}
            </div>
          </div>
        </div>

        <PopularCalculators exclude="/calculator/kaizen-event-savings-calculator" />
      </div>
    </>
  );
}
