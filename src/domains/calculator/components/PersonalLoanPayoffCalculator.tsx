"use client";

import React, { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, RotateCcw } from "lucide-react";

type Strategy = "fixed" | "min2" | "min3";

interface PayoffInputs {
  balance: number;
  apr: number;
  payment: number;
  extra: number;
  annualFee: number;
  strategy: Strategy;
  decimals: number;
}

export const DEFAULTS: PayoffInputs = {
  balance: 12000,
  apr: 18.99,
  payment: 350,
  extra: 50,
  annualFee: 0,
  strategy: "fixed",
  decimals: 2,
};

const fmt = (v: number, d = 0) =>
  Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
const money = (v: number) => (Number.isFinite(v) ? "$" + fmt(v, 2) : "—");

const STRATEGY_OPTIONS = [
  { value: "fixed", label: "Fixed monthly payment" },
  { value: "min2", label: "Card minimum (2% of balance)" },
  { value: "min3", label: "Card minimum (3% of balance)" },
];

const DECIMAL_OPTIONS = [
  { value: "0", label: "Whole dollars" },
  { value: "1", label: "1 decimal" },
  { value: "2", label: "2 decimals" },
];

interface PayoffResult {
  valid: boolean;
  errorMsg: string;
  months: number;
  monthsBase: number | null;
  totalInterest: number;
  totalCost: number;
  interestShare: number;
  monthsSaved: number;
  interestSaved: number;
  firstInterest: number;
  firstPrincipal: number;
  payoffYears: number;
  minPayment: number;
  breakdown: { label: string; value: string; highlight?: boolean }[];
}

const MAX_MONTHS = 1200;

/** Amortise the balance month by month, applying the strategy's payment rule. */
function amortise(balance: number, r: number, fixedPay: number, extra: number, annualFee: number, strategy: Strategy) {
  let bal = balance;
  let interest = 0;
  let months = 0;
  const monthlyFee = annualFee / 12;
  while (bal > 0.005 && months < MAX_MONTHS) {
    const mInterest = bal * r;
    const scheduled = strategy === "fixed" ? fixedPay : Math.max(bal * (strategy === "min2" ? 0.02 : 0.03), 25);
    const due = bal + mInterest + monthlyFee;
    const pay = Math.min(scheduled + extra, due);
    if (pay <= mInterest + monthlyFee) return null;
    interest += mInterest;
    bal = due - pay;
    months++;
  }
  return bal > 0.005 ? null : { months, interest };
}

export function calculatePayoff(i: PayoffInputs): PayoffResult {
  const blankMsg = (errorMsg: string): PayoffResult => ({
    valid: false,
    errorMsg,
    months: 0,
    monthsBase: null,
    totalInterest: 0,
    totalCost: 0,
    interestShare: 0,
    monthsSaved: 0,
    interestSaved: 0,
    firstInterest: 0,
    firstPrincipal: 0,
    payoffYears: 0,
    minPayment: 0,
    breakdown: [],
  });

  const nums = [i.balance, i.apr, i.payment, i.extra, i.annualFee, i.decimals];
  if (!nums.every((v) => Number.isFinite(v))) return blankMsg("Enter a number in every field.");
  if (i.balance < 0.01 || i.balance > 1000000) return blankMsg("Balance should be between $0.01 and $1,000,000.");
  if (i.apr < 0 || i.apr > 40) return blankMsg("Annual interest rate should be between 0% and 40%.");
  if (i.strategy === "fixed" && (i.payment <= 0 || i.payment > 1e6)) return blankMsg("Enter a positive payment up to $1,000,000.");
  if (i.extra < 0 || i.extra > 1e6 || i.annualFee < 0 || i.annualFee > 1e6) return blankMsg("Extra payment and annual fee cannot be negative.");

  if (!STRATEGY_OPTIONS.some(option => option.value === i.strategy) ||
      !DECIMAL_OPTIONS.some(option => Number(option.value) === i.decimals)) return blankMsg("Select a payment method and display precision.");
  const r = i.apr / 100 / 12;
  const firstInterest = i.balance * r;
  const minPayment = i.strategy === "fixed" ? i.payment : Math.max(i.balance * (i.strategy === "min2" ? 0.02 : 0.03), 25);
  const base = amortise(i.balance, r, i.payment, 0, i.annualFee, i.strategy);
  const withExtra = i.extra > 0 ? amortise(i.balance, r, i.payment, i.extra, i.annualFee, i.strategy) : base;
  if (!withExtra) return blankMsg("This payment does not clear the balance within 1,200 months. Check the payment, fees and interest.");
  const months = withExtra.months;
  const totalInterest = withExtra.interest;
  const totalCost = i.balance + totalInterest + (i.annualFee * months) / 12;
  const interestShare = totalCost > 0 ? (totalInterest / totalCost) * 100 : 0;
  const monthsSaved = base ? Math.max(0, base.months - withExtra.months) : 0;
  const interestSaved = base ? Math.max(0, base.interest - withExtra.interest) : 0;
  const firstPrincipal = Math.min(i.balance, Math.max(0, minPayment + i.extra - firstInterest - i.annualFee / 12));

  const breakdown = [
    { label: "Starting balance", value: money(i.balance) },
    { label: `APR ${fmt(i.apr, 2)}% — first month interest`, value: money(firstInterest) },
    {
      label: i.strategy === "fixed" ? "Scheduled payment" : "Initial minimum payment",
      value: i.strategy === "fixed" ? money(i.payment) : money(minPayment),
    },
    i.extra > 0
      ? { label: "Extra principal each month", value: money(i.extra), highlight: true }
      : { label: "Extra principal each month", value: "$0.00" },
    i.annualFee > 0
      ? { label: `Annual fee, ${money(i.annualFee)} per year`, value: money((i.annualFee * months) / 12) }
      : { label: "Annual fee", value: "$0.00" },
    { label: "First month principal", value: money(firstPrincipal) },
    { label: `Payoff time with entered extras`, value: `${fmt(months, 0)} months (${fmt(months / 12, 1)} years)` },
    { label: "Total interest paid", value: money(totalInterest), highlight: true },
    { label: "Total amount paid", value: money(totalCost), highlight: true },
    { label: "Interest as share of what you pay", value: `${fmt(interestShare, 1)}%` },
  ];

  return {
    valid: true,
    errorMsg: "",
    months,
    monthsBase: base?.months ?? null,
    totalInterest,
    totalCost,
    interestShare,
    monthsSaved,
    interestSaved,
    firstInterest,
    firstPrincipal,
    payoffYears: months / 12,
    minPayment,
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

export default function PersonalLoanPayoffCalculator() {
  const [balance, setBalance] = useState(String(DEFAULTS.balance));
  const [apr, setApr] = useState(String(DEFAULTS.apr));
  const [payment, setPayment] = useState(String(DEFAULTS.payment));
  const [extra, setExtra] = useState(String(DEFAULTS.extra));
  const [annualFee, setAnnualFee] = useState(String(DEFAULTS.annualFee));
  const [strategy, setStrategy] = useState(String(DEFAULTS.strategy));
  const [decimals, setDecimals] = useState(String(DEFAULTS.decimals));
  const [showAdv, setShowAdv] = useState(false);

  const getInputs = (): PayoffInputs => ({
    balance: readCalculatorNumber(balance),
    apr: readCalculatorNumber(apr),
    payment: readCalculatorNumber(payment),
    extra: readCalculatorNumber(extra),
    annualFee: readCalculatorNumber(annualFee),
    strategy: (strategy as Strategy) || "fixed",
    decimals: readCalculatorNumber(decimals),
  });

  const [calcInputs, setCalcInputs] = useState<PayoffInputs>(() => DEFAULTS);
  const [results, setResults] = useState<PayoffResult>(() => calculatePayoff(DEFAULTS));

  const runCalculate = () => {
    const inputs = getInputs();
    setCalcInputs(inputs);
    setResults(calculatePayoff(inputs));
  };

  const reset = () => {
    setBalance(String(DEFAULTS.balance));
    setApr(String(DEFAULTS.apr));
    setPayment(String(DEFAULTS.payment));
    setExtra(String(DEFAULTS.extra));
    setAnnualFee(String(DEFAULTS.annualFee));
    setStrategy(String(DEFAULTS.strategy));
    setDecimals(String(DEFAULTS.decimals));
    setShowAdv(false);
    setCalcInputs(DEFAULTS);
    setResults(calculatePayoff(DEFAULTS));
  };

  const balanceNum = readCalculatorNumber(balance);
  const aprNum = readCalculatorNumber(apr);

  const errors = {
    balance: !Number.isFinite(balanceNum) || balanceNum < 0.01 ? "Enter $100 or more" : "",
    apr: !Number.isFinite(aprNum) || aprNum < 0 || aprNum > 40 ? "Enter 0–40% annual interest" : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);


  return (
    <>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUTS */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">
            <SubSection title="Balance & Rate">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="balance"
                  label="Balance Owed"
                  value={balance}
                  onChange={setBalance}
                  onEnter={runCalculate}
                  min="100"
                  max="1000000"
                  step="100"
                  suffix="$"
                  error={errors.balance}
                  hint="Current payoff balance."
                  tooltip="What you owe today on the personal loan, credit card or line of credit."
                />
                <CompactInput
                  id="apr"
                  label="Interest Rate"
                  value={apr}
                  onChange={setApr}
                  onEnter={runCalculate}
                  min="0.1"
                  max="40"
                  step="0.01"
                  suffix="% APR"
                  error={errors.apr}
                  tooltip="Annual percentage rate on the account."
                />
              </div>
            </SubSection>

            <SubSection title="Payment Plan">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <CompactInput
                  id="payment"
                  label="Monthly Payment"
                  value={payment}
                  onChange={setPayment}
                  onEnter={runCalculate}
                  min="10"
                  step="10"
                  suffix="$"
                  hint="Ignored if a minimum strategy is selected."
                  tooltip="The amount you plan to pay each month on a fixed schedule."
                />
                <CompactSelect
                  id="strategy"
                  label="Strategy"
                  value={strategy}
                  onChange={setStrategy}
                  options={STRATEGY_OPTIONS}
                  tooltip="Fixed payment stays level; the card minimum options shrink with the balance each month."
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
                  <SubSection title="Extra & Fees">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput
                        id="extra"
                        label="Extra Monthly"
                        value={extra}
                        onChange={setExtra}
                        onEnter={runCalculate}
                        min="0"
                        step="10"
                        suffix="$"
                        hint="Added on top of every payment."
                        tooltip="Additional principal paid each month, which shortens the payoff and cuts interest."
                      />
                      <CompactInput
                        id="fee"
                        label="Annual Fee"
                        value={annualFee}
                        onChange={setAnnualFee}
                        onEnter={runCalculate}
                        min="0"
                        step="5"
                        suffix="$"
                        tooltip="Yearly account fee, applied monthly to the balance."
                      />
                    </div>
                  </SubSection>
                  <SubSection title="Display">
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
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
              <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Months to Pay Off</div>
              <div className="text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                {results.valid ? fmt(results.months, 0) : "—"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {results.valid
                  ? `${fmt(results.payoffYears, 1)} years at ${money(results.minPayment + calcInputs.extra)} initial payment · total interest ${money(results.totalInterest)}`
                  : "Raise the payment above the monthly interest to clear the balance"}
              </div>
            </div>

            {/* 2. 3-STAT BAR */}
            <div className="flex items-center justify-between px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total Interest</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.totalInterest) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total Paid</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.totalCost) : "—"}</span>
              </div>
              <div className="w-px h-8 bg-border"></div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">First Mo. Interest</span>
                <span className="font-extrabold text-foreground">{results.valid ? money(results.firstInterest) : "—"}</span>
              </div>
            </div>

            {/* 3. BREAKDOWN TABLE */}
            {results.valid && <CopyCalculatorResult text={`Payoff: ${results.months} months; interest: ${money(results.totalInterest)}; total paid: ${money(results.totalCost)}`} />}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Payoff Item</th>
                    <th className="p-2.5 pr-3 text-right w-[220px]">Value</th>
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
                        Enter a balance, rate and payment to schedule the payoff.
                      </td>
                    </tr>
                  )}
                  {results.valid && (
                    <tr className="font-bold bg-secondary/30 border-t-2 border-border">
                      <td className="p-2.5 pl-3 text-foreground">Extra $ shortens payoff by</td>
                      <td className="p-2.5 pr-3 text-right text-foreground">
                        {results.monthsBase === null ? "Baseline does not clear within 1,200 months" : results.monthsSaved > 0
                          ? `${fmt(results.monthsSaved, 0)} months · saves ${money(results.interestSaved)}`
                          : "no extra payment entered"}
                      </td>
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
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Payoff time</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid ? `${fmt(results.months, 0)} months` : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Interest share of payments</span>
                  <span className="text-base font-bold text-foreground">{results.valid ? `${fmt(results.interestShare, 1)}%` : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">First month principal</span>
                  <span className="text-base font-bold text-foreground">{results.valid ? money(results.firstPrincipal) : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Card minimum (2%)</span>
                  <span className="text-base font-bold text-foreground">{results.valid ? money(results.minPayment) : "—"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Months saved by extra</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid && results.monthsSaved > 0 ? fmt(results.monthsSaved, 0) : "—"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs uppercase tracking-wide text-muted-foreground mb-0.5">Interest saved by extra</span>
                  <span className="text-base font-bold text-foreground">
                    {results.valid && results.interestSaved > 0 ? money(results.interestSaved) : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <PopularCalculators exclude="/calculator/personal-loan-payoff-calculator" />
      </div>
    </>
  );
}
