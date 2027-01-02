"use client";
import React, { useState, useRef } from "react";
import { ChevronDown, RotateCcw, Printer, Calculator, ChevronUp } from "lucide-react";
import { PieChart as RPie, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { calculatePmi, getPmiInputError, MONTHS, type PmiInputs, type LoanType, type PaymentFreq, type DpMode, type PmiMode } from "./pmiLogic";
import { PmiLtvChart } from "./PmiLtvChart";
import { PmiAmortizationTable } from "./PmiAmortizationTable";

const fmt = (n: number, dec = 2) => n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");

const CompactInput = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  type = "number",
  min,
  max,
  step,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  prefix?: string;
  suffix?: string;
  type?: string;
  min?: string;
  max?: string;
  step?: string;
  placeholder?: string;
}) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      {prefix && (
        <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        className="w-full h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
      />
      {suffix && (
        <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">
          {suffix}
        </span>
      )}
    </div>
  </div>
);



const PIE_COLORS = ["hsl(var(--primary))", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const PmiCalculator = () => {
  const now = new Date();
  const [homeValue, setHomeValue] = useState("400000");
  const [dpMode, setDpMode] = useState<DpMode>("percent");
  const [dpPct, setDpPct] = useState("10");
  const [dpAmt, setDpAmt] = useState("40000");
  const [interestRate, setInterestRate] = useState("6.5");
  const [loanTerm, setLoanTerm] = useState("30");
  const [loanType, setLoanType] = useState<LoanType>("conventional");
  const [propertyUse, setPropertyUse] = useState("primary");
  const [startMonth, setStartMonth] = useState(MONTHS[now.getMonth()]);
  const [startYear, setStartYear] = useState(String(now.getFullYear()));
  const [paymentFreq, setPaymentFreq] = useState<PaymentFreq>("monthly");
  const [showAdv, setShowAdv] = useState(false);
  const [pmiMode, setPmiMode] = useState<PmiMode>("auto");
  const [manualPmiRate, setManualPmiRate] = useState("0.5");
  const [propertyTax, setPropertyTax] = useState("3600");
  const [homeInsurance, setHomeInsurance] = useState("1200");
  const [hoaFee, setHoaFee] = useState("0");
  const [extraMonthly, setExtraMonthly] = useState("0");
  const [oneTimeExtra, setOneTimeExtra] = useState("0");
  const [annualExtra, setAnnualExtra] = useState("0");
  const [fhaMipMode, setFhaMipMode] = useState<PmiMode>("auto");
  const [manualFhaMipRate, setManualFhaMipRate] = useState("0.85");
  const [vaFundingFeeRate, setVaFundingFeeRate] = useState("2.15");
  const [usdaUpfrontRate, setUsdaUpfrontRate] = useState("1");
  const [usdaAnnualRate, setUsdaAnnualRate] = useState("0.35");
  const [appreciationRate, setAppreciationRate] = useState("0");
  const [cancelEarlyExtra, setCancelEarlyExtra] = useState("0");
  const [showCancelEarly, setShowCancelEarly] = useState(false);
  const [showDpComparison, setShowDpComparison] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [isCustomTerm, setIsCustomTerm] = useState(false);
  const [customTerm, setCustomTerm] = useState("17");
  const printRef = useRef<HTMLDivElement>(null);

  const getInputs = (): PmiInputs => ({
    homeValue: readCalculatorNumber(homeValue),
    dpMode, dpPct: readCalculatorNumber(dpPct), dpAmt: readCalculatorNumber(dpAmt),
    interestRate: readCalculatorNumber(interestRate),
    loanTerm: readCalculatorNumber(isCustomTerm ? customTerm : loanTerm),
    loanType, propertyUse, startMonth, startYear,
    paymentFreq, pmiMode, manualPmiRate: readCalculatorNumber(manualPmiRate),
    propertyTax: readCalculatorNumber(propertyTax),
    homeInsurance: readCalculatorNumber(homeInsurance),
    hoaFee: readCalculatorNumber(hoaFee),
    extraMonthly: readCalculatorNumber(extraMonthly),
    oneTimeExtra: readCalculatorNumber(oneTimeExtra),
    annualExtra: readCalculatorNumber(annualExtra),
    fhaMipMode, manualFhaMipRate: readCalculatorNumber(manualFhaMipRate),
    vaFundingFeeRate: readCalculatorNumber(vaFundingFeeRate),
    usdaUpfrontRate: readCalculatorNumber(usdaUpfrontRate),
    usdaAnnualRate: readCalculatorNumber(usdaAnnualRate),
    appreciationRate: readCalculatorNumber(appreciationRate),
  });

  const defaultInputs: PmiInputs = {
    homeValue: 400000, dpMode: "percent", dpPct: 10, dpAmt: 40000,
    interestRate: 6.5, loanTerm: 30, loanType: "conventional",
    propertyUse: "primary", startMonth: MONTHS[now.getMonth()], startYear: String(now.getFullYear()),
    paymentFreq: "monthly", pmiMode: "auto", manualPmiRate: 0.5,
    propertyTax: 3600, homeInsurance: 1200, hoaFee: 0,
    extraMonthly: 0, oneTimeExtra: 0, annualExtra: 0,
    fhaMipMode: "auto", manualFhaMipRate: 0, vaFundingFeeRate: 2.15,
    usdaUpfrontRate: 1, usdaAnnualRate: 0.35, appreciationRate: 0,
  };

  const [results, setResults] = useState(() => calculatePmi(defaultInputs));
  const [calcInputs, setCalcInputs] = useState<PmiInputs>(() => defaultInputs);

  // mounted is always true (initialized to true above)

  const handleHvChange = (v: string) => {
    setHomeValue(v);
    const hv = parseFloat(v) || 0;
    if (dpMode === "percent") setDpAmt(String(+(hv * (parseFloat(dpPct) || 0) / 100).toFixed(2)));
    else setDpPct(hv > 0 ? String(((parseFloat(dpAmt) || 0) / hv * 100).toFixed(2)) : "0");
  };
  const handleDpChange = (v: string) => {
    const hv = parseFloat(homeValue) || 0;
    if (dpMode === "percent") { setDpPct(v); setDpAmt(String(+(hv * (parseFloat(v) || 0) / 100).toFixed(2))); }
    else { setDpAmt(v); setDpPct(hv > 0 ? String(((parseFloat(v) || 0) / hv * 100).toFixed(2)) : "0"); }
  };
  const handleDpModeToggle = (m: string) => {
    setDpMode(m as DpMode);
  };

  const reset = () => {
    setHomeValue("400000"); setDpMode("percent"); setDpPct("10"); setDpAmt("40000");
    setInterestRate("6.5"); setLoanTerm("30");
    setLoanType("conventional"); setPropertyUse("primary");
    setStartMonth(MONTHS[now.getMonth()]); setStartYear(String(now.getFullYear()));
    setPaymentFreq("monthly"); setPmiMode("auto"); setManualPmiRate("0.5");
    setPropertyTax("3600"); setHomeInsurance("1200"); setHoaFee("0");
    setExtraMonthly("0"); setOneTimeExtra("0"); setAnnualExtra("0");
    setFhaMipMode("auto"); setManualFhaMipRate("0.85");
    setVaFundingFeeRate("2.15"); setAppreciationRate("0");
    setUsdaUpfrontRate("1"); setUsdaAnnualRate("0.35");
    setShowAdv(false); setShowCancelEarly(false); setShowDpComparison(false);
    setCancelEarlyExtra("0"); setIsCustomTerm(false); setCustomTerm("17");
    setCalcInputs(defaultInputs);
    setResults(calculatePmi(defaultInputs));
  };

  const handlePrint = () => {
    window.print();
  };

  // ── Derived live values ───────────────────────────────────────────────────
  const liveHv = parseFloat(homeValue) || 0;
  const liveDpAmt = dpMode === "amount" ? (parseFloat(dpAmt) || 0) : liveHv * (parseFloat(dpPct) || 0) / 100;
  const liveLtv = liveHv > 0 ? Math.min(100, Math.max(0, (liveHv - liveDpAmt) / liveHv * 100)) : 100;
  const ltvBadgeColor = liveLtv > 90 ? "bg-red-500" : liveLtv > 80 ? "bg-orange-500" : "bg-emerald-500";
  const noPmiNeeded = liveLtv <= 80;

  const validationError = getPmiInputError(getInputs());
  const hasValidationErrors = Boolean(validationError);

  const ltv = results.ltv;

  const isWeekly = calcInputs.paymentFreq === "weekly";
  const isBiwk = calcInputs.paymentFreq === "biweekly";
  const freqLabel = isWeekly ? "Weekly" : isBiwk ? "Bi-Weekly" : "Monthly";
  const freqSuffix = isWeekly ? "/wk" : isBiwk ? "/bi-wk" : "/mo";
  const freqMult = isWeekly ? 12 / 52 : isBiwk ? 12 / 26 : 1;

  const pieDataArr = [
    { name: "P & I", value: results.periodicPI, color: PIE_COLORS[0] },
    { name: "Property Tax", value: results.periodicTax, color: PIE_COLORS[1] },
    { name: "Insurance", value: results.periodicInsurance, color: PIE_COLORS[2] },
    { name: "PMI / MIP", value: results.periodicPmi, color: PIE_COLORS[3] },
    { name: "HOA / Other", value: results.periodicHoa, color: PIE_COLORS[4] },
  ];
  let pieSumPct = 0;
  const piePcts = pieDataArr.map(item => {
    if (results.periodicTotal <= 0) return 0;
    const p = Math.round((item.value / results.periodicTotal) * 1000) / 10;
    pieSumPct += p;
    return p;
  });
  if (results.periodicTotal > 0 && pieSumPct !== 100) {
    const diff = Math.round((100 - pieSumPct) * 10) / 10;
    let maxIdx = 0;
    for (let i = 1; i < piePcts.length; i++) {
      if (piePcts[i] > piePcts[maxIdx]) maxIdx = i;
    }
    piePcts[maxIdx] = Math.round((piePcts[maxIdx] + diff) * 10) / 10;
  }
  const pieDataWithPcts = pieDataArr.map((item, i) => ({ ...item, pct: piePcts[i] }));
  const pieData = pieDataWithPcts.filter(d => d.value > 0);

  const termMonths = results.payoffPeriods * freqMult;
  
  type BreakdownRow = { label: string; periodic: number; total: number; highlight?: boolean; isTotal?: boolean; note?: string; };
  
  const breakdown: BreakdownRow[] = [
    { label: "Principal & Interest", periodic: results.periodicPI, total: results.totalPI },
    { label: "Property Tax", periodic: results.periodicTax, total: results.monthlyTax * termMonths },
    { label: "Home Insurance", periodic: results.periodicInsurance, total: results.monthlyInsurance * termMonths },
    { label: calcInputs.loanType === "fha" ? "MIP (Mortgage Ins.)" : calcInputs.loanType === "usda" ? "Guarantee Fee" : "PMI", periodic: results.periodicPmi, total: results.totalPmiCost, highlight: true },
    { label: "HOA / Other Costs", periodic: results.periodicHoa, total: results.monthlyHoa * termMonths },
  ];
  if (calcInputs.loanType === "va") {
    breakdown[3] = { label: "PMI", periodic: 0, total: 0, highlight: false, note: "No PMI required" };
  }
  
  const totalOutOfPocket = (results.periodicPI * results.payoffPeriods) + (results.monthlyTax * termMonths) + (results.monthlyInsurance * termMonths) + (results.monthlyHoa * termMonths) + results.totalPmiCost;
  breakdown.push({ label: "Total Out-of-Pocket", periodic: results.periodicTotal, total: totalOutOfPocket, isTotal: true });

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-section, .print-section * {
            visibility: visible;
          }
          .print-section {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
          }
        }
      `}</style>
      <div className="racira-page-container py-4">


        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT: INPUT PANEL */}
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card !overflow-visible">

            {/* HOME VALUE & DOWN PAYMENT */}
            <div className="grid grid-cols-2 gap-4">
              <CompactInput
                id="home-value"
                label="Home Value"
                value={homeValue}
                onChange={handleHvChange}
                prefix="$"
              />
              
              {/* DOWN PAYMENT with toggle + LTV badge */}
              <div className="flex flex-col">
                {/* Label + LTV badge: stacked on mobile, inline on md+ */}
                <div className="flex flex-col md:flex-row md:items-center gap-x-2 mb-1">
                  <label htmlFor="down-payment" className="text-sm font-semibold text-foreground leading-tight">
                    Down Payment
                  </label>
                  <span className={`self-start md:self-auto mt-0.5 md:mt-0 text-[10px] font-bold px-1.5 py-0.5 rounded text-white whitespace-nowrap ${ltvBadgeColor}`} title={noPmiNeeded ? "No PMI Required" : ""}>
                    LTV: {liveLtv.toFixed(1)}%{noPmiNeeded ? " ✓" : ""}
                  </span>
                </div>
                <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-9 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                  {dpMode === "amount" && (
                    <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">
                      $
                    </span>
                  )}
                  <input
                    id="down-payment"
                    type="number"
                    value={dpMode === "percent" ? dpPct : dpAmt}
                    onChange={(e) => handleDpChange(e.target.value)}
                    className="w-full h-full pl-2 pr-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <div className="flex border-l border-input h-full shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDpModeToggle("percent")}
                      className={`px-2 text-sm font-bold transition-colors border-r border-input ${
                        dpMode === "percent"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                      }`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDpModeToggle("amount")}
                      className={`px-2 text-sm font-bold transition-colors ${
                        dpMode === "amount"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                      }`}
                    >
                      $
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* INTEREST RATE + LOAN TERM */}
            <div className="grid grid-cols-2 gap-4">
              <CompactInput
                id="interest-rate"
                label="Interest Rate"
                value={interestRate}
                onChange={setInterestRate}
                suffix="%"
              />
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-foreground mb-1">Loan Term</label>
                {isCustomTerm ? (
                  <div className="flex items-center h-11 md:h-9 w-full rounded-md border border-input bg-background shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={customTerm}
                      onChange={e => setCustomTerm(e.target.value)}
                      className="loan-term-custom-input flex-1 h-full pl-3 pr-8 min-w-[80px] bg-transparent text-sm focus:outline-none border-none rounded-l-md text-foreground"
                    />
                    <span className="px-1 md:px-2 text-[13px] md:text-sm text-muted-foreground font-medium select-none shrink-0">Years</span>
                    <div className="relative h-full flex items-center border-l border-input shrink-0 min-w-[72px] overflow-visible bg-secondary/20 hover:bg-secondary/40 transition-colors rounded-r-md">
                      <select
                        value="custom"
                        onChange={(e) => {
                          setIsCustomTerm(false);
                          setLoanTerm(e.target.value);
                        }}
                        className="w-full h-full pl-1.5 md:pl-2.5 pr-5 md:pr-7 py-0 bg-transparent text-[13px] md:text-sm font-semibold outline-none border-none text-foreground cursor-pointer appearance-none z-10 rounded-r-md"
                      >
                        <option value="custom" disabled>Custom</option>
                        {["10","15","20","25","30"].map((t) => (
                          <option key={t} value={t}>{t} years</option>
                        ))}
                      </select>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground absolute right-1 md:right-2 pointer-events-none z-0" />
                    </div>
                  </div>
                ) : (
                  <div className="relative h-9">
                    <select
                      id="loan-term"
                      value={loanTerm}
                      onChange={(e) => {
                        if (e.target.value === "custom") {
                          setIsCustomTerm(true);
                        } else {
                          setLoanTerm(e.target.value);
                        }
                      }}
                      className="w-full h-full rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-foreground transition-all cursor-pointer font-medium"
                    >
                      {["10","15","20","25","30"].map((t) => (
                        <option key={t} value={t}>{t} years</option>
                      ))}
                      <option value="custom">Custom...</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* CREDIT SCORE + LOAN TYPE */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label htmlFor="loan-type" className="text-sm font-semibold text-foreground mb-1">
                  Loan Type
                </label>
                <div className="relative h-9">
                  <select
                    id="loan-type"
                    value={loanType}
                    onChange={(e) => setLoanType(e.target.value as LoanType)}
                    className="w-full h-full rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-foreground transition-all cursor-pointer font-medium"
                  >
                    <option value="conventional">Conventional</option>
                    <option value="fha">FHA</option>
                    <option value="va">VA</option>
                    <option value="usda">USDA</option>
                  </select>
                </div>
              </div>
            </div>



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
                  {/* Loan Details */}
                  <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Loan Details</div>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <div className="flex flex-col">
                        <label htmlFor="property-use" className="text-sm font-semibold text-foreground mb-1">Property Use</label>
                        <div className="relative h-9">
                          <select id="property-use" value={propertyUse} onChange={(e) => setPropertyUse(e.target.value)} className="w-full h-full rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-foreground transition-all cursor-pointer font-medium">
                            <option value="primary">Primary Residence</option>
                            <option value="second">Second Home</option>
                            <option value="investment">Investment Property</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <label className="text-sm font-semibold text-foreground mb-1">Start Date</label>
                        <div className="grid grid-cols-2 gap-2 h-9">
                          <div className="relative h-full">
                            <select value={startMonth} onChange={(e) => setStartMonth(e.target.value)} className="w-full h-full rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-foreground transition-all cursor-pointer font-medium">
                              {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                          </div>
                          <div className="relative h-full">
                            <input type="text" value={startYear} onChange={(e) => setStartYear(e.target.value)} placeholder="Year" className="w-full h-full rounded-md border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-foreground transition-all font-medium" />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col col-span-2">
                        <label className="flex items-center text-sm font-semibold text-foreground mb-1">Payment Frequency</label>
                        <div className="flex rounded-md border border-input overflow-hidden h-9 w-full">
                          <button type="button" onClick={() => setPaymentFreq("monthly")} className={`flex-1 text-[11px] sm:text-xs font-semibold transition-colors ${paymentFreq === "monthly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>Monthly</button>
                          <button type="button" onClick={() => setPaymentFreq("biweekly")} className={`flex-1 text-[11px] sm:text-xs font-semibold transition-colors border-l border-input ${paymentFreq === "biweekly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>Bi-Weekly</button>
                          <button type="button" onClick={() => setPaymentFreq("weekly")} className={`flex-1 text-[11px] sm:text-xs font-semibold transition-colors border-l border-input ${paymentFreq === "weekly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>Weekly</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PMI Settings */}
                  {loanType === "conventional" && <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">PMI Settings</div>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <label className={`flex items-center text-sm font-semibold mb-1 ${noPmiNeeded ? "text-muted-foreground" : "text-foreground"}`}>
                            PMI Rate (%) {noPmiNeeded && "(N/A)"}
                          </label>
                          <div className="flex rounded-md border border-input overflow-hidden h-8 w-32">
                            <button
                              type="button"
                              disabled={noPmiNeeded}
                              onClick={() => setPmiMode("auto")}
                              className={`flex-1 text-xs font-semibold transition-colors ${
                                noPmiNeeded ? "bg-secondary text-muted-foreground opacity-50 cursor-not-allowed" :
                                pmiMode === "auto" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                              }`}
                            >
                              Example
                            </button>
                            <button
                              type="button"
                              disabled={noPmiNeeded}
                              onClick={() => setPmiMode("manual")}
                              className={`flex-1 text-xs font-semibold transition-colors border-l border-input ${
                                noPmiNeeded ? "bg-secondary text-muted-foreground opacity-50 cursor-not-allowed" :
                                pmiMode === "manual" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                              }`}
                            >
                              Manual
                            </button>
                          </div>
                        </div>
                        {pmiMode === "manual"
                          ? <div className="h-9 w-full flex items-center rounded-md border border-input bg-background overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                              <input
                                id="pmi-rate"
                                type="number"
                                value={manualPmiRate}
                                onChange={(e) => setManualPmiRate(e.target.value)}
                                disabled={noPmiNeeded}
                                className={`w-full h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none ${noPmiNeeded ? "text-muted-foreground cursor-not-allowed" : "text-foreground"}`}
                              />
                              <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">%</span>
                            </div>
                          : <div className={`h-9 rounded-md border border-input px-3 flex items-center text-sm font-medium ${noPmiNeeded ? "bg-secondary/20 text-muted-foreground opacity-50" : "bg-secondary/40 text-muted-foreground"}`}>
                              {noPmiNeeded ? "No PMI Required" : "Illustrative rate: 0.50%"}
                            </div>}

                      </div>
                    </div>
                  </div>}

                  {/* Property Details */}
                  <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Property Details</div>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput id="property-tax" label="Property Tax (Annual)" value={propertyTax} onChange={setPropertyTax} prefix="$" />
                      <CompactInput id="home-insurance" label="Home Insurance (Annual)" value={homeInsurance} onChange={setHomeInsurance} prefix="$" />
                      <CompactInput id="hoa-fee" label="HOA fee (monthly)" value={hoaFee} onChange={setHoaFee} prefix="$" />
                      <CompactInput id="appreciation-rate" label="Home Appreciation" value={appreciationRate} onChange={setAppreciationRate} suffix="%" placeholder="0" />
                    </div>
                  </div>

                  {/* Extra Payments */}
                  <div>
                    <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Extra Payments</div>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                      <CompactInput id="extra-monthly" label={`Extra ${paymentFreq === "biweekly" ? "Bi-Weekly" : "Monthly"}`} value={extraMonthly} onChange={setExtraMonthly} prefix="$" />
                      <CompactInput id="one-time-extra" label="One-Time Extra" value={oneTimeExtra} onChange={setOneTimeExtra} prefix="$" />
                      <CompactInput id="annual-extra" label="Annual Extra" value={annualExtra} onChange={setAnnualExtra} prefix="$" />
                    </div>
                  </div>
                </div>
              )}
            </div>

              {loanType === "fha" && showAdv && (
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex flex-col gap-3 mt-1">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">🏦 FHA-Specific Fields</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-foreground">Upfront MIP</span>
                    <span className="font-bold text-blue-600">1.75% (${fmtInt(results.upfrontMip)}) — Financed</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center text-sm font-semibold text-foreground mb-1">Annual MIP Rate</label>
                      <div className="flex rounded-md border border-input overflow-hidden h-8 w-32">
                        <button
                          type="button"
                          onClick={() => setFhaMipMode("auto")}
                          className={`flex-1 text-xs font-semibold transition-colors ${
                            fhaMipMode === "auto" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          Auto
                        </button>
                        <button
                          type="button"
                          onClick={() => setFhaMipMode("manual")}
                          className={`flex-1 text-xs font-semibold transition-colors border-l border-input ${
                            fhaMipMode === "manual" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          Manual
                        </button>
                      </div>
                    </div>
                    {fhaMipMode === "manual"
                      ? <CompactInput id="fha-mip-rate" label="" value={manualFhaMipRate} onChange={setManualFhaMipRate} suffix="%" />
                      : <div className="h-9 rounded-md border border-input bg-secondary/40 px-3 flex items-center text-sm text-muted-foreground font-medium">
                          HUD schedule effective March 20, 2023
                        </div>}
                  </div>
                </div>
              )}

              {/* VA SPECIFIC */}
              {loanType === "va" && (
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex flex-col gap-3 mt-1">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">🎖️ VA-Specific Fields</p>
                  <CompactInput id="va-funding-fee" label="VA funding fee rate" value={vaFundingFeeRate} onChange={setVaFundingFeeRate} suffix="%" />
                  <p className="text-xs text-muted-foreground">Replace the example rate with the one in your Loan Estimate.</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-foreground">Fee Financed</span>
                    <span className="font-bold text-blue-600">${fmtInt(results.vaFundingFee)}</span>
                  </div>
                </div>
              )}

              {loanType === "usda" && (
                <div className="grid gap-3">
                  <CompactInput id="usda-upfront" label="Quoted USDA upfront fee" value={usdaUpfrontRate} onChange={setUsdaUpfrontRate} suffix="%" />
                  <CompactInput id="usda-annual" label="Quoted USDA annual fee" value={usdaAnnualRate} onChange={setUsdaAnnualRate} suffix="%" />
                  <p className="text-xs text-muted-foreground">Use the fees quoted for your application year.</p>
                </div>
              )}

            {/* BUTTONS */}
            <div className="flex flex-col gap-2.5 mt-2">
              {validationError && <p className="text-sm font-medium text-destructive" role="alert">{validationError}</p>}
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={hasValidationErrors}
                  onClick={() => {
                    if (hasValidationErrors) return;
                    const inputs = getInputs();
                    setCalcInputs(inputs);
                    setResults(calculatePmi(inputs));
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-md font-bold h-10 text-base transition-all shadow-sm ${
                    hasValidationErrors ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-primary hover:bg-primary/95 text-primary-foreground active:scale-[0.98]"
                  }`}
                >Calculate</button>
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Reset calculator"
                  className="h-10 w-10 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground transition-colors flex items-center justify-center shrink-0 shadow-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          {/* RIGHT: RESULTS PANEL */}
          <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:self-start print-section" ref={printRef}>

            {/* VA/USDA No PMI Banner */}
            {results.noMipLoan && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 p-6 rounded-2xl text-center">
                <p className="text-2xl font-black mb-1">✅ No PMI Required!</p>
                <p className="text-sm font-medium">{calcInputs.loanType.toUpperCase()} loans do not require Private Mortgage Insurance. LTV: {ltv.toFixed(1)}%</p>
              </div>
            )}

            {/* No PMI (conventional at ≤80% LTV) */}
            {!results.noMipLoan && !results.pmiRequired && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 p-6 rounded-2xl text-center">
                <p className="text-2xl font-black mb-1">✅ No PMI Required!</p>
                <p className="text-sm font-medium">Your LTV is {ltv.toFixed(1)}% — at or below 80%. No PMI needed on this conventional loan.</p>
                {results.noPmiSavingsVs10 > 0 && (
                  <p className="text-sm font-bold text-emerald-600 mt-2">
                    You’re saving <span className="text-lg">${fmt(results.noPmiSavingsVs10)}/mo</span> in PMI vs a 10% down scenario.
                  </p>
                )}
              </div>
            )}

            {/* PRIMARY PMI CARD */}
            {(results.pmiRequired || results.noMipLoan === false) && !results.noMipLoan && (
              <>
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative overflow-hidden">
                  <div className="flex justify-end absolute top-3 right-3">
                    <button onClick={handlePrint} className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus:outline-none">
                      <Printer className="h-3.5 w-3.5" /> Print
                    </button>
                  </div>
                  <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">
                    Estimated {freqLabel} {calcInputs.loanType === "fha" ? "MIP" : calcInputs.loanType === "usda" ? "guarantee fee" : "PMI"}
                  </div>
                  <div className="break-words text-4xl font-extrabold text-foreground mb-1 tracking-tight">
                    ${fmt(results.periodicPmi)}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">
                    Total {freqLabel} Payment: ${fmt(results.periodicTotal)}{freqSuffix}
                  </div>
                </div>

                {/* COMPACT SUMMARY ROW */}
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Current LTV</span>
                    <span className="font-extrabold text-foreground">{ltv.toFixed(1)}%</span>
                  </div>
                  <div className="w-px h-8 bg-border"></div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{calcInputs.loanType === "fha" ? "MIP Rate" : "PMI Rate"}</span>
                    <span className="font-extrabold text-foreground">{calcInputs.loanType === "fha" || calcInputs.loanType === "usda" ? results.annualMipRate.toFixed(2) : results.pmiRate.toFixed(2)}%</span>
                  </div>
                  <div className="w-px h-8 bg-border"></div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider" title={calcInputs.loanType === "conventional" ? "Requestable at 80% LTV" : ""}>
                      {calcInputs.loanType === "fha" ? "MIP Ends" : calcInputs.loanType === "conventional" ? "Projected PMI end" : "Guarantee fee ends"}
                    </span>
                    <span className="font-extrabold text-foreground">{results.pmiCancelDate}</span>
                    {calcInputs.loanType === "conventional" && results.pmiCancelMonth > 0 && (
                      <span className="text-[10px] text-muted-foreground mt-0.5">Requestable</span>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* BREAKDOWN TABLE */}
            <div className="overflow-x-auto rounded-lg border border-border bg-card">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="p-2.5 pl-3">Expense Category</th>
                    <th className="p-2.5 text-right w-[110px]">{freqLabel}</th>
                    <th className="p-2.5 pr-3 text-right w-[120px]">Total through payoff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {breakdown.map((row, idx) => (
                    <React.Fragment key={idx}>
                      <tr className={`hover:bg-secondary/20 transition-colors ${row.isTotal ? "font-bold bg-secondary/30 border-t border-border" : ""} ${row.highlight ? "bg-amber-500/10" : ""}`}>
                        <td className={`p-2.5 pl-3 font-semibold ${row.highlight ? "text-amber-700" : "text-foreground"}`}>{row.label}</td>
                        <td className={`p-2.5 text-right ${row.highlight ? "text-amber-700 font-bold" : "text-foreground"}`}>
                          {row.note ? <span className="text-muted-foreground text-[11px] font-medium uppercase tracking-wider">{row.note}</span> : `$${fmt(row.periodic)}`}
                        </td>
                        <td className={`p-2.5 pr-3 text-right font-semibold ${row.highlight ? "text-amber-700" : "text-foreground"}`}>
                          {row.note ? "-" : `$${fmtInt(row.total)}`}
                        </td>
                      </tr>
                      {row.label === "MIP (Mortgage Ins.)" && results.fhaPmiLifetime && (
                        <tr>
                          <td colSpan={3} className="px-3 pb-2 pt-1 text-[11px] text-amber-700/80 italic font-medium bg-amber-500/10 border-t-0">
                            * Note: For FHA loans with a down payment under 10%, MIP lasts for the entire life of the loan.
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <CopyCalculatorResult text={`Principal and interest: $${fmt(results.periodicPI)} ${freqSuffix}; insurance or guarantee fee: $${fmt(results.periodicPmi)} ${freqSuffix}; total payment: $${fmt(results.periodicTotal)} ${freqSuffix}`} />
            {calcInputs.loanType === "usda" && (
              <p className="text-sm">USDA upfront guarantee fee financed: ${fmt(results.upfrontUsdaFee)}</p>
            )}

            {/* PMI TIMELINE CARD */}
            {results.pmiRequired && (
              <div className="rounded-xl border border-border bg-card p-4 flex flex-col gap-2">
                <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
                  <span style={{ width: 32, height: 32, background: "#EBF3FF", borderRadius: 8, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <i className="ti ti-calendar-stats" style={{ fontSize: 18, color: "#2563EB" }} />
                  </span>
                  PMI Timeline
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {[
                    { label: "Current LTV", value: `${ltv.toFixed(1)}%` },
                    { label: "Estimated PMI Cancellation", value: results.pmiCancelDate },
                    { label: "Months of PMI Payments", value: `${results.pmiCancelMonth} months` },
                    { label: "Total recurring mortgage insurance or guarantee fees", value: `$${fmtInt(results.totalPmiCost)}` },
                    { label: `${freqLabel} Savings After PMI`, value: `$${fmt(results.monthlySavingsAfterPmi * freqMult)}${freqSuffix}`, highlight: true },
                  ].map(item => (
                    <div key={item.label} className="flex flex-col">
                      <span className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider">{item.label}</span>
                      <span className={`text-sm font-extrabold ${item.highlight ? "text-emerald-600" : "text-foreground"}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LTV OVER TIME CHART */}
            {results.pmiRequired && results.ltvCurve.length > 0 && (
              <PmiLtvChart
                ltvCurve={results.ltvCurve}
                ltvCurveAccel={results.ltvCurveAccel}
                ltvCurveAppreciation={results.ltvCurveAppreciation}
                pmiCancelMonth={results.pmiCancelMonth}
                pmiCancelDate={results.pmiCancelDate}
                hasExtra={calcInputs.extraMonthly > 0 || calcInputs.oneTimeExtra > 0 || calcInputs.annualExtra > 0}
                hasAppreciation={calcInputs.appreciationRate > 0}
              />
            )}

            {/* CANCEL PMI EARLY */}
            {results.pmiRequired && calcInputs.loanType === "conventional" && calcInputs.propertyUse === "primary" && (
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowCancelEarly(o => !o)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-foreground hover:bg-secondary/20 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span style={{ width: 32, height: 32, background: "#EBF3FF", borderRadius: 8, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <i className="ti ti-scissors" style={{ fontSize: 18, color: "#2563EB" }} />
                    </span>
                    Cancel PMI Early — What-If Calculator
                  </span>
                  <i className={`ti ${showCancelEarly ? "ti-chevron-up" : "ti-chevron-down"}`} style={{ fontSize: 16, color: "#6B7280" }} />
                </button>
                {showCancelEarly && (() => {
                  const earlyExtra = readCalculatorNumber(cancelEarlyExtra);
                  const earlyValid = Number.isFinite(earlyExtra) && earlyExtra >= 0 && earlyExtra <= 2000;
                  const earlyInputs = { ...calcInputs, extraMonthly: calcInputs.extraMonthly + earlyExtra };
                  const earlyRes = earlyValid ? calculatePmi(earlyInputs) : results;
                  const monthsSaved = Math.max(0, results.pmiCancelMonth - earlyRes.pmiCancelMonth);
                  const pmiSaved = Math.max(0, results.totalPmiCost - earlyRes.totalPmiCost);
                  return (
                    <div className="px-4 pb-4 border-t border-border pt-3 flex flex-col gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-foreground">Extra Monthly Principal ($/mo)</label>
                        <div className="flex gap-3 items-center">
                          <input
                            type="range" min="0" max="2000" step="50"
                            value={cancelEarlyExtra}
                            onChange={e => setCancelEarlyExtra(e.target.value)}
                            className="flex-1 accent-primary"
                          />
                          <input
                            type="number" min="0" max="2000"
                            value={cancelEarlyExtra}
                            onChange={e => setCancelEarlyExtra(e.target.value)}
                            className="w-20 h-8 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                        {!earlyValid && <p role="alert" className="text-xs text-destructive">Enter an additional payment from $0 to $2,000.</p>}
                      </div>
                      {earlyValid && <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
                        {[
                          { label: "New PMI End", value: earlyRes.pmiCancelDate },
                          { label: "Months Saved", value: `${monthsSaved} mo` },
                          { label: "PMI Cost Saved", value: `$${fmtInt(pmiSaved)}` },
                        ].map(item => (
                          <div key={item.label} className="flex flex-col p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{item.label}</span>
                            <span className="text-sm font-extrabold text-emerald-600">{item.value}</span>
                          </div>
                        ))}
                      </div>}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* DONUT CHART */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl border border-border bg-card">
              <div className="shrink-0">
                {mounted && pieData.length > 0 ? (
                  <div className="w-[160px] h-[160px] relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <RPie>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={44} outerRadius={66} paddingAngle={2} dataKey="value">
                          {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip formatter={(v: any) => [`$${fmt(v)}`, ""]} />
                      </RPie>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[10px] uppercase font-bold text-muted-foreground">Total{freqSuffix}</span>
                      <span className="text-base font-extrabold text-foreground">${fmtInt(results.periodicTotal)}</span>
                    </div>
                  </div>
                ) : <div className="w-[160px] h-[160px] flex items-center justify-center text-muted-foreground text-xs">Loading chart...</div>}
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <h4 className="text-[11px] font-bold uppercase text-muted-foreground tracking-wider flex items-center gap-2">
                  <span style={{ width: 28, height: 28, background: "#EBF3FF", borderRadius: 6, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <i className="ti ti-chart-donut" style={{ fontSize: 16, color: "#2563EB" }} />
                  </span>
                  {freqLabel} Payment Split
                </h4>
                {pieDataWithPcts.map(item => {
                  return (
                    <div key={item.name} className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="font-semibold text-muted-foreground">{item.name}</span>
                      </div>
                      <span className="font-bold text-foreground">${fmt(item.value)} ({item.pct.toFixed(1)}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>


            {/* INTEREST SAVED STATS (From Extra Payments) */}
            {(results.interestSaved > 0 || results.pmiMonthsSaved > 0) && (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                {results.interestSaved > 0 && (
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Interest Saved</span>
                    <span className="text-lg font-extrabold text-emerald-600">${fmtInt(results.interestSaved)}</span>
                    <span className="text-[10px] text-muted-foreground">vs no extra payments</span>
                  </div>
                )}
                {results.pmiMonthsSaved > 0 && (
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex flex-col">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">PMI Months Saved</span>
                    <span className="text-lg font-extrabold text-emerald-600">{results.pmiMonthsSaved} mo</span>
                    <span className="text-[10px] text-muted-foreground">vs no extra payments</span>
                  </div>
                )}
              </div>
            )}

            {/* INTEREST SAVED STATS (From Frequency) */}
            {(results.interestSavedVsMonthly > 0 || results.payoffMonthsSavedVsMonthly > 0) && (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex flex-col">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Interest Saved</span>
                  <span className="text-lg font-extrabold text-blue-600">${fmtInt(results.interestSavedVsMonthly)}</span>
                  <span className="text-[10px] text-muted-foreground">vs monthly payments</span>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex flex-col">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Time Saved</span>
                  <span className="text-lg font-extrabold text-blue-600">{Math.floor(results.payoffMonthsSavedVsMonthly / 12)}y {results.payoffMonthsSavedVsMonthly % 12}m</span>
                  <span className="text-[10px] text-muted-foreground">vs monthly payments</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* DOWN PAYMENT COMPARISON */}
        {calcInputs.loanType === "conventional" && calcInputs.homeValue > 0 && (
          <div className="mt-6">
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setShowDpComparison(o => !o)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-foreground hover:bg-secondary/20 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span style={{ width: 32, height: 32, background: "#EBF3FF", borderRadius: 8, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <i className="ti ti-chart-bar" style={{ fontSize: 18, color: "#2563EB" }} />
                  </span>
                  Down Payment Comparison
                </span>
                <i className={`ti ${showDpComparison ? "ti-chevron-up" : "ti-chevron-down"}`} style={{ fontSize: 16, color: "#6B7280" }} />
              </button>
              {showDpComparison && (() => {
                const dpOptions = [5, 10, 15, 20];
                const currentDpPct = Math.round(calcInputs.dpMode === "percent" ? calcInputs.dpPct : (calcInputs.dpAmt / calcInputs.homeValue * 100));
                return (
                  <div className="overflow-x-auto border-t border-border">
                    <table className="w-full text-sm text-left border-collapse">
                      <thead>
                        <tr className="bg-secondary/40 border-b border-border text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          <th className="p-2.5 pl-4">Metric</th>
                          {dpOptions.map(dp => (
                            <th key={dp} className={`p-2.5 text-right ${Math.abs(currentDpPct - dp) <= 2 ? "text-primary" : ""}`}>{dp}% Down</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {(() => {
                          const cols = dpOptions.map(dp => {
                            const dpAmt = calcInputs.homeValue * dp / 100;
                            const res = calculatePmi({ ...calcInputs, dpMode: "amount", dpAmt, dpPct: dp });
                            return { dp, dpAmt, res };
                          });
                          const rows2 = [
                            { label: "Down Payment", fmt2: (c: typeof cols[0]) => `$${fmtInt(c.dpAmt)}` },
                            { label: "Loan Amount", fmt2: (c: typeof cols[0]) => `$${fmtInt(c.res.loanAmount)}` },
                            { label: "Monthly PMI", fmt2: (c: typeof cols[0]) => c.dp >= 20 ? "$0.00" : `$${fmt(c.res.monthlyPmi)}` },
                            { label: "Total PMI Paid", fmt2: (c: typeof cols[0]) => c.dp >= 20 ? "$0" : `$${fmtInt(c.res.totalPmiCost)}` },
                            { label: "PMI End Date", fmt2: (c: typeof cols[0]) => c.dp >= 20 ? "No PMI" : c.res.pmiCancelDate },
                            { label: "Monthly Payment", fmt2: (c: typeof cols[0]) => `$${fmt(c.res.totalMonthly)}` },
                          ];
                          return rows2.map(row => (
                            <tr key={row.label} className="hover:bg-secondary/10 transition-colors">
                              <td className="p-2.5 pl-4 font-semibold text-muted-foreground">{row.label}</td>
                              {cols.map(col => (
                                <td key={col.dp} className={`p-2.5 text-right font-medium ${
                                  Math.abs(currentDpPct - col.dp) <= 2 ? "text-primary font-bold bg-primary/5" : ""
                                } ${col.dp >= 20 && row.label === "PMI End Date" ? "text-emerald-600 font-bold" : ""}`}>
                                  {row.fmt2(col)}
                                </td>
                              ))}
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* AMORTIZATION TABLE */}
        {results.amortizationRows.length > 0 && (
          <div className="mt-4">
            <PmiAmortizationTable
              rows={results.amortizationRows}
              isFha={calcInputs.loanType === "fha"}
              isUsda={calcInputs.loanType === "usda"}
              loanType={calcInputs.loanType}
            />
          </div>
        )}

        <PopularCalculators exclude="/calculator/pmi-calculator" />
      </div>
    </>
  );
};

export default PmiCalculator;
