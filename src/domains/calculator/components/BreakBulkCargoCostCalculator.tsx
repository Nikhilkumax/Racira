"use client";

import React, { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, RotateCcw } from "lucide-react";

interface BreakBulkInputs {
  weightT: number;
  volumeCbm: number;
  stevedorePerT: number;
  storageDays: number;
  handlingPerCbm: number;
  portDues: number;
  lashingPerT: number;
  storagePerTDay: number;
  haulagePerKm: number;
  distanceKm: number;
  trucks: number;
  documentationFee: number;
  cargoValue: number;
  insurancePct: number;
  containerAlternative: number | null;
  decimals: number;
}

export const DEFAULTS: BreakBulkInputs = {
  weightT: 250,
  volumeCbm: 400,
  stevedorePerT: 18,
  storageDays: 5,
  handlingPerCbm: 3.5,
  portDues: 1200,
  lashingPerT: 4,
  storagePerTDay: 0.9,
  haulagePerKm: 2.4,
  distanceKm: 60,
  trucks: 2,
  documentationFee: 450,
  cargoValue: 250000,
  insurancePct: 0.3,
  containerAlternative: 9000,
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

interface CostResult {
  valid: boolean;
  errorMsg: string;
  stevedoring: number;
  handling: number;
  lashing: number;
  storage: number;
  inland: number;
  insurance: number;
  portDues: number;
  documentation: number;
  total: number;
  perTonne: number;
  perCbm: number;
  freightTonnes: number;
  perFreightTonne: number;
  density: number;
  vsContainer: number | null;
  verdict: string;
  verdictColor: string;
  breakdown: BreakdownRow[];
}

export function calculateBreakBulk(input: BreakBulkInputs): CostResult {
  const blank = (errorMsg: string): CostResult => ({
    valid: false,
    errorMsg,
    stevedoring: 0,
    handling: 0,
    lashing: 0,
    storage: 0,
    inland: 0,
    insurance: 0,
    portDues: 0,
    documentation: 0,
    total: 0,
    perTonne: 0,
    perCbm: 0,
    freightTonnes: 0,
    perFreightTonne: 0,
    density: 0,
    vsContainer: null,
    verdict: "",
    verdictColor: "text-muted-foreground",
    breakdown: [],
  });

  const nums = [
    input.weightT,
    input.volumeCbm,
    input.stevedorePerT,
    input.storageDays,
    input.handlingPerCbm,
    input.portDues,
    input.lashingPerT,
    input.storagePerTDay,
    input.haulagePerKm,
    input.distanceKm,
    input.trucks,
    input.documentationFee,
    input.cargoValue,
    input.insurancePct,
    input.containerAlternative ?? 0,
    input.decimals,
  ];
  if (!nums.every((v) => Number.isFinite(v))) return blank("Enter a number in every field to total the cargo cost.");
  if (nums.some(value => value > 1e9)) return blank("Keep inputs at or below one billion.");
  if (input.weightT < 0.000001) return blank("Cargo weight must be greater than zero.");
  if (input.volumeCbm < 0.000001) return blank("Cargo volume must be greater than zero.");
  if (!Number.isInteger(input.storageDays) || input.storageDays < 0) return blank("Use a whole number of billed storage days, zero or more.");
  if (!Number.isInteger(input.trucks) || input.trucks < 0) return blank("Use a whole number of trucks, zero or more.");
  if (input.distanceKm < 0) return blank("Distance cannot be negative.");
  if (input.cargoValue < 0) return blank("Cargo value cannot be negative.");
  if (input.insurancePct < 0 || input.insurancePct > 100) return blank("Insurance rate should be between 0% and 100%.");
  const negatives = [
    input.stevedorePerT,
    input.handlingPerCbm,
    input.portDues,
    input.lashingPerT,
    input.storagePerTDay,
    input.haulagePerKm,
    input.documentationFee,
    input.containerAlternative ?? 0,
  ];
  if (negatives.some((v) => v < 0)) return blank("Rates and charges cannot be negative.");

  if (!Number.isInteger(input.decimals) || input.decimals < 0 || input.decimals > 2) return blank("Choose zero, one or two decimal places.");
  const d = input.decimals;
  const stevedoring = input.weightT * input.stevedorePerT;
  const handling = input.volumeCbm * input.handlingPerCbm;
  const lashing = input.weightT * input.lashingPerT;
  const storage = input.weightT * input.storagePerTDay * input.storageDays;
  const inland = input.haulagePerKm * input.distanceKm * input.trucks;
  const insurance = input.cargoValue * (input.insurancePct / 100);
  const portDues = input.portDues;
  const documentation = input.documentationFee;

  const total = stevedoring + handling + lashing + storage + inland + insurance + portDues + documentation;
  if (total > 1e12) return blank("The modeled charges exceed $1 trillion. Review the rates and unit quantities.");
  const perTonne = total / input.weightT;
  const perCbm = total / input.volumeCbm;
  const density = input.weightT / input.volumeCbm;
  // Revenue-tonne convention: a break-bulk freight tonne is the greater of one
  // tonne of weight or one cubic metre of volume (the W/M rule).
  const freightTonnes = Math.max(input.weightT, input.volumeCbm);
  const perFreightTonne = total / freightTonnes;

  const vsContainer = input.containerAlternative === null ? null
    : (Math.round(total * 100) - Math.round(input.containerAlternative * 100)) / 100;
  const verdict =
    vsContainer === null ? "Enter a comparable quote for a cost difference."
    : vsContainer === 0 ? "Both estimates have the same cost to the nearest cent" : vsContainer < 0
      ? `Break-bulk is ${money(Math.abs(vsContainer), 2)} cheaper than the container option`
      : `Break-bulk costs ${money(vsContainer, 2)} more than the container option`;
  const verdictColor = vsContainer === null || vsContainer === 0 ? "text-foreground"
    : vsContainer < 0 ? "text-emerald-600" : "text-orange-600";

  const breakdown: BreakdownRow[] = [
    { label: `Stevedoring · ${fmt(input.weightT, 0)} t at ${money(input.stevedorePerT, 2)}/t`, value: money(stevedoring, d) },
    { label: `Cargo handling · ${fmt(input.volumeCbm, 0)} m³ at ${money(input.handlingPerCbm, 2)}/m³`, value: money(handling, d) },
    { label: `Lashing, dunnage & securing · ${money(input.lashingPerT, 2)}/t`, value: money(lashing, d) },
    { label: `Storage · ${fmt(input.storageDays, 0)} day(s) at ${money(input.storagePerTDay, 2)}/t/day`, value: money(storage, d) },
    { label: `Inland haulage · ${fmt(input.trucks, 0)} truck(s) × ${fmt(input.distanceKm, 0)} km`, value: money(inland, d) },
    { label: `Marine cargo insurance · ${fmt(input.insurancePct, 2)}% of ${money(input.cargoValue, 0)}`, value: money(insurance, d) },
    { label: "Port dues, wharfage & terminal charges", value: money(portDues, d) },
    { label: "Documentation, agency & customs fees", value: money(documentation, d) },
    { label: "Cost per tonne of cargo", value: money(perTonne, 2), highlight: true },
    { label: "Cost per cubic metre", value: money(perCbm, 2), highlight: true },
    { label: `Cost per freight tonne (W/M basis ${fmt(freightTonnes, 0)})`, value: money(perFreightTonne, 2) },
  ];

  return {
    valid: true,
    errorMsg: "",
    stevedoring,
    handling,
    lashing,
    storage,
    inland,
    insurance,
    portDues,
    documentation,
    total,
    perTonne,
    perCbm,
    freightTonnes,
    perFreightTonne,
    density,
    vsContainer,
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

export default function BreakBulkCargoCostCalculator() {
  const [weightT, setWeightT] = useState(String(DEFAULTS.weightT));
  const [volumeCbm, setVolumeCbm] = useState(String(DEFAULTS.volumeCbm));
  const [stevedorePerT, setStevedorePerT] = useState(String(DEFAULTS.stevedorePerT));
  const [storageDays, setStorageDays] = useState(String(DEFAULTS.storageDays));
  const [handlingPerCbm, setHandlingPerCbm] = useState(String(DEFAULTS.handlingPerCbm));
  const [portDues, setPortDues] = useState(String(DEFAULTS.portDues));
  const [lashingPerT, setLashingPerT] = useState(String(DEFAULTS.lashingPerT));
  const [storagePerTDay, setStoragePerTDay] = useState(String(DEFAULTS.storagePerTDay));
  const [haulagePerKm, setHaulagePerKm] = useState(String(DEFAULTS.haulagePerKm));
  const [distanceKm, setDistanceKm] = useState(String(DEFAULTS.distanceKm));
  const [trucks, setTrucks] = useState(String(DEFAULTS.trucks));
  const [documentationFee, setDocumentationFee] = useState(String(DEFAULTS.documentationFee));
  const [cargoValue, setCargoValue] = useState(String(DEFAULTS.cargoValue));
  const [insurancePct, setInsurancePct] = useState(String(DEFAULTS.insurancePct));
  const [containerAlternative, setContainerAlternative] = useState(String(DEFAULTS.containerAlternative));
  const [decimals, setDecimals] = useState(String(DEFAULTS.decimals));
  const [showAdv, setShowAdv] = useState(false);

  const getInputs = (): BreakBulkInputs => ({
    weightT: readCalculatorNumber(weightT),
    volumeCbm: readCalculatorNumber(volumeCbm),
    stevedorePerT: readCalculatorNumber(stevedorePerT),
    storageDays: readCalculatorNumber(storageDays),
    handlingPerCbm: readCalculatorNumber(handlingPerCbm),
    portDues: readCalculatorNumber(portDues),
    lashingPerT: readCalculatorNumber(lashingPerT),
    storagePerTDay: readCalculatorNumber(storagePerTDay),
    haulagePerKm: readCalculatorNumber(haulagePerKm),
    distanceKm: readCalculatorNumber(distanceKm),
    trucks: readCalculatorNumber(trucks),
    documentationFee: readCalculatorNumber(documentationFee),
    cargoValue: readCalculatorNumber(cargoValue),
    insurancePct: readCalculatorNumber(insurancePct),
    containerAlternative: containerAlternative.trim() === "" ? null : readCalculatorNumber(containerAlternative),
    decimals: readCalculatorNumber(decimals),
  });

  const [calcInputs, setCalcInputs] = useState<BreakBulkInputs>(() => DEFAULTS);
  const [results, setResults] = useState<CostResult>(() => calculateBreakBulk(DEFAULTS));

  const runCalculate = () => {
    const inputs = getInputs();
    setCalcInputs(inputs);
    setResults(calculateBreakBulk(inputs));
  };

  const reset = () => {
    setWeightT(String(DEFAULTS.weightT));
    setVolumeCbm(String(DEFAULTS.volumeCbm));
    setStevedorePerT(String(DEFAULTS.stevedorePerT));
    setStorageDays(String(DEFAULTS.storageDays));
    setHandlingPerCbm(String(DEFAULTS.handlingPerCbm));
    setPortDues(String(DEFAULTS.portDues));
    setLashingPerT(String(DEFAULTS.lashingPerT));
    setStoragePerTDay(String(DEFAULTS.storagePerTDay));
    setHaulagePerKm(String(DEFAULTS.haulagePerKm));
    setDistanceKm(String(DEFAULTS.distanceKm));
    setTrucks(String(DEFAULTS.trucks));
    setDocumentationFee(String(DEFAULTS.documentationFee));
    setCargoValue(String(DEFAULTS.cargoValue));
    setInsurancePct(String(DEFAULTS.insurancePct));
    setContainerAlternative(String(DEFAULTS.containerAlternative));
    setDecimals(String(DEFAULTS.decimals));
    setShowAdv(false);
    setCalcInputs(DEFAULTS);
    setResults(calculateBreakBulk(DEFAULTS));
  };

  const weightNum = readCalculatorNumber(weightT);
  const volumeNum = readCalculatorNumber(volumeCbm);
  const stevNum = readCalculatorNumber(stevedorePerT);
  const daysNum = readCalculatorNumber(storageDays);

  const errors = {
    weightT: !Number.isFinite(weightNum) || weightNum <= 0 ? "Must be greater than zero" : "",
    volumeCbm: !Number.isFinite(volumeNum) || volumeNum <= 0 ? "Must be greater than zero" : "",
    stevedorePerT: !Number.isFinite(stevNum) || stevNum < 0 ? "Cannot be negative" : "",
    storageDays: !Number.isFinite(daysNum) || daysNum < 0 ? "Cannot be negative" : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);


  return (
    <>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUTS */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">
            <SubSection title="Cargo & Terminal">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="cargo-weight"
                  label="Cargo Weight"
                  value={weightT}
                  onChange={setWeightT}
                  onEnter={runCalculate}
                  min="0.1"
                  step="any"
                  suffix="t"
                  error={errors.weightT}
                  tooltip="Total cargo weight in metric tonnes."
                />
                <CompactInput
                  id="cargo-volume"
                  label="Cargo Volume"
                  value={volumeCbm}
                  onChange={setVolumeCbm}
                  onEnter={runCalculate}
                  min="0.1"
                  step="any"
                  suffix="m³"
                  error={errors.volumeCbm}
                  tooltip="Total measurement of the cargo in cubic metres."
                />
              </div>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                <CompactInput
                  id="stevedore-rate"
                  label="Stevedoring Rate"
                  value={stevedorePerT}
                  onChange={setStevedorePerT}
                  onEnter={runCalculate}
                  min="0"
                  step="any"
                  prefix="$"
                  suffix="/t"
                  error={errors.stevedorePerT}
                  hint="Typical break-bulk loading and discharge runs $15–25 per tonne."
                  tooltip="Cost to load and discharge one tonne of cargo."
                />
                <CompactInput
                  id="storage-days"
                  label="Storage Days"
                  value={storageDays}
                  onChange={setStorageDays}
                  onEnter={runCalculate}
                  min="0"
                  step="1"
                  suffix="days"
                  error={errors.storageDays}
                  tooltip="Days the cargo waits in the terminal or shed after discharge."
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
                  <SubSection title="Port Charges & Securing">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="handling-rate"
                        label="Handling Rate"
                        value={handlingPerCbm}
                        onChange={setHandlingPerCbm}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        suffix="/m³"
                        tooltip="Shore handling charged on measurement."
                      />
                      <CompactInput
                        id="port-dues"
                        label="Port Dues & Wharfage"
                        value={portDues}
                        onChange={setPortDues}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        tooltip="Terminal, wharfage and port dues for the shipment."
                      />
                      <CompactInput
                        id="lashing-rate"
                        label="Lashing & Dunnage"
                        value={lashingPerT}
                        onChange={setLashingPerT}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        suffix="/t"
                        tooltip="Securing materials and labour charged per tonne."
                      />
                      <CompactInput
                        id="storage-rate"
                        label="Storage Rate"
                        value={storagePerTDay}
                        onChange={setStoragePerTDay}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        suffix="/t/day"
                        tooltip="Shed or yard storage per tonne per day."
                      />
                    </div>
                  </SubSection>
                  <SubSection title="Inland & Documentation">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <CompactInput
                        id="haulage-rate"
                        label="Haulage Rate"
                        value={haulagePerKm}
                        onChange={setHaulagePerKm}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        suffix="/km"
                        tooltip="Trucking rate per kilometre per truck."
                      />
                      <CompactInput
                        id="distance"
                        label="Distance"
                        value={distanceKm}
                        onChange={setDistanceKm}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        suffix="km"
                        tooltip="One-way road distance to the final destination."
                      />
                      <CompactInput
                        id="trucks"
                        label="Trucks"
                        value={trucks}
                        onChange={setTrucks}
                        onEnter={runCalculate}
                        min="0"
                        step="1"
                        tooltip="Number of truck loads required."
                      />
                    </div>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                      <CompactInput
                        id="documentation"
                        label="Documentation & Agency"
                        value={documentationFee}
                        onChange={setDocumentationFee}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        tooltip="Customs brokerage, agency and paperwork."
                      />
                      <CompactInput
                        id="cargo-value"
                        label="Cargo Value"
                        value={cargoValue}
                        onChange={setCargoValue}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        tooltip="Declared value used to price marine cargo insurance."
                      />
                    </div>
                  </SubSection>
                  <SubSection title="Insurance, Comparison & Display">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <CompactInput
                        id="insurance-pct"
                        label="Insurance Rate"
                        value={insurancePct}
                        onChange={setInsurancePct}
                        onEnter={runCalculate}
                        min="0"
                        max="100"
                        step="any"
                        suffix="%"
                        tooltip="Cargo insurance as a percentage of declared value."
                      />
                      <CompactInput
                        id="container-alt"
                        label="Container Option"
                        value={containerAlternative}
                        onChange={setContainerAlternative}
                        onEnter={runCalculate}
                        min="0"
                        step="any"
                        prefix="$"
                        tooltip="All-in cost of shipping the same cargo in containers."
                      />
                      <CompactInput
                        id="decimals"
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
          <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
            {!results.valid && (
              <div className="bg-destructive/10 border-l-4 border-destructive rounded-lg p-5">
                <div className="text-sm font-bold text-destructive mb-1 uppercase tracking-wider">Check your inputs</div>
                <div className="text-base font-medium text-foreground">{results.errorMsg}</div>
              </div>
            )}

            {/* 1. PRIMARY RESULT CARD */}
            <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative overflow-hidden">
              <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Total Cargo Cost</div>
              <div className="text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                {results.valid ? money(results.total, calcInputs.decimals) : "—"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {results.valid
                  ? `${money(results.perTonne, 2)} per tonne across ${fmt(calcInputs.weightT, 0)} t and ${fmt(calcInputs.volumeCbm, 0)} m³`
                  : "Fix the highlighted inputs to see the total"}
              </div>
            </div>

            {/* 2. 3-STAT BAR */}
            <div className="flex items-center justify-between px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Per Tonne</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.perTonne, 2) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Per m³</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.perCbm, 2) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Vs Container</span>
                <span className={`font-extrabold ${results.verdictColor}`}>
                  {results.vsContainer === null ? "Unavailable" : money(results.vsContainer, 2)}
                </span>
              </div>
            </div>

            {/* 3. BREAKDOWN TABLE */}
            {results.valid && <CopyCalculatorResult text={`Break-bulk estimate: ${money(results.total, 2)}${results.vsContainer === null ? "" : `; difference from container quote: ${money(results.vsContainer, 2)}`}`} />}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Cost Line</th>
                    <th className="p-2.5 pr-3 text-right w-[150px]">Amount</th>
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
                        Enter the shipment details to see the cost build-up.
                      </td>
                    </tr>
                  )}
                  {results.valid && (
                    <tr className="font-bold bg-secondary/30 border-t-2 border-border">
                      <td className="p-2.5 pl-3 text-foreground">Total landed cost</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">{money(results.total, calcInputs.decimals)}</td>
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
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Cargo weight</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.weightT, 1)} t` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Cargo volume</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.volumeCbm, 1)} m³` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Cargo density</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.density, 3)} t/m³` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Freight tonne basis</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.freightTonnes, 0)} W/M` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Stevedoring share</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt((results.stevedoring / results.total) * 100, 1)}%` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Storage charges</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.storage, 0) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Insurance premium</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.insurance, 0) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Per freight tonne</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.perFreightTonne, 2) : "—"}
                  </span>
                </div>
              </div>
              {results.valid && <p className={`text-[11px] mt-3 ${results.verdictColor}`}>{results.verdict}.</p>}
            </div>
          </div>
        </div>

        <PopularCalculators exclude="/calculator/break-bulk-cargo-cost-calculator" />
      </div>
    </>
  );
}
