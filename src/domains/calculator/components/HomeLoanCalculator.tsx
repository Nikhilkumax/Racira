"use client";

import { useState, useRef, useEffect } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import AmortizationTable, { type AmortRow } from "@/domains/calculator/components/ui/AmortizationTable";
import { ChevronDown, Printer, RotateCcw, Calculator, Home } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { calculateHomeLoan, type HomeLoanInputs, type HomeLoanResults } from "./homeLoanLogic";

// 3. DEFAULTS Object
const DEFAULTS = {
  propertyPrice: "350000",
  downPaymentPct: "20",
  downPaymentAmt: "70000",
  dpMode: "percent" as "percent" | "amount",
  interestRate: "6.8",
  loanTerm: "30",
  annualPropertyTax: "4200",
  annualInsurance: "1400",
  monthlyHoa: "0"
};

// Custom Tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-2.5 rounded-lg shadow-md text-xs font-semibold text-foreground">
        <p className="font-bold text-muted-foreground mb-0.5">{payload[0].name}</p>
        <p className="text-primary font-extrabold text-sm">${payload[0].value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo</p>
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

export default function HomeLoanCalculator() {
  // 4. Component State
  const [propertyPrice, setPropertyPrice] = useState(DEFAULTS.propertyPrice);
  const [downPaymentPct, setDownPaymentPct] = useState(DEFAULTS.downPaymentPct);
  const [downPaymentAmt, setDownPaymentAmt] = useState(DEFAULTS.downPaymentAmt);
  const [dpMode, setDpMode] = useState<"percent" | "amount">(DEFAULTS.dpMode);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [loanTerm, setLoanTerm] = useState(DEFAULTS.loanTerm);
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [annualPropertyTax, setAnnualPropertyTax] = useState(DEFAULTS.annualPropertyTax);
  const [annualInsurance, setAnnualInsurance] = useState(DEFAULTS.annualInsurance);
  const [monthlyHoa, setMonthlyHoa] = useState(DEFAULTS.monthlyHoa);

  const [results, setResults] = useState<HomeLoanResults | null>(() => calculateHomeLoan({
    propertyPrice: readCalculatorNumber(DEFAULTS.propertyPrice),
    downPaymentPct: readCalculatorNumber(DEFAULTS.downPaymentPct),
    downPaymentAmt: readCalculatorNumber(DEFAULTS.downPaymentAmt),
    dpMode: DEFAULTS.dpMode,
    interestRate: readCalculatorNumber(DEFAULTS.interestRate),
    loanTerm: readCalculatorNumber(DEFAULTS.loanTerm),
    annualPropertyTax: readCalculatorNumber(DEFAULTS.annualPropertyTax),
    annualInsurance: readCalculatorNumber(DEFAULTS.annualInsurance),
    monthlyHoa: readCalculatorNumber(DEFAULTS.monthlyHoa),
  }));
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<"yearly" | "monthly">("yearly");
  const printRef = useRef<HTMLDivElement>(null);

  const handleCalculate = () => {
    const inputs: HomeLoanInputs = {
      propertyPrice: readCalculatorNumber(propertyPrice),
      downPaymentPct: readCalculatorNumber(downPaymentPct),
      downPaymentAmt: readCalculatorNumber(downPaymentAmt),
      dpMode,
      interestRate: readCalculatorNumber(interestRate),
      loanTerm: readCalculatorNumber(loanTerm),
      annualPropertyTax: readCalculatorNumber(annualPropertyTax),
      annualInsurance: readCalculatorNumber(annualInsurance),
      monthlyHoa: readCalculatorNumber(monthlyHoa),
    };
    setResults(calculateHomeLoan(inputs));
  };

  const handleReset = () => {
    setPropertyPrice(DEFAULTS.propertyPrice);
    setDownPaymentPct(DEFAULTS.downPaymentPct);
    setDownPaymentAmt(DEFAULTS.downPaymentAmt);
    setDpMode(DEFAULTS.dpMode);
    setInterestRate(DEFAULTS.interestRate);
    setLoanTerm(DEFAULTS.loanTerm);
    setAnnualPropertyTax(DEFAULTS.annualPropertyTax);
    setAnnualInsurance(DEFAULTS.annualInsurance);
    setMonthlyHoa(DEFAULTS.monthlyHoa);
    setShowAdvanced(false);
    setViewMode("yearly");
    
    setResults(calculateHomeLoan({
      propertyPrice: readCalculatorNumber(DEFAULTS.propertyPrice),
      downPaymentPct: readCalculatorNumber(DEFAULTS.downPaymentPct),
      downPaymentAmt: readCalculatorNumber(DEFAULTS.downPaymentAmt),
      dpMode: DEFAULTS.dpMode,
      interestRate: readCalculatorNumber(DEFAULTS.interestRate),
      loanTerm: readCalculatorNumber(DEFAULTS.loanTerm),
      annualPropertyTax: readCalculatorNumber(DEFAULTS.annualPropertyTax),
      annualInsurance: readCalculatorNumber(DEFAULTS.annualInsurance),
      monthlyHoa: readCalculatorNumber(DEFAULTS.monthlyHoa),
    }));
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const handlePriceChange = (val: string) => {
    setPropertyPrice(val);
    const p = readCalculatorNumber(val);
    if (dpMode === "percent") {
      const pct = readCalculatorNumber(downPaymentPct);
      setDownPaymentAmt(p > 0 ? String(Math.round(p * pct / 100)) : "0");
    } else {
      const amt = readCalculatorNumber(downPaymentAmt);
      setDownPaymentPct(p > 0 ? String(((amt / p) * 100).toFixed(1)) : "0");
    }
  };

  const handleDpChange = (val: string) => {
    const p = readCalculatorNumber(propertyPrice);
    if (dpMode === "percent") {
      setDownPaymentPct(val);
      setDownPaymentAmt(p > 0 ? String(Math.round(p * (readCalculatorNumber(val)) / 100)) : "0");
    } else {
      setDownPaymentAmt(val);
      setDownPaymentPct(p > 0 ? String((((readCalculatorNumber(val)) / p) * 100).toFixed(1)) : "0");
    }
  };

  const handlePrint = () => {
    if (!printRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Home Loan Estimate</title><style>body{font-family:system-ui;padding:2rem}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid #ddd;padding:8px;text-align:right}th{background:#f5f5f5;text-align:left}</style></head><body>`);
    w.document.write(printRef.current.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.print();
  };


  return (
    <>
      <div className="racira-page-container py-4">

        {/* Desktop Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          
          {/* LEFT 460px: Inputs */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">
            
            <CompactInput id="price" label="Property Price" value={propertyPrice} onChange={handlePriceChange} prefix="$" />
            
            <div className="flex flex-col">
              <label htmlFor="down-payment" className="flex items-center text-sm font-semibold text-foreground mb-1.5">Down Payment</label>
              <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                {dpMode === "amount" && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">$</span>}
                <input
                  id="down-payment" type="number"
                  value={dpMode === "percent" ? downPaymentPct : downPaymentAmt}
                  onChange={(e) => handleDpChange(e.target.value)}
                  className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
                />
                <div className="flex border-l border-input h-full shrink-0">
                  <button type="button" onClick={() => setDpMode("percent")} className={`px-3 text-sm font-bold transition-colors border-r border-input ${dpMode === "percent" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>%</button>
                  <button type="button" onClick={() => setDpMode("amount")} className={`px-3 text-sm font-bold transition-colors ${dpMode === "amount" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>$</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="rate" label="Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />
              <CompactInput id="term" label="Loan Term" value={loanTerm} onChange={setLoanTerm} suffix="years" />
            </div>

            <div>
              <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none">
                Advanced Options <ChevronDown className={`h-3 w-3 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>
              {showAdvanced && (
                <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold col-span-2">Housing Costs</div>
                  <CompactInput id="tax" label="Property Tax / Year" value={annualPropertyTax} onChange={setAnnualPropertyTax} prefix="$" />
                  <CompactInput id="ins" label="Home Insurance / Year" value={annualInsurance} onChange={setAnnualInsurance} prefix="$" />
                  <CompactInput id="hoa" label="HOA Fees / Month" value={monthlyHoa} onChange={setMonthlyHoa} prefix="$" />
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-2">
              <button type="button" onClick={handleCalculate} className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm">Calculate</button>
              <button type="button" onClick={handleReset} className="w-12 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground h-10 transition-colors flex items-center justify-center focus:outline-none" aria-label="Reset">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* RIGHT fluid: Results */}
          <div className="flex min-w-0 flex-col gap-4">
            {!results && <p role="alert" className="text-destructive">Enter a positive price, a down payment up to the price, a term from 1 to 50 whole years and non-negative costs and interest.</p>}
            {results && <CopyCalculatorResult text={`Monthly principal and interest: $${results.monthlyPI.toFixed(2)}; modeled monthly housing cost: $${results.totalMonthlyPayment.toFixed(2)}`} />}
            {results && (
              <div ref={printRef} className="flex min-w-0 flex-col gap-4">
                
                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <button onClick={handlePrint} className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors print:hidden" aria-label="Print Results">
                    <Printer className="h-4 w-4" />
                  </button>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Estimated Monthly Payment</div>
                  <div className="text-4xl font-extrabold text-foreground tracking-tight [overflow-wrap:anywhere]">${results.totalMonthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="text-sm text-muted-foreground mt-1 font-medium">Principal, interest and entered carrying costs</div>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3">
                  <div className="p-4 text-center">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Loan Amount</div>
                    <div className="text-lg font-bold">${results.loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Interest</div>
                    <div className="text-lg font-bold text-amber-600">${results.totalInterestPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Payoff Year</div>
                    <div className="text-lg font-bold text-emerald-600">{results.monthlyRows.length === 0 ? "No loan" : results.payoffYear}</div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  {/* 3. Breakdown Table */}
                  <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                    <h3 className="text-base font-bold mb-4">Payment Breakdown</h3>
                    <table className="w-full text-base">
                      <thead>
                        <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                          <th className="pb-2 font-medium">Category</th>
                          <th className="pb-2 font-medium text-right">Monthly</th>
                          <th className="pb-2 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.breakdown.map((row, i) => (
                          <tr key={i} className={`border-b border-border/50 last:border-0 ${row.isTotal ? "font-bold border-t-2 border-border" : ""}`}>
                            <td className="py-2.5">
                              <span className="flex items-center gap-2">
                                {!row.isTotal && <span className={`w-2.5 h-2.5 rounded-full bg-current ${row.colorClass}`} />}
                                {row.label}
                              </span>
                            </td>
                            <td className="py-2.5 text-right">{row.monthly}</td>
                            <td className="py-2.5 text-right">{row.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 4. Chart */}
                  <div className="card-calculator !p-5 border border-border bg-card flex flex-col justify-center items-center h-full min-h-[280px]">
                    <h3 className="text-base font-bold mb-2 w-full text-left">Monthly Distribution</h3>
                    {mounted && (<ResponsiveContainer width="100%" height={200}>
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
                    </ResponsiveContainer>)}
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-2 w-full">
                      {results.chartData.map((d, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                          <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }}></span>
                          {d.name} ({((d.value / results.totalMonthlyPayment) * 100).toFixed(1)}%)
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. Summary Statistics */}
                <div className="bg-muted/30 border border-border rounded-lg p-5">
                  <h3 className="text-base font-bold mb-4">Loan Summary</h3>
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
                      <button onClick={() => setViewMode("monthly")} className={`px-3 text-xs font-semibold transition-colors ${viewMode === "monthly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>Monthly</button>
                      <button onClick={() => setViewMode("yearly")} className={`px-3 text-xs font-semibold transition-colors border-l border-input ${viewMode === "yearly" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"}`}>Yearly</button>
                    </div>
                  </div>
                  <AmortizationTable rows={viewMode === "yearly" ? results.yearlyRows : results.monthlyRows} yearly={viewMode === "yearly"} />
                </div>

              </div>
            )}
          </div>
        </div>

        {/* SEO CONTENT (1500+ words, 8 sections) */}
        <PopularCalculators exclude="/calculator/home-loan-calculator" />
      </div>
    </>
  );
}
