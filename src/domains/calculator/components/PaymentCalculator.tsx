"use client";

import { useState, useRef, useEffect } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import AmortizationTable, { type AmortRow } from "@/domains/calculator/components/ui/AmortizationTable";
import { ChevronDown, Printer, RotateCcw, Calculator } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

// 1. TypeScript Interfaces
interface PaymentInputs {
  loanAmount: number;
  annualInterestRate: number;
  loanTermYears: number;
  paymentFrequency: number; // Payments per year (12, 26, 52, etc)
}

interface PaymentResults {
  loanAmount: number;
  frequencyLabel: string;
  recurringPayment: number;
  totalInterestPaid: number;
  totalPayback: number;
  totalNumberOfPayments: number;
  annualPaymentCost: number;
  effectiveAPR: number;
  chartData: { name: string; value: number; color: string }[];
  summaryStats: { label: string; value: string }[];
  breakdown: { label: string; amount: string; isTotal?: boolean; colorClass?: string }[];
  scheduleRows: AmortRow[]; // Renamed from monthlyRows as it could be weekly
  yearlyRows: AmortRow[];
}

// 2. Pure Calculation Function
export const calculatePayment = (inputs: PaymentInputs): PaymentResults | null => {
  const {
    loanAmount,
    annualInterestRate,
    loanTermYears,
    paymentFrequency
  } = inputs;

  if (!Number.isFinite(loanAmount) || loanAmount < 0.01 || loanAmount > 1e9 ||
      !Number.isFinite(annualInterestRate) || annualInterestRate < 0 || annualInterestRate > 100 ||
      ![1, 4, 12, 26, 52].includes(paymentFrequency) || !Number.isFinite(loanTermYears) ||
      loanTermYears <= 0 || loanTermYears > 50) return null;
  const exactPeriods = loanTermYears * paymentFrequency;
  const totalNumberOfPayments = Math.round(exactPeriods);
  if (totalNumberOfPayments < 1 || Math.abs(totalNumberOfPayments - exactPeriods) > 1e-8) return null;
  const ratePerPeriod = annualInterestRate / 100 / paymentFrequency;
  const logFactor = Math.log1p(ratePerPeriod);
  const recurringPayment = ratePerPeriod === 0 ? loanAmount / totalNumberOfPayments
    : loanAmount * ratePerPeriod / -Math.expm1(-totalNumberOfPayments * logFactor);
  const annualPaymentCost = recurringPayment * paymentFrequency;
  const effectiveAPR = Math.expm1(paymentFrequency * logFactor) * 100;

  // Generate Schedule
  let balance = loanAmount;
  const scheduleRows: AmortRow[] = [];
  let currentYearInterest = 0;
  let currentYearPrincipal = 0;
  let currentYearPayment = 0;
  const yearlyRows: AmortRow[] = [];

  for (let p = 1; p <= totalNumberOfPayments && balance > 0; p++) {
    const interest = balance * ratePerPeriod;
    let principal = recurringPayment - interest;

    if (p === totalNumberOfPayments || principal > balance) {
      principal = balance;
    }

    balance -= principal;

    scheduleRows.push({
      period: p,
      payment: interest + principal,
      principal,
      interest,
      balance: Math.max(0, balance)
    });

    currentYearInterest += interest;
    currentYearPrincipal += principal;
    currentYearPayment += (interest + principal);

    if (p % paymentFrequency === 0 || p === totalNumberOfPayments) {
       yearlyRows.push({
         period: Math.ceil(p / paymentFrequency),
         payment: currentYearPayment,
         principal: currentYearPrincipal,
         interest: currentYearInterest,
         balance: Math.max(0, balance)
       });
       currentYearInterest = 0;
       currentYearPrincipal = 0;
       currentYearPayment = 0;
    }
  }

  const totalPayback = scheduleRows.reduce((sum, row) => sum + row.payment, 0);
  const totalInterestPaid = scheduleRows.reduce((sum, row) => sum + row.interest, 0);

  const chartData = [
    { name: "Principal Debt", value: loanAmount, color: "hsl(var(--primary))" },
    { name: "Total Interest", value: totalInterestPaid, color: "#f59e0b" },
  ].filter(d => d.value > 0);

  let freqLabel = "Monthly";
  if (paymentFrequency === 52) freqLabel = "Weekly";
  if (paymentFrequency === 26) freqLabel = "Bi-Weekly";
  if (paymentFrequency === 4) freqLabel = "Quarterly";
  if (paymentFrequency === 1) freqLabel = "Annually";

  const summaryStats = [
    { label: "Loan Amount", value: `$${loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Nominal Interest Rate", value: `${annualInterestRate.toFixed(2)}%` },
    { label: "Effective Annual Rate (EAR)", value: `${effectiveAPR.toFixed(2)}%` },
    { label: "Payment Frequency", value: freqLabel },
    { label: "Total Number of Payments", value: `${totalNumberOfPayments}` },
    { label: "Annual Cash Flow Required", value: `$${annualPaymentCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}/yr` }
  ];

  const breakdown = [
    { label: "Original Principal", amount: `$${loanAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-primary" },
    { label: "Total Interest Paid", amount: `$${totalInterestPaid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-amber-500" },
    { label: "Total Cost of Financing", amount: `$${totalPayback.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, isTotal: true }
  ];

  return {
    loanAmount,
    frequencyLabel: freqLabel,
    recurringPayment,
    totalInterestPaid,
    totalPayback,
    totalNumberOfPayments,
    annualPaymentCost,
    effectiveAPR,
    chartData,
    summaryStats,
    breakdown,
    scheduleRows,
    yearlyRows
  };
};

// 3. DEFAULTS Object
const DEFAULTS = {
  loanAmount: "10000",
  annualInterestRate: "10",
  loanTermYears: "3",
  paymentFrequency: "12"
};

// Custom Chart Tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-2.5 rounded-lg shadow-md text-xs font-semibold text-foreground">
        <p className="font-bold text-muted-foreground mb-0.5">{payload[0].name}</p>
        <p className="font-extrabold text-sm" style={{ color: payload[0].payload.color }}>
          ${payload[0].value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

// Input Component
const CompactInput = ({ id, label, value, onChange, prefix, suffix, type = "number", ...props }: any) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1.5">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      {prefix && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{prefix}</span>}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
        {...props}
      />
      {suffix && <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">{suffix}</span>}
    </div>
  </div>
);

export default function PaymentCalculator() {
  // 4. Component State
  const [loanAmount, setLoanAmount] = useState(DEFAULTS.loanAmount);
  const [annualInterestRate, setAnnualInterestRate] = useState(DEFAULTS.annualInterestRate);
  const [loanTermYears, setLoanTermYears] = useState(DEFAULTS.loanTermYears);
  const [paymentFrequency, setPaymentFrequency] = useState(DEFAULTS.paymentFrequency);

  const [results, setResults] = useState<PaymentResults | null>(null);
  const [viewMode, setViewMode] = useState<"yearly" | "detailed">("yearly");
  const printRef = useRef<HTMLDivElement>(null);

  const handleCalculate = () => {
    const inputs: PaymentInputs = {
      loanAmount: readCalculatorNumber(loanAmount),
      annualInterestRate: readCalculatorNumber(annualInterestRate),
      loanTermYears: readCalculatorNumber(loanTermYears),
      paymentFrequency: readCalculatorNumber(paymentFrequency) || 12
    };
    setResults(calculatePayment(inputs));
  };

  const handleReset = () => {
    setLoanAmount(DEFAULTS.loanAmount);
    setAnnualInterestRate(DEFAULTS.annualInterestRate);
    setLoanTermYears(DEFAULTS.loanTermYears);
    setPaymentFrequency(DEFAULTS.paymentFrequency);

    setViewMode("yearly");
    setResults(calculatePayment({
      loanAmount: readCalculatorNumber(DEFAULTS.loanAmount),
      annualInterestRate: readCalculatorNumber(DEFAULTS.annualInterestRate),
      loanTermYears: readCalculatorNumber(DEFAULTS.loanTermYears),
      paymentFrequency: readCalculatorNumber(DEFAULTS.paymentFrequency)
    }));
  };

  useEffect(() => {
    handleCalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePrint = () => {
    if (!printRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Payment Estimate</title><style>body{font-family:system-ui;padding:2rem}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid #ddd;padding:8px;text-align:right}th{background:#f5f5f5;text-align:left}</style></head><body>`);
    w.document.write(printRef.current.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.print();
  };

  const getFreqLabel = (freq: string) => {
    if (freq === "52") return "Weekly";
    if (freq === "26") return "Bi-Weekly";
    if (freq === "12") return "Monthly";
    if (freq === "4") return "Quarterly";
    if (freq === "1") return "Annual";
    return "Recurring";
  };


  return (
    <>
      <div className="racira-page-container py-4">

        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">

          {/* LEFT 460px: Inputs */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="amt" label="Loan Amount" value={loanAmount} onChange={setLoanAmount} prefix="$" />
              <CompactInput id="rate" label="Annual Interest Rate" value={annualInterestRate} onChange={setAnnualInterestRate} suffix="%" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="term" label="Loan Term" value={loanTermYears} onChange={setLoanTermYears} suffix="years" />
              <div className="flex flex-col">
                <label htmlFor="freq-select" className="flex items-center text-sm font-semibold text-foreground mb-1.5">
                  Payment Frequency
                </label>
                <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                  <select
                    id="freq-select"
                    value={paymentFrequency}
                    onChange={(e) => setPaymentFrequency(e.target.value)}
                    className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none border-none text-foreground cursor-pointer"
                  >
                    <option value="52">Weekly (52/yr)</option>
                    <option value="26">Bi-Weekly (26/yr)</option>
                    <option value="12">Monthly (12/yr)</option>
                    <option value="4">Quarterly (4/yr)</option>
                    <option value="1">Annually (1/yr)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button type="button" onClick={handleCalculate} className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm">Calculate</button>
              <button type="button" onClick={handleReset} className="w-12 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground h-10 transition-colors flex items-center justify-center focus:outline-none" aria-label="Reset">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* RIGHT fluid: Results */}
          <div className="flex min-w-0 flex-col gap-4">
            {!results && <p role="alert">Use a positive amount, a rate from 0% to 100%, and a term from 1 payment to 50 years with whole payment periods.</p>}
            {results && <CopyCalculatorResult text={`${results.frequencyLabel} payment: $${results.recurringPayment.toFixed(2)}; interest: $${results.totalInterestPaid.toFixed(2)}`} />}
            {results && (
              <div ref={printRef} className="flex min-w-0 flex-col gap-4">

                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <button onClick={handlePrint} className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors print:hidden" aria-label="Print Results">
                    <Printer className="h-4 w-4" />
                  </button>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">{getFreqLabel(paymentFrequency)} Payment</div>
                  <div className="text-4xl font-extrabold text-foreground tracking-tight [overflow-wrap:anywhere]">${results.recurringPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="text-sm text-muted-foreground mt-1 font-medium">To be paid {results.totalNumberOfPayments} times.</div>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3">
                  <div className="p-4 text-center">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Loan</div>
                    <div className="text-lg font-bold">${results.loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Interest</div>
                    <div className="text-lg font-bold text-amber-600">${results.totalInterestPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Cost</div>
                    <div className="text-lg font-bold text-emerald-600">${results.totalPayback.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  {/* 3. Breakdown Table */}
                  <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                    <h3 className="text-base font-bold mb-4">Cost Distribution</h3>
                    <table className="w-full text-base">
                      <tbody>
                        {results.breakdown.map((row, i) => (
                          <tr key={i} className={`border-b border-border/50 last:border-0 ${row.isTotal ? "font-bold border-t-2 border-border" : ""}`}>
                            <td className="py-2.5">
                              <span className="flex items-center gap-2">
                                {!row.isTotal && <span className={`w-2.5 h-2.5 rounded-full bg-current ${row.colorClass}`} />}
                                {row.label}
                              </span>
                            </td>
                            <td className="py-2.5 text-right">{row.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 4. Chart */}
                  <div className="card-calculator !p-5 border border-border bg-card flex flex-col justify-center items-center h-full min-h-[280px]">
                    <h3 className="text-base font-bold mb-2 w-full text-left">Principal vs Interest</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <RechartsPieChart>
                        <Pie
                          data={results.chartData}
                          cx="50%" cy="50%"
                          innerRadius={60} outerRadius={85}
                          paddingAngle={2} dataKey="value"
                        >
                          {results.chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-2 w-full">
                      {results.chartData.map((d, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }}></span>
                          {d.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. Summary Statistics */}
                <div className="bg-muted/30 border border-border rounded-lg p-5">
                  <h3 className="text-base font-bold mb-4">Financial Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-base">
                    {results.summaryStats.map((stat, i) => (
                      <div key={i} className="flex justify-between items-center border-b border-border/40 pb-2 last:border-0 sm:[&:nth-last-child(1)]:border-0 sm:[&:nth-last-child(2)]:border-0">
                        <span className="text-muted-foreground">{stat.label}:</span>
                        <span className="font-semibold">{stat.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 card-calculator !p-5 border border-border bg-card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold">Amortization Schedule</h3>
                    <div className="flex rounded-md border border-input overflow-hidden h-8">
                      <button onClick={() => setViewMode("detailed")} className={`px-3 text-xs font-semibold transition-colors ${viewMode === "detailed" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>By Payment</button>
                      <button onClick={() => setViewMode("yearly")} className={`px-3 text-xs font-semibold transition-colors border-l border-input ${viewMode === "yearly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>Yearly Summary</button>
                    </div>
                  </div>
                  <AmortizationTable rows={viewMode === "yearly" ? results.yearlyRows : results.scheduleRows} yearly={viewMode === "yearly"} />
                </div>

              </div>
            )}
          </div>
        </div>

        {/* SEO CONTENT (1500+ words, 8 sections) */}
        <PopularCalculators exclude="/calculator/payment-calculator" />
      </div>
    </>
  );
}
