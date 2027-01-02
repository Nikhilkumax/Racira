"use client";
import { useState } from "react";
import { amortize, pmt, totalInterest } from "@/lib/auto/autoFinance";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { RotateCcw, Calculator, ChevronDown, ChevronUp, Printer } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface CommercialLoanResult {
  termYears: number;
  monthlyPayment: number;
  annualDebtService: number;
  dscr: number;
  ltv: number;
  balloonPayment: number;
  totalInterest: number;
  chartData: { name: string; NOICashFlow: number; DebtService: number }[];
  breakdown: { label: string; value: string }[];
  summaryStats: { label: string; value: string }[];
}

export function calcCommercialLoan(propertyValue: number, principal: number, rate: number, amortYears: number, termYears: number, annualNOI: number): CommercialLoanResult | null {
  if (![propertyValue, principal].every(value => Number.isFinite(value) && value >= 0.01 && value <= 1e10) ||
      !Number.isFinite(annualNOI) || Math.abs(annualNOI) > 1e10 ||
      !Number.isFinite(rate) || rate < 0 || rate > 100 ||
      !Number.isInteger(amortYears) || !Number.isInteger(termYears) ||
      amortYears < 1 || amortYears > 50 || termYears < 1 || termYears > amortYears) return null;
  const ltv = principal / propertyValue * 100;
  const monthlyPayment = pmt(principal, rate, amortYears);
  const annualDebtService = monthlyPayment * 12;
  const dscr = annualNOI / annualDebtService;
  const throughMaturity = amortize(principal, rate, amortYears).slice(0, termYears * 12);
  const balloonPayment = throughMaturity.at(-1)?.balance ?? 0;
  const interestPaid = totalInterest(throughMaturity);

  const chartData = [
    { name: "Annual Cash Flow", NOICashFlow: annualNOI, DebtService: annualDebtService }
  ];

  const breakdown = [
    { label: "Property Value", value: `$${propertyValue.toLocaleString()}` },
    { label: "Loan Amount", value: `$${principal.toLocaleString()}` },
    { label: "Loan-to-Value (LTV)", value: `${ltv.toFixed(2)}%` },
    { label: "Annual Net Operating Income", value: `$${annualNOI.toLocaleString()}` },
    { label: "Annual Debt Service", value: `$${annualDebtService.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: "Debt Service Coverage Ratio", value: `${dscr.toFixed(2)}x` },
    { label: "Total Interest Paid (Over Term)", value: `$${interestPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: "Additional balloon after regular payment", value: `$${balloonPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
  ];

  const summaryStats = [
    { label: "Monthly Payment", value: `$${monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    { label: "DSCR", value: `${dscr.toFixed(2)}x` },
    { label: "LTV", value: `${ltv.toFixed(1)}%` },
    { label: "Balloon Payment", value: `$${balloonPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: "Total Interest", value: `$${interestPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
    { label: "Net Cash Flow (Monthly)", value: `$${((annualNOI - annualDebtService) / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
  ];

  return { termYears, monthlyPayment, annualDebtService, dscr, ltv, balloonPayment, totalInterest: interestPaid, chartData, breakdown, summaryStats };
}

const DEFAULTS = { propertyValue: "1500000", loanAmount: "1000000", rate: "7.5", amortYears: "25", termYears: "10", noi: "125000" };

export default function CommercialLoanCalculator() {
  const [propertyValue, setPropertyValue] = useState(DEFAULTS.propertyValue);
  const [loanAmount, setLoanAmount] = useState(DEFAULTS.loanAmount);
  const [rate, setRate] = useState(DEFAULTS.rate);
  const [amortYears, setAmortYears] = useState(DEFAULTS.amortYears);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [termYears, setTermYears] = useState(DEFAULTS.termYears);
  const [noi, setNoi] = useState(DEFAULTS.noi);

  const [result, setResult] = useState<CommercialLoanResult | null>(() => calcCommercialLoan(1500000, 1000000, 7.5, 25, 10, 125000));

  const calculate = () => setResult(calcCommercialLoan(
    readCalculatorNumber(propertyValue), readCalculatorNumber(loanAmount), readCalculatorNumber(rate), readCalculatorNumber(amortYears), readCalculatorNumber(termYears), readCalculatorNumber(noi)
  ));

  const reset = () => {
    setPropertyValue(DEFAULTS.propertyValue); setLoanAmount(DEFAULTS.loanAmount); setRate(DEFAULTS.rate); setAmortYears(DEFAULTS.amortYears);
    setTermYears(DEFAULTS.termYears); setNoi(DEFAULTS.noi); setShowAdvanced(false);
    setResult(calcCommercialLoan(1500000, 1000000, 7.5, 25, 10, 125000));
  };


  const inp = "flex items-center rounded-md border border-input bg-background h-10 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20";
  const ci = "w-full min-w-0 h-full px-3 text-base bg-transparent outline-none border-none text-foreground";


  return (
    <>
      <div className="racira-page-container py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          <div className="card-calculator flex flex-col gap-4 !p-5 border border-border bg-card shadow-sm">
            <div><label className="text-sm font-medium mb-1.5 block">Property Value</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input type="number" value={propertyValue} onChange={e => setPropertyValue(e.target.value)} className={ci} /></div></div>
            <div><label className="text-sm font-medium mb-1.5 block">Loan Amount</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} className={ci} /></div></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1.5 block">Interest Rate</label><div className={inp}><input type="number" value={rate} onChange={e => setRate(e.target.value)} step={0.1} className={ci} /><span className="pr-3 text-muted-foreground">%</span></div></div>
              <div><label className="text-sm font-medium mb-1.5 block">Amortization (Yrs)</label><div className={inp}><input type="number" value={amortYears} onChange={e => setAmortYears(e.target.value)} className={ci} /></div></div>
            </div>

            <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-sm font-medium text-primary flex items-center gap-1 mt-2 hover:underline">
              Advanced Options {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showAdvanced && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border border-border mt-1">
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold col-span-2">Underwriting Details</div>
                <div><label className="text-sm font-medium mb-1.5 block">Loan Term (Yrs)</label><div className={inp}><input type="number" value={termYears} onChange={e => setTermYears(e.target.value)} className={ci} /></div></div>
                <div><label className="text-sm font-medium mb-1.5 block">Annual NOI</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input type="number" value={noi} onChange={e => setNoi(e.target.value)} className={ci} /></div></div>
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <button onClick={calculate} className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all shadow-sm">Calculate</button>
              <button onClick={reset} className="w-10 h-10 rounded-md border border-border bg-background hover:bg-secondary flex items-center justify-center"><RotateCcw className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {!result && <p role="alert">Use positive loan and property values, a rate from 0% to 100% and a maturity no longer than the amortization period.</p>}
            {result && <CopyCalculatorResult text={`Monthly payment: $${result.monthlyPayment.toFixed(2)}; additional balloon: $${result.balloonPayment.toFixed(2)}`} />}
            {result && (<>
              <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                <div className="flex justify-end absolute top-3 right-3">
                  <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus:outline-none">
                    <Printer className="h-3.5 w-3.5" /> Print
                  </button>
                </div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Estimated Monthly Payment</div>
                <div className="text-4xl font-bold text-primary">${result.monthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                <div className="text-sm text-muted-foreground mt-1">Additional balloon after year {result.termYears}: ${result.balloonPayment.toLocaleString("en-US", { maximumFractionDigits: 2 })}</div>
              </div>
              <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3">
                {[["DSCR", `${result.dscr.toFixed(2)}x`], ["LTV", `${result.ltv.toFixed(1)}%`], ["Total Interest", `$${result.totalInterest.toLocaleString("en-US", { maximumFractionDigits: 0 })}`]].map(([l, v], i) => (
                  <div key={i} className={`p-4 text-center ${i > 0 ? "border-l border-border" : ""}`}><div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">{l}</div><div className={`text-base font-bold ${l === "DSCR" && result.dscr >= 1.25 ? "text-emerald-600" : l === "DSCR" ? "text-red-600" : ""}`}>{v}</div></div>
                ))}
              </div>
              <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                <h3 className="text-base font-bold mb-4">Loan Breakdown</h3>
                <table className="w-full text-base"><tbody>{result.breakdown.map((r, i) => (<tr key={i} className={`border-b border-border/50 last:border-0 ${r.label.includes("Balloon Payment") ? "font-bold text-primary border-t-2 border-border" : ""}`}><td className="py-2.5 text-muted-foreground">{r.label}</td><td className="py-2.5 text-right font-semibold">{r.value}</td></tr>))}</tbody></table>
              </div>
              <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                <h3 className="text-base font-bold mb-4">Income vs Debt Service (Annual)</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={result.chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tickFormatter={(v) => `$${(v/1000)}k`} />
                    <YAxis dataKey="name" type="category" hide />
                    <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                    <Legend />
                    <Bar dataKey="NOICashFlow" name="Net Operating Income" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={40} />
                    <Bar dataKey="DebtService" name="Annual Debt Service" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-muted/30 rounded-lg p-5">
                <h3 className="text-base font-bold mb-4">Summary Statistics</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-base">{result.summaryStats.map((s, i) => (<div key={i} className="flex justify-between"><span className="text-muted-foreground">{s.label}:</span><span className="font-semibold">{s.value}</span></div>))}</div>
              </div>
            </>)}
          </div>
        </div>
        <PopularCalculators exclude="/calculator/commercial-loan-calculator" />
      </div>
    </>
  );
}
