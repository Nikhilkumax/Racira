"use client";

import React, { useState } from "react";
import { amortize, pmt, totalInterest as interestPaid } from "@/lib/auto/autoFinance";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, RotateCcw } from "lucide-react";

interface PointsInputs {
  loanAmount: number;
  rate: number;
  points: number;
  termYears: number;
  yearsStay: number;
  altRate: number;
  extraMonthly: number;
  decimals: number;
}

export const DEFAULTS: PointsInputs = {
  loanAmount: 350000,
  rate: 6.125,
  points: 1,
  termYears: 30,
  yearsStay: 7,
  altRate: 6.5,
  extraMonthly: 0,
  decimals: 2,
};

const fmt = (v: number, d = 0) =>
  Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
const money = (v: number) => (Number.isFinite(v) ? "$" + fmt(v, 2) : "—");

const TERM_OPTIONS = [
  { value: "15", label: "15-year fixed" },
  { value: "20", label: "20-year fixed" },
  { value: "30", label: "30-year fixed" },
];

const DECIMAL_OPTIONS = [
  { value: "0", label: "Whole dollars" },
  { value: "2", label: "2 decimals" },
];

interface PointsResult {
  valid: boolean;
  errorMsg: string;
  pointsCost: number;
  payment: number;
  paymentAlt: number;
  monthlySaving: number;
  breakEvenMonths: number | null;
  monthsAtStay: number;
  savedAtStay: number;
  netAtStay: number;
  totalInterest: number;
  totalInterestAlt: number;
  interestSaved: number;
  verdict: string;
  verdictColor: string;
  breakdown: { label: string; value: string; highlight?: boolean }[];
}

export function calculatePoints(i: PointsInputs): PointsResult {
  const blank = (errorMsg: string): PointsResult => ({
    valid: false,
    errorMsg,
    pointsCost: 0,
    payment: 0,
    paymentAlt: 0,
    monthlySaving: 0,
    breakEvenMonths: null,
    monthsAtStay: 0,
    savedAtStay: 0,
    netAtStay: 0,
    totalInterest: 0,
    totalInterestAlt: 0,
    interestSaved: 0,
    verdict: "",
    verdictColor: "text-muted-foreground",
    breakdown: [],
  });

  const nums = [i.loanAmount, i.rate, i.points, i.termYears, i.yearsStay, i.altRate, i.extraMonthly, i.decimals];
  if (!nums.every((v) => Number.isFinite(v))) return blank("Enter a number in every field.");
  if (i.loanAmount < 50000 || i.loanAmount > 5000000) return blank("Loan amount should be between $50,000 and $5,000,000.");
  if (i.rate < 0 || i.rate > 20) return blank("The with-points rate should be between 0% and 20%.");
  if (i.points < 0 || i.points > 5) return blank("Points should be between 0 and 5.");
  if (i.altRate < 0 || i.altRate > 20) return blank("The no-points rate should be between 0% and 20%.");
  if (!Number.isInteger(i.termYears) || i.termYears < 5 || i.termYears > 40) return blank("Term should be between 5 and 40 years.");
  if (i.yearsStay < 0 || i.yearsStay > i.termYears) return blank("Years in the home should be between zero and the term.");
  if (i.extraMonthly < 0 || i.extraMonthly > 5e6) return blank("Extra monthly payment cannot be negative.");

  if (!DECIMAL_OPTIONS.some(option => Number(option.value) === i.decimals)) return blank("Choose a display precision.");
  const months = Math.round(i.termYears * 12);
  const monthsAtStay = Math.round(i.yearsStay * 12);
  const pointsCost = i.loanAmount * (i.points / 100);

  const payment = pmt(i.loanAmount, i.rate, i.termYears);
  const paymentAlt = pmt(i.loanAmount, i.altRate, i.termYears);
  const monthlySaving = paymentAlt - payment;
  const options = { extraMonthly: i.extraMonthly };
  const withPoints = amortize(i.loanAmount, i.rate, i.termYears, options);
  const withoutPoints = amortize(i.loanAmount, i.altRate, i.termYears, options);
  const ratio = monthlySaving > 0 ? pointsCost / monthlySaving : Infinity;
  const breakEvenMonths = ratio <= months ? Math.ceil(ratio) : null;

  const savedAtStay = interestPaid(withoutPoints.slice(0, monthsAtStay)) - interestPaid(withPoints.slice(0, monthsAtStay));
  const netAtStay = savedAtStay - pointsCost;
  const totalInterest = interestPaid(withPoints);
  const totalInterestAlt = interestPaid(withoutPoints);
  const interestSaved = totalInterestAlt - totalInterest;

  const verdict = `Interest difference through your sale or refinance month, after points: ${money(netAtStay)}`;
  const verdictColor = netAtStay < 0 ? "text-orange-600" : "text-emerald-600";

  const breakdown = [
    { label: "Loan amount", value: money(i.loanAmount) },
    { label: `${fmt(i.points, i.points === Math.round(i.points) ? 0 : 2)} point${i.points === 1 ? "" : "s"} — upfront cost`, value: money(pointsCost), highlight: true },
    { label: `Payment at ${fmt(i.rate, 3)}% with points`, value: money(payment) },
    { label: `Payment at ${fmt(i.altRate, 3)}% with no points`, value: money(paymentAlt) },
    { label: "Monthly saving from points", value: money(monthlySaving), highlight: true },
    { label: "Scheduled cash-flow break-even before extra payments", value: breakEvenMonths === null ? "No break-even within term" : `${fmt(breakEvenMonths, 0)} months` },
    { label: `Interest difference through month ${monthsAtStay}`, value: money(savedAtStay) },
    { label: "Net position at your horizon", value: money(netAtStay), highlight: true },
    { label: `Interest over the modeled ${fmt(i.termYears, 0)}-year term with points`, value: money(totalInterest) },
    { label: "Modeled interest without points", value: money(totalInterestAlt) },
    { label: "Interest saved over the full term", value: money(interestSaved) },
  ];

  return {
    valid: true,
    errorMsg: "",
    pointsCost,
    payment,
    paymentAlt,
    monthlySaving,
    breakEvenMonths,
    monthsAtStay,
    savedAtStay,
    netAtStay,
    totalInterest,
    totalInterestAlt,
    interestSaved,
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

export default function MortgagePointsCalculator() {
  const [loanAmount, setLoanAmount] = useState(String(DEFAULTS.loanAmount));
  const [rate, setRate] = useState(String(DEFAULTS.rate));
  const [points, setPoints] = useState(String(DEFAULTS.points));
  const [termYears, setTermYears] = useState(String(DEFAULTS.termYears));
  const [yearsStay, setYearsStay] = useState(String(DEFAULTS.yearsStay));
  const [altRate, setAltRate] = useState(String(DEFAULTS.altRate));
  const [extraMonthly, setExtraMonthly] = useState(String(DEFAULTS.extraMonthly));
  const [decimals, setDecimals] = useState(String(DEFAULTS.decimals));
  const [showAdv, setShowAdv] = useState(false);

  const getInputs = (): PointsInputs => ({
    loanAmount: readCalculatorNumber(loanAmount),
    rate: readCalculatorNumber(rate),
    points: readCalculatorNumber(points),
    termYears: readCalculatorNumber(termYears),
    yearsStay: readCalculatorNumber(yearsStay),
    altRate: readCalculatorNumber(altRate),
    extraMonthly: readCalculatorNumber(extraMonthly),
    decimals: readCalculatorNumber(decimals),
  });

  const [calcInputs, setCalcInputs] = useState<PointsInputs>(() => DEFAULTS);
  const [results, setResults] = useState<PointsResult>(() => calculatePoints(DEFAULTS));

  const runCalculate = () => {
    const inputs = getInputs();
    setCalcInputs(inputs);
    setResults(calculatePoints(inputs));
  };

  const reset = () => {
    setLoanAmount(String(DEFAULTS.loanAmount));
    setRate(String(DEFAULTS.rate));
    setPoints(String(DEFAULTS.points));
    setTermYears(String(DEFAULTS.termYears));
    setYearsStay(String(DEFAULTS.yearsStay));
    setAltRate(String(DEFAULTS.altRate));
    setExtraMonthly(String(DEFAULTS.extraMonthly));
    setDecimals(String(DEFAULTS.decimals));
    setShowAdv(false);
    setCalcInputs(DEFAULTS);
    setResults(calculatePoints(DEFAULTS));
  };

  const loanNum = readCalculatorNumber(loanAmount);
  const rateNum = readCalculatorNumber(rate);
  const altNum = readCalculatorNumber(altRate);

  const errors = {
    loanAmount: !Number.isFinite(loanNum) || loanNum < 50000 ? "Enter $50,000 or more" : "",
    rate: !Number.isFinite(rateNum) || rateNum < 0 || rateNum > 20 ? "Enter 0–20%" : "",
    altRate: !Number.isFinite(altNum) || altNum < 0 || altNum > 20 ? "Enter 0–20%" : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const d = Math.max(0, Math.min(2, calcInputs.decimals || 0));


  return (
    <>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUTS */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">
            <SubSection title="Loan & Points">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="loan"
                  label="Loan Amount"
                  value={loanAmount}
                  onChange={setLoanAmount}
                  onEnter={runCalculate}
                  min="50000"
                  max="5000000"
                  step="5000"
                  suffix="$"
                  error={errors.loanAmount}
                  hint="Principal before points."
                  tooltip="Mortgage principal the points will be charged against."
                />
                <CompactInput
                  id="points"
                  label="Points Bought"
                  value={points}
                  onChange={setPoints}
                  onEnter={runCalculate}
                  min="0"
                  max="5"
                  step="0.25"
                  suffix="pts"
                  hint="1 point = 1% of the loan."
                  tooltip="Discount points as a percentage of the loan amount."
                />
              </div>
            </SubSection>

            <SubSection title="Rates & Term">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="rate"
                  label="Rate With Points"
                  value={rate}
                  onChange={setRate}
                  onEnter={runCalculate}
                  min="0.1"
                  max="20"
                  step="0.001"
                  suffix="%"
                  error={errors.rate}
                  tooltip="Rate the lender offers after buying the points."
                />
                <CompactInput
                  id="altrate"
                  label="Rate No Points"
                  value={altRate}
                  onChange={setAltRate}
                  onEnter={runCalculate}
                  min="0.1"
                  max="20"
                  step="0.001"
                  suffix="%"
                  error={errors.altRate}
                  tooltip="The rate on the same loan with zero points — the comparison offer."
                />
              </div>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 mt-3">
                <CompactSelect
                  id="term"
                  label="Term"
                  value={termYears}
                  onChange={setTermYears}
                  options={TERM_OPTIONS}
                  tooltip="Both rates are quoted for the same term."
                />
                <CompactInput
                  id="stay"
                  label="Years In Home"
                  value={yearsStay}
                  onChange={setYearsStay}
                  onEnter={runCalculate}
                  min="1"
                  max="40"
                  step="1"
                  suffix="yrs"
                  hint="Your honest horizon."
                  tooltip="How long you expect to keep this loan before selling or refinancing."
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
                  <SubSection title="Extras & Display">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="extra"
                        label="Extra Monthly"
                        value={extraMonthly}
                        onChange={setExtraMonthly}
                        onEnter={runCalculate}
                        min="0"
                        step="25"
                        suffix="$"
                        tooltip="Voluntary extra principal, identical on either loan, shown for reference."
                      />
                      <CompactSelect
                        id="decimals"
                        label="Decimals"
                        value={decimals}
                        onChange={setDecimals}
                        options={DECIMAL_OPTIONS}
                        tooltip="Decimal places shown on money figures."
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
              <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Break-Even on Points</div>
              <div className="text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                {results.valid ? (results.breakEvenMonths === null ? "Unavailable" : `${fmt(results.breakEvenMonths, 0)} mo`) : "—"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {results.valid
                  ? `${money(results.pointsCost)} upfront · scheduled monthly payment difference ${money(results.monthlySaving)}`
                  : "Compare the with-points rate against the no-points rate"}
              </div>
            </div>

            {/* 2. 3-STAT BAR */}
            <div className="flex items-center justify-between px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Points Cost</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.pointsCost) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Monthly Saving</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.monthlySaving) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Net at Your Horizon</span>
                <span className={`font-extrabold ${results.valid ? results.verdictColor : "text-muted-foreground"}`}>
                  {results.valid ? money(results.netAtStay) : "—"}
                </span>
              </div>
            </div>

            {/* 3. BREAKDOWN TABLE */}
            {results.valid && <CopyCalculatorResult text={`Points: ${money(results.pointsCost)}; scheduled cash-flow break-even: ${results.breakEvenMonths ?? "unavailable"}; horizon net: ${money(results.netAtStay)}`} />}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Points Item</th>
                    <th className="p-2.5 pr-3 text-right w-[230px]">Value</th>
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
                        Enter the loan and both rate quotes to price the points.
                      </td>
                    </tr>
                  )}
                  {results.valid && (
                    <tr className="font-bold bg-secondary/30 border-t-2 border-border">
                      <td className="p-2.5 pl-3 text-foreground">Verdict for your time horizon</td>
                      <td className={`p-2.5 pr-3 text-right ${results.verdictColor}`}>{results.verdict.split("—")[0].trim()}</td>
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
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Payment with points</span>
                  <span className="text-base font-bold text-foreground">{results.valid ? money(results.payment) : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Payment without points</span>
                  <span className="text-base font-bold text-foreground">{results.valid ? money(results.paymentAlt) : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Interest saved, full term</span>
                  <span className="text-base font-bold text-foreground">{results.valid ? money(results.interestSaved) : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Break-even months</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid && results.breakEvenMonths !== null ? fmt(results.breakEvenMonths, 0) : "Unavailable"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">
                    Years in home
                  </span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(calcInputs.yearsStay, 0)} of ${fmt(calcInputs.termYears, 0)}` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Net gain if you stay full term</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? money(results.interestSaved - results.pointsCost) : "—"}
                  </span>
                </div>
              </div>
              {results.valid && <p className={`text-[11px] mt-3 font-semibold ${results.verdictColor}`}>{results.verdict}.</p>}
            </div>
          </div>
        </div>

        <PopularCalculators exclude="/calculator/mortgage-points-calculator" />
      </div>
    </>
  );
}
