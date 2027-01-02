"use client";

import { useState, useRef, useEffect } from "react";
import { calculateAutoLoan, type AutoLoanInputs, type AutoLoanResults } from "./autoLoanLogic";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import AmortizationTable, { type AmortRow } from "@/domains/calculator/components/ui/AmortizationTable";
import { ChevronDown, Printer, RotateCcw, Bike } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

type BikeLoanInputs = Omit<AutoLoanInputs, "vehiclePrice" | "taxableAccessories" | "otherDealerFees" | "cashIncentives"> & {
  bikePrice: number;
  accessoriesAndGear: number;
};

type BikeLoanResults = AutoLoanResults & {
  totalCostOfBike: number;
  totalFeesAndGear: number;
};

export function calculateBikeLoan({ bikePrice, accessoriesAndGear, ...inputs }: BikeLoanInputs): BikeLoanResults | null {
  const result = calculateAutoLoan({
    ...inputs, vehiclePrice: bikePrice, taxableAccessories: accessoriesAndGear, otherDealerFees: 0, cashIncentives: 0,
  });
  if (!result) return null;
  return { ...result, totalCostOfBike: result.totalCostOfVehicle, totalFeesAndGear: result.totalFees + accessoriesAndGear };
}

const DEFAULTS = {
  bikePrice: "12500",
  downPaymentAmt: "2500",
  tradeInValue: "0",
  amountOwedOnTradeIn: "0",
  salesTaxRate: "7.0",
  titleAndRegistrationFees: "150",
  accessoriesAndGear: "800",
  interestRate: "8.5",
  loanTermMonths: "48",
  subtractTradeForSalesTax: false,
  includeTaxAndFeesInLoan: true
};

// Custom Tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-2.5 rounded-lg shadow-md text-xs font-semibold text-foreground">
        <p className="font-bold text-muted-foreground mb-0.5">{payload[0].name}</p>
        <p className="text-primary font-extrabold text-sm">${payload[0].value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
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

export default function BikeLoanCalculator() {
  // 4. Component State
  const [bikePrice, setBikePrice] = useState(DEFAULTS.bikePrice);
  const [downPaymentAmt, setDownPaymentAmt] = useState(DEFAULTS.downPaymentAmt);
  const [tradeInValue, setTradeInValue] = useState(DEFAULTS.tradeInValue);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [loanTermMonths, setLoanTermMonths] = useState(DEFAULTS.loanTermMonths);
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [amountOwedOnTradeIn, setAmountOwedOnTradeIn] = useState(DEFAULTS.amountOwedOnTradeIn);
  const [salesTaxRate, setSalesTaxRate] = useState(DEFAULTS.salesTaxRate);
  const [titleAndRegistrationFees, setTitleAndRegistrationFees] = useState(DEFAULTS.titleAndRegistrationFees);
  const [accessoriesAndGear, setAccessoriesAndGear] = useState(DEFAULTS.accessoriesAndGear);
  const [subtractTradeForSalesTax, setSubtractTradeForSalesTax] = useState(DEFAULTS.subtractTradeForSalesTax);
  const [includeTaxAndFeesInLoan, setIncludeTaxAndFeesInLoan] = useState(DEFAULTS.includeTaxAndFeesInLoan);

  const [results, setResults] = useState<BikeLoanResults | null>(() => calculateBikeLoan({
    bikePrice: readCalculatorNumber(DEFAULTS.bikePrice),
    downPaymentAmt: readCalculatorNumber(DEFAULTS.downPaymentAmt),
    tradeInValue: readCalculatorNumber(DEFAULTS.tradeInValue),
    amountOwedOnTradeIn: readCalculatorNumber(DEFAULTS.amountOwedOnTradeIn),
    salesTaxRate: readCalculatorNumber(DEFAULTS.salesTaxRate),
    titleAndRegistrationFees: readCalculatorNumber(DEFAULTS.titleAndRegistrationFees),
    accessoriesAndGear: readCalculatorNumber(DEFAULTS.accessoriesAndGear),
    interestRate: readCalculatorNumber(DEFAULTS.interestRate),
    loanTermMonths: readCalculatorNumber(DEFAULTS.loanTermMonths),
    subtractTradeForSalesTax: DEFAULTS.subtractTradeForSalesTax,
    includeTaxAndFeesInLoan: DEFAULTS.includeTaxAndFeesInLoan,
  }));
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<"yearly" | "monthly">("yearly");
  const printRef = useRef<HTMLDivElement>(null);

  const handleCalculate = () => {
    const inputs: BikeLoanInputs = {
      bikePrice: readCalculatorNumber(bikePrice),
      downPaymentAmt: readCalculatorNumber(downPaymentAmt),
      tradeInValue: readCalculatorNumber(tradeInValue),
      amountOwedOnTradeIn: readCalculatorNumber(amountOwedOnTradeIn),
      salesTaxRate: readCalculatorNumber(salesTaxRate),
      titleAndRegistrationFees: readCalculatorNumber(titleAndRegistrationFees),
      accessoriesAndGear: readCalculatorNumber(accessoriesAndGear),
      interestRate: readCalculatorNumber(interestRate),
      loanTermMonths: readCalculatorNumber(loanTermMonths),
      subtractTradeForSalesTax,
      includeTaxAndFeesInLoan
    };
    setResults(calculateBikeLoan(inputs));
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleReset = () => {
    setBikePrice(DEFAULTS.bikePrice);
    setDownPaymentAmt(DEFAULTS.downPaymentAmt);
    setTradeInValue(DEFAULTS.tradeInValue);
    setInterestRate(DEFAULTS.interestRate);
    setLoanTermMonths(DEFAULTS.loanTermMonths);
    setAmountOwedOnTradeIn(DEFAULTS.amountOwedOnTradeIn);
    setSalesTaxRate(DEFAULTS.salesTaxRate);
    setTitleAndRegistrationFees(DEFAULTS.titleAndRegistrationFees);
    setAccessoriesAndGear(DEFAULTS.accessoriesAndGear);
    setIncludeTaxAndFeesInLoan(DEFAULTS.includeTaxAndFeesInLoan);
    setSubtractTradeForSalesTax(DEFAULTS.subtractTradeForSalesTax);
    setShowAdvanced(false);
    setViewMode("yearly");
    
    setResults(calculateBikeLoan({
      bikePrice: readCalculatorNumber(DEFAULTS.bikePrice),
      downPaymentAmt: readCalculatorNumber(DEFAULTS.downPaymentAmt),
      tradeInValue: readCalculatorNumber(DEFAULTS.tradeInValue),
      amountOwedOnTradeIn: readCalculatorNumber(DEFAULTS.amountOwedOnTradeIn),
      salesTaxRate: readCalculatorNumber(DEFAULTS.salesTaxRate),
      titleAndRegistrationFees: readCalculatorNumber(DEFAULTS.titleAndRegistrationFees),
      accessoriesAndGear: readCalculatorNumber(DEFAULTS.accessoriesAndGear),
      interestRate: readCalculatorNumber(DEFAULTS.interestRate),
      loanTermMonths: readCalculatorNumber(DEFAULTS.loanTermMonths),
      subtractTradeForSalesTax: DEFAULTS.subtractTradeForSalesTax,
      includeTaxAndFeesInLoan: DEFAULTS.includeTaxAndFeesInLoan
    }));
  };

  const handlePrint = () => {
    if (!printRef.current) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Motorcycle Loan Estimate</title><style>body{font-family:system-ui;padding:2rem}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid #ddd;padding:8px;text-align:right}th{background:#f5f5f5;text-align:left}</style></head><body>`);
    w.document.write(printRef.current.innerHTML);
    w.document.write("</body></html>");
    w.document.close();
    w.print();
  };


  return (
    <>
      <div className="racira-page-container py-4">

        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          
          {/* LEFT 460px: Inputs */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">
            
            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="price" label="Bike Price" value={bikePrice} onChange={setBikePrice} prefix="$" />
              <CompactInput id="down" label="Down Payment" value={downPaymentAmt} onChange={setDownPaymentAmt} prefix="$" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="rate" label="Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />
              <CompactInput id="term" label="Loan Term" value={loanTermMonths} onChange={setLoanTermMonths} suffix="months" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="trade" label="Trade-In Value" value={tradeInValue} onChange={setTradeInValue} prefix="$" />
            </div>

            <div>
              <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none">
                Advanced Options <ChevronDown className={`h-3 w-3 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>
              {showAdvanced && (
                <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold col-span-2">Trade-In & Taxes</div>
                  <CompactInput id="trade-owed" label="Owed on Trade-In" value={amountOwedOnTradeIn} onChange={setAmountOwedOnTradeIn} prefix="$" />
                  <CompactInput id="tax" label="Sales Tax Rate" value={salesTaxRate} onChange={setSalesTaxRate} suffix="%" />
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold col-span-2">Fees & Accessories</div>
                  <CompactInput id="fees" label="Title & Reg Fees" value={titleAndRegistrationFees} onChange={setTitleAndRegistrationFees} prefix="$" />
                  <CompactInput id="gear" label="Accessories & Gear" value={accessoriesAndGear} onChange={setAccessoriesAndGear} prefix="$" />
                  <label className="flex items-baseline gap-2 text-sm">
                    <input type="checkbox" checked={subtractTradeForSalesTax}
                      onChange={event => setSubtractTradeForSalesTax(event.target.checked)} />
                    Subtract the trade allowance from the sales tax base
                  </label>
                  <div className="flex items-center gap-2 col-span-2 mt-2">
                    <input
                      type="checkbox"
                      id="tax-in-loan"
                      checked={includeTaxAndFeesInLoan}
                      onChange={(e) => setIncludeTaxAndFeesInLoan(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                    />
                    <label htmlFor="tax-in-loan" className="text-sm font-medium text-foreground cursor-pointer">Include taxes and fees in the loan</label>
                  </div>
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
            {!results && <p role="alert" className="text-destructive">Check the purchase and trade figures. Use a term from 1 to 360 whole months, an annual rate from 0% to 100% and a down payment up to the amount due.</p>}
            {results && <CopyCalculatorResult text={`Monthly motorcycle payment: $${results.monthlyPayment.toFixed(2)}; financed: $${results.totalLoanAmount.toFixed(2)}`} />}
            {results && (
              <div ref={printRef} className="flex min-w-0 flex-col gap-4">
                
                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <button onClick={handlePrint} className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors print:hidden" aria-label="Print Results">
                    <Printer className="h-4 w-4" />
                  </button>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Estimated Monthly Payment</div>
                  <div className="text-4xl font-extrabold text-foreground tracking-tight [overflow-wrap:anywhere]">${results.monthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="text-sm text-muted-foreground mt-1 font-medium">{results.termMonths} scheduled months at {results.interestRate}% annual interest</div>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3">
                  <div className="p-4 text-center">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Loan Amount</div>
                    <div className="text-lg font-bold">${results.totalLoanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Interest</div>
                    <div className="text-lg font-bold text-amber-600">${results.totalInterestPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Payoff Date</div>
                    <div className="text-lg font-bold text-emerald-600">{results.payoffDate}</div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  {/* 3. Breakdown Table */}
                  <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                    <h3 className="text-base font-bold mb-4">Total Cost Breakdown</h3>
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
                    <h3 className="text-base font-bold mb-2 w-full text-left">Cost Distribution</h3>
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
                          {d.name}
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
        <PopularCalculators exclude="/calculator/bike-loan-calculator" />
      </div>
    </>
  );
}
