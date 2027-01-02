"use client";
import { useState, useEffect } from "react";
import { calculateAutoLoan } from "./autoLoanLogic";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { RotateCcw, Calculator, ChevronDown, ChevronUp } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface BoatLoanResult {
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  loanAmount: number;
  payoffDate: string;
  pieData: { name: string; value: number }[];
  breakdown: { label: string; value: string }[];
  summaryStats: { label: string; value: string }[];
}

export function calcBoatLoan(price: number, downPayment: number, tradeIn: number, rate: number, termYears: number, salesTax: number, fees: number, subtractTradeForSalesTax = false): BoatLoanResult | null {
  if (!Number.isInteger(termYears) || termYears < 1 || termYears > 30) return null;
  const loan = calculateAutoLoan({
    vehiclePrice: price, downPaymentAmt: downPayment, tradeInValue: tradeIn, amountOwedOnTradeIn: 0,
    interestRate: rate, loanTermMonths: termYears * 12, salesTaxRate: salesTax, subtractTradeForSalesTax,
    titleAndRegistrationFees: fees, otherDealerFees: 0, cashIncentives: 0, includeTaxAndFeesInLoan: true,
  });
  if (!loan) return null;
  const { monthlyPayment, totalInterestPaid: totalInterest, totalCostOfVehicle: totalCost,
    totalLoanAmount: loanAmount, totalSalesTax: taxAmount, payoffDate } = loan;

  const pieData = [
    { name: "Principal (Loan)", value: loanAmount },
    { name: "Total Interest", value: totalInterest },
  ];

  const breakdown = [
    { label: "Boat Price", value: `$${price.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Trade-In Value", value: `-$${tradeIn.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Down Payment", value: `-$${downPayment.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Sales Tax", value: `+$${taxAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Dealer/Registration Fees", value: `+$${fees.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Financed Amount", value: `$${loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Interest", value: `$${totalInterest.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total cash outlay", value: `$${totalCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
  ];

  const summaryStats = [
    { label: "Monthly Payment", value: `$${monthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    { label: "Loan Amount", value: `$${loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Interest", value: `$${totalInterest.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total cash outlay", value: `$${totalCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Payoff", value: payoffDate },
    { label: "Interest/Loan Ratio", value: loanAmount > 0 ? `${((totalInterest / loanAmount) * 100).toFixed(1)}%` : "0%" },
  ];

  return { monthlyPayment, totalInterest, totalCost, loanAmount, payoffDate, pieData, breakdown, summaryStats };
}

const DEFAULTS = { price: "45000", downPayment: "5000", tradeIn: "0", rate: "7.5", termYears: "10", salesTax: "6", fees: "500" };
const PIE_COLORS = ["#3b82f6", "#ef4444"]; 

export default function BoatLoanCalculator() {
  const [price, setPrice] = useState(DEFAULTS.price);
  const [downPayment, setDownPayment] = useState(DEFAULTS.downPayment);
  const [tradeIn, setTradeIn] = useState(DEFAULTS.tradeIn);
  const [rate, setRate] = useState(DEFAULTS.rate);
  const [termYears, setTermYears] = useState(DEFAULTS.termYears);
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [salesTax, setSalesTax] = useState(DEFAULTS.salesTax);
  const [subtractTradeForSalesTax, setSubtractTradeForSalesTax] = useState(false);
  const [fees, setFees] = useState(DEFAULTS.fees);
  
  const [result, setResult] = useState<BoatLoanResult | null>(() => calcBoatLoan(
    readCalculatorNumber(DEFAULTS.price), readCalculatorNumber(DEFAULTS.downPayment), readCalculatorNumber(DEFAULTS.tradeIn),
    readCalculatorNumber(DEFAULTS.rate), readCalculatorNumber(DEFAULTS.termYears), readCalculatorNumber(DEFAULTS.salesTax),
    readCalculatorNumber(DEFAULTS.fees)
  ));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const calculate = () => setResult(calcBoatLoan(
    readCalculatorNumber(price), readCalculatorNumber(downPayment), readCalculatorNumber(tradeIn), readCalculatorNumber(rate), readCalculatorNumber(termYears), readCalculatorNumber(salesTax), readCalculatorNumber(fees), subtractTradeForSalesTax
  ));
  
  const reset = () => { 
    setPrice(DEFAULTS.price); setDownPayment(DEFAULTS.downPayment); setTradeIn(DEFAULTS.tradeIn); setRate(DEFAULTS.rate); setTermYears(DEFAULTS.termYears);
    setSalesTax(DEFAULTS.salesTax); setFees(DEFAULTS.fees); setShowAdvanced(false);
    setSubtractTradeForSalesTax(false);
    setResult(calcBoatLoan(45000, 5000, 0, 7.5, 10, 6, 500)); 
  };
  
  const inp = "flex items-center rounded-md border border-input bg-background h-10 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20";
  const ci = "w-full min-w-0 h-full px-3 text-base bg-transparent outline-none border-none text-foreground";


  return (
    <>
      <div className="racira-page-container py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          <div className="card-calculator flex flex-col gap-4 !p-5 border border-border bg-card shadow-sm">
            <div><label htmlFor="boat-price" className="text-sm font-medium mb-1.5 block">Boat Price</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input id="boat-price" type="number" value={price} onChange={e => setPrice(e.target.value)} className={ci} /></div></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label htmlFor="boat-down-payment" className="text-sm font-medium mb-1.5 block">Down Payment</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input id="boat-down-payment" type="number" value={downPayment} onChange={e => setDownPayment(e.target.value)} className={ci} /></div></div>
              <div><label htmlFor="boat-trade-in" className="text-sm font-medium mb-1.5 block">Trade-In Value</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input id="boat-trade-in" type="number" value={tradeIn} onChange={e => setTradeIn(e.target.value)} className={ci} /></div></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label htmlFor="boat-rate" className="text-sm font-medium mb-1.5 block">Interest Rate</label><div className={inp}><input id="boat-rate" type="number" value={rate} onChange={e => setRate(e.target.value)} step={0.1} className={ci} /><span className="pr-3 text-muted-foreground">%</span></div></div>
              <div><label htmlFor="boat-term" className="text-sm font-medium mb-1.5 block">Loan Term (Years)</label><div className={inp}><input id="boat-term" type="number" value={termYears} onChange={e => setTermYears(e.target.value)} className={ci} /></div></div>
            </div>

            <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-sm font-medium text-primary flex items-center gap-1 mt-2 hover:underline">
              Advanced Options {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {showAdvanced && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg border border-border mt-1">
                <div className="col-span-2">
                  <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Loan Fees & Taxes</h4>
                </div>
                <div><label htmlFor="boat-tax" className="text-sm font-medium mb-1.5 block">Sales Tax</label><div className={inp}><input id="boat-tax" type="number" value={salesTax} onChange={e => setSalesTax(e.target.value)} step={0.1} className={ci} /><span className="pr-3 text-muted-foreground">%</span></div></div>
                  <label className="col-span-2 flex items-baseline gap-2 text-sm">
                    <input type="checkbox" checked={subtractTradeForSalesTax}
                      onChange={event => setSubtractTradeForSalesTax(event.target.checked)} />
                    Subtract the trade allowance from the sales tax base
                  </label>
                <div><label htmlFor="boat-fees" className="text-sm font-medium mb-1.5 block">Dealer Fees</label><div className={inp}><span className="pl-3 text-muted-foreground">$</span><input id="boat-fees" type="number" value={fees} onChange={e => setFees(e.target.value)} className={ci} /></div></div>
              </div>
            )}
            
            <div className="flex gap-3 mt-4">
              <button onClick={calculate} className="flex-1 flex items-center justify-center gap-2 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all shadow-sm">Calculate</button>
              <button onClick={reset} aria-label="Reset" className="w-10 h-10 rounded-md border border-border bg-background hover:bg-secondary flex items-center justify-center"><RotateCcw className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            {!result && <p role="alert" className="text-destructive">Use a positive boat price, non-negative fees and credits, a term from 1 to 30 whole years and rates between 0% and 100%.</p>}
            {result && <CopyCalculatorResult text={`Monthly boat payment: $${result.monthlyPayment.toFixed(2)}; financed: $${result.loanAmount.toFixed(2)}`} />}
            {result && (<>
              <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5">
                <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Estimated Monthly Payment</div>
                <div className="text-4xl font-extrabold text-foreground tracking-tight [overflow-wrap:anywhere]">${result.monthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                <div className="text-sm text-muted-foreground mt-1">Total Loan Amount: ${result.loanAmount.toLocaleString()} · Payoff: {result.payoffDate}</div>
              </div>
              <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3">
                {[["Total Loan", `$${result.loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`], ["Total Interest", `$${result.totalInterest.toLocaleString("en-US", { maximumFractionDigits: 0 })}`], ["Total Cost", `$${result.totalCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}`]].map(([l, v], i) => (
                  <div key={i} className={`p-4 text-center ${i > 0 ? "border-l border-border" : ""}`}><div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">{l}</div><div className="text-base font-bold">{v}</div></div>
                ))}
              </div>
              <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                <h3 className="text-base font-bold mb-4">Loan Breakdown</h3>
                <table className="w-full text-base"><tbody>{result.breakdown.map((r, i) => (<tr key={i} className={`border-b border-border/50 last:border-0 ${r.label.includes("Total Financed") || r.label === "Total cash outlay" ? "font-bold text-primary border-t-2 border-border" : ""}`}><td className="py-2.5 text-muted-foreground">{r.label}</td><td className="py-2.5 text-right font-semibold">{r.value}</td></tr>))}</tbody></table>
              </div>
              <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                <h3 className="text-base font-bold mb-4">Principal vs Interest</h3>
                {mounted && (<ResponsiveContainer width="100%" height={220}><PieChart><Pie data={result.pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} labelLine={false}>{result.pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie><Tooltip formatter={(v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`} /><Legend /></PieChart></ResponsiveContainer>)}
              </div>
              <div className="bg-muted/30 rounded-lg p-5">
                <h3 className="text-base font-bold mb-4">Summary Statistics</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-base">{result.summaryStats.map((s, i) => (<div key={i} className="flex justify-between"><span className="text-muted-foreground">{s.label}:</span><span className="font-semibold">{s.value}</span></div>))}</div>
              </div>
            </>)}
          </div>
        </div>
        <PopularCalculators exclude="/calculator/boat-loan-calculator" />
      </div>
    </>
  );
}
