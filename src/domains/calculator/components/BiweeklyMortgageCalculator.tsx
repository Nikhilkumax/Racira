"use client";

import { useState } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { ChevronDown, Printer, RotateCcw, Calculator } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { calculateBiweeklyMortgage, type BiweeklyMortgageInputs, type BiweeklyMortgageResults } from "./biweeklyMortgageLogic";


const DEFAULTS = {
  loanAmount: "300000",
  interestRate: "6.5",
  loanTerm: "30",
  extraBiWeeklyPayment: "0",
};
const CompactInput = ({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  type = "number",
  ...props
}: {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  prefix?: string;
  suffix?: string;
  type?: string;
  [key: string]: unknown;
}) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="flex items-center text-sm font-semibold text-foreground mb-1">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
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
        className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
        {...props}
      />
      {suffix && (
        <span className="pr-3 pl-1 text-sm text-muted-foreground select-none pointer-events-none shrink-0">
          {suffix}
        </span>
      )}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { name: string; value: number }[] }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border p-2.5 rounded-lg shadow-md text-xs font-semibold text-foreground">
        <p className="font-bold text-muted-foreground mb-0.5">{payload[0].name}</p>
        <p className="text-primary font-extrabold text-sm">${payload[0].value.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

const BiWeeklyMortgageCalculator = () => {
  const [loanAmount, setLoanAmount] = useState(DEFAULTS.loanAmount);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [loanTerm, setLoanTerm] = useState(DEFAULTS.loanTerm);
  const [extraBiWeeklyPayment, setExtraBiWeeklyPayment] = useState(DEFAULTS.extraBiWeeklyPayment);
  
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [results, setResults] = useState<BiweeklyMortgageResults | null>(() => calculateBiweeklyMortgage({
    loanAmount: readCalculatorNumber(DEFAULTS.loanAmount),
    interestRate: readCalculatorNumber(DEFAULTS.interestRate),
    loanTerm: readCalculatorNumber(DEFAULTS.loanTerm),
    extraBiWeeklyPayment: readCalculatorNumber(DEFAULTS.extraBiWeeklyPayment),
  }));

  const handleCalculate = () => {
    const inputs: BiweeklyMortgageInputs = {
      loanAmount: readCalculatorNumber(loanAmount),
      interestRate: readCalculatorNumber(interestRate),
      loanTerm: readCalculatorNumber(loanTerm),
      extraBiWeeklyPayment: readCalculatorNumber(extraBiWeeklyPayment),
    };
    setResults(calculateBiweeklyMortgage(inputs));
  };

  const reset = () => {
    setLoanAmount(DEFAULTS.loanAmount);
    setInterestRate(DEFAULTS.interestRate);
    setLoanTerm(DEFAULTS.loanTerm);
    setExtraBiWeeklyPayment(DEFAULTS.extraBiWeeklyPayment);
    setShowAdvanced(false);
    
    setResults(calculateBiweeklyMortgage({
      loanAmount: readCalculatorNumber(DEFAULTS.loanAmount),
      interestRate: readCalculatorNumber(DEFAULTS.interestRate),
      loanTerm: readCalculatorNumber(DEFAULTS.loanTerm),
      extraBiWeeklyPayment: readCalculatorNumber(DEFAULTS.extraBiWeeklyPayment)
    }));
  };

  const pieData = results ? [
    { name: "Principal", value: results.principal, color: "hsl(var(--primary))" },
    { name: "Interest", value: results.biWeeklyTotalInterest, color: "#10b981" },
  ] : [];


  return (
    <>
      <div className="racira-page-container py-4">
        
        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          {/* LEFT COLUMN: INPUTS */}
          <div className="card-calculator flex flex-col gap-4 !p-5 shadow-sm border border-border bg-card">
            
            {/* Normal Tier */}
            <div className="flex min-w-0 flex-col gap-4">
              <CompactInput
                id="loan-amount"
                label="Loan Amount"
                value={loanAmount}
                onChange={setLoanAmount}
                prefix="$"
              />
              <CompactInput
                id="interest-rate"
                label="Interest Rate"
                value={interestRate}
                onChange={setInterestRate}
                suffix="%"
              />
              <CompactInput
                id="loan-term"
                label="Loan Term"
                value={loanTerm}
                onChange={setLoanTerm}
                suffix="years"
              />
            </div>

            {/* Advanced Tier */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none"
              >
                Advanced Options
                <ChevronDown className={`h-3 w-3 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>

              {showAdvanced && (
                <div className="grid grid-cols-1 gap-3 p-4 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Extra Payments</div>
                  <CompactInput
                    id="extra-payment"
                    label="Extra Bi-Weekly Payment"
                    value={extraBiWeeklyPayment}
                    onChange={setExtraBiWeeklyPayment}
                    prefix="$"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={handleCalculate}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary/95 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm"
              >
                Calculate
              </button>
              <button
                type="button"
                onClick={reset}
                className="w-10 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground h-10 transition-colors flex items-center justify-center focus:outline-none"
                aria-label="Reset"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: RESULTS */}
          <div className="flex min-w-0 flex-col gap-4">
            {!results && <p role="alert" className="text-destructive">Enter a positive mortgage balance, a term from 1 to 50 whole years, a rate from 0% to 100% and non-negative extra principal.</p>}
            {results && <CopyCalculatorResult text={`Monthly mortgage payment: $${results.monthlyPayment.toFixed(2)}; every 14 days: $${results.biWeeklyPayment.toFixed(2)}; modeled interest difference: $${results.interestSaved.toFixed(2)}`} />}
            {results && (
              <>
                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground font-bold mb-1">Total Interest Saved</p>
                  <p className="text-4xl font-black text-primary">${results.interestSaved.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    The modeled payoff is {Math.abs(results.timeSavedYears).toFixed(2)} years {results.timeSavedYears >= 0 ? "earlier" : "later"}.
                  </p>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3 divide-x divide-border">
                  <div className="p-4 flex flex-col items-center justify-center text-center">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Time Saved</p>
                    <p className="text-lg font-bold text-green-600">{results.timeSavedYears.toFixed(1)} yrs</p>
                  </div>
                  <div className="p-4 flex flex-col items-center justify-center text-center">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Bi-Weekly Pmt</p>
                    <p className="text-lg font-bold">${results.biWeeklyPayment.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="p-4 flex flex-col items-center justify-center text-center">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Payoff Time</p>
                    <p className="text-lg font-bold text-primary">{results.payoffYears.toFixed(1)} yrs</p>
                  </div>
                </div>

                {/* 3. Breakdown Table */}
                <div className="border border-border rounded-lg overflow-x-auto bg-card">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="text-left font-semibold text-muted-foreground px-4 py-3 uppercase text-xs tracking-wide">Metric</th>
                        <th className="text-right font-semibold text-muted-foreground px-4 py-3 uppercase text-xs tracking-wide">Standard Monthly</th>
                        <th className="text-right font-semibold text-muted-foreground px-4 py-3 uppercase text-xs tracking-wide">Bi-Weekly</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">Payment Amount</td>
                        <td className="px-4 py-3 text-right">${results.monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo</td>
                        <td className="px-4 py-3 text-right">${results.biWeeklyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/2wks</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">Total Payments/Year</td>
                        <td className="px-4 py-3 text-right">12</td>
                        <td className="px-4 py-3 text-right">26</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">Years to Payoff</td>
                        <td className="px-4 py-3 text-right">{results.termYears.toFixed(1)}</td>
                        <td className="px-4 py-3 text-right text-green-600 font-bold">{results.payoffYears.toFixed(1)}</td>
                      </tr>
                      <tr>
                        <td className="px-4 py-3 font-medium text-foreground">Total Interest Paid</td>
                        <td className="px-4 py-3 text-right">${results.standardTotalInterest.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</td>
                        <td className="px-4 py-3 text-right text-green-600 font-bold">${results.biWeeklyTotalInterest.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</td>
                      </tr>
                      <tr className="bg-muted/20 font-bold">
                        <td className="px-4 py-3 text-foreground">Total Cost of Loan</td>
                        <td className="px-4 py-3 text-right">${results.standardTotalPaid.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</td>
                        <td className="px-4 py-3 text-right text-primary">${results.biWeeklyTotalPaid.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* 4. Chart - Recharts */}
                  <div className="border border-border rounded-lg bg-card p-4 flex flex-col">
                    <p className="text-sm font-semibold text-foreground mb-4 text-center">Bi-Weekly Payment Breakdown</p>
                    <div className="h-[200px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={2}
                            dataKey="value"
                            stroke="none"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip content={<CustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-center gap-4 mt-2">
                      {pieData.map((entry, index) => (
                        <div key={index} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: entry.color }}></div>
                          {entry.name}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 5. Summary Statistics */}
                  <div className="bg-muted/30 rounded-lg p-5">
                    <h3 className="text-base font-semibold mb-4">Loan Summary</h3>
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Loan Amt</span>
                        <span className="text-sm font-medium">${results.principal.toLocaleString("en-US")}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Interest Rate</span>
                        <span className="text-sm font-medium">{results.interestRate}%</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Standard Int</span>
                        <span className="text-sm font-medium">${results.standardTotalInterest.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider">Bi-Weekly Int</span>
                        <span className="text-sm font-medium">${results.biWeeklyTotalInterest.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-border flex justify-between items-center">
                      <span className="text-sm font-bold text-foreground">Interest Saved</span>
                      <span className="text-base font-black text-primary">${results.interestSaved.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                </div>

              </>
            )}
          </div>
        </div>

        {/* SEO CONTENT SECTION */}
        <PopularCalculators exclude="/calculator/biweekly-mortgage-calculator" />
      </div>
    </>
  );
};

export default BiWeeklyMortgageCalculator;
