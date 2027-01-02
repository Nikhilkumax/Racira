"use client";

import React, { useState, useEffect } from "react";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import InputField from "@/domains/calculator/components/ui/InputField";
import { Calculator, RotateCcw, ChevronDown, ChevronUp, Printer } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

import { calculateApr, type AprInputs, type AprResults } from "./aprApyLogic";

const DEFAULTS = {
  loanAmount: "10000",
  interestRate: "8",
  loanTerm: "36",
  originationFee: "200",
  otherFees: "50"
};

const AprCalculator = () => {
  const [loanAmount, setLoanAmount] = useState(DEFAULTS.loanAmount);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [loanTerm, setLoanTerm] = useState(DEFAULTS.loanTerm);
  const [originationFee, setOriginationFee] = useState(DEFAULTS.originationFee);
  const [otherFees, setOtherFees] = useState(DEFAULTS.otherFees);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [results, setResults] = useState<AprResults | null>(null);

  const performCalculation = () => {
    const inputs: AprInputs = {
      loanAmount: readCalculatorNumber(loanAmount),
      interestRate: readCalculatorNumber(interestRate),
      loanTerm: readCalculatorNumber(loanTerm),
      originationFee: readCalculatorNumber(originationFee),
      otherFees: readCalculatorNumber(otherFees),
    };
    setResults(calculateApr(inputs));
  };

  useEffect(() => {
    performCalculation();
  }, []);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    performCalculation();
  };

  const reset = () => {
    setLoanAmount(DEFAULTS.loanAmount);
    setInterestRate(DEFAULTS.interestRate);
    setLoanTerm(DEFAULTS.loanTerm);
    setOriginationFee(DEFAULTS.originationFee);
    setOtherFees(DEFAULTS.otherFees);
    setShowAdvanced(false);
    setTimeout(() => {
      setResults(calculateApr({
        loanAmount: readCalculatorNumber(DEFAULTS.loanAmount),
        interestRate: readCalculatorNumber(DEFAULTS.interestRate),
        loanTerm: readCalculatorNumber(DEFAULTS.loanTerm),
        originationFee: readCalculatorNumber(DEFAULTS.originationFee),
        otherFees: readCalculatorNumber(DEFAULTS.otherFees)
      }));
    }, 0);
  };

  const COLORS = ['#2563eb', '#f59e0b', '#ef4444'];


  return (
    <>
      <div className="racira-page-container py-4">

        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">

          {/* LEFT COLUMN - INPUTS */}
          <div className="card-calculator flex flex-col gap-4 p-5 shadow-sm border border-border bg-card rounded-xl">
            <form onSubmit={handleCalculate} className="flex min-w-0 flex-col gap-4">
              <InputField id="amount" label="Loan Amount ($)" value={loanAmount} onChange={setLoanAmount} type="number" />
              <InputField id="rate" label="Stated Interest Rate (%)" value={interestRate} onChange={setInterestRate} type="number" />
              <InputField id="term" label="Loan Term (Months)" value={loanTerm} onChange={setLoanTerm} type="number" />

              <div className="border-t pt-3 mt-1">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  Advanced Options (Fees)
                  {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {showAdvanced && (
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="col-span-2 text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold">Fees Included in APR</div>
                    <InputField id="origfee" label="Origination Fee ($)" value={originationFee} onChange={setOriginationFee} type="number" />
                    <InputField id="otherfee" label="Other Fees ($)" value={otherFees} onChange={setOtherFees} type="number" />
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-2">
                <button type="submit" className="h-10 w-full bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">Calculate</button>
                <button type="button" onClick={reset} className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-lg border border-border hover:bg-secondary transition-colors text-muted-foreground" aria-label="Reset">
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN - RESULTS */}
          <div className="flex min-w-0 flex-col gap-4">
            {!results && <p role="alert">Enter positive loan proceeds after fees, a rate from 0% to 100% and 1–600 whole months.</p>}
            {results && <CopyCalculatorResult text={`Modeled APR: ${results.apr.toFixed(3)}%; monthly payment: $${results.monthlyPayment.toFixed(2)}`} />}
            {results && results.monthlyPayment > 0 && (
              <>
                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">True Annual Percentage Rate (APR)</p>
                  <p className="text-4xl font-bold text-primary mt-1">{results.apr.toFixed(3)}%</p>
                  <p className="text-sm text-muted-foreground mt-1">Compared to your stated rate of {interestRate}%</p>
                  <button className="absolute top-4 right-4 p-2 rounded-md hover:bg-primary/10 text-primary transition-colors" title="Print Results">
                    <Printer className="h-4 w-4" />
                  </button>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-3 gap-0 bg-card border border-border rounded-lg overflow-hidden divide-x divide-border">
                  <div className="p-4 text-center">
                    <p className="text-xs uppercase text-muted-foreground mb-1">Monthly Payment</p>
                    <p className="text-lg font-bold">${results.monthlyPayment.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                  </div>
                  <div className="p-4 text-center">
                    <p className="text-xs uppercase text-muted-foreground mb-1">Net Received</p>
                    <p className="text-lg font-bold">${results.netAmount.toLocaleString()}</p>
                  </div>
                  <div className="p-4 text-center">
                    <p className="text-xs uppercase text-muted-foreground mb-1">Total Interest</p>
                    <p className="text-lg font-bold text-red-500">${results.totalInterest.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* 3. Breakdown Table */}
                  <div className="bg-card border border-border rounded-lg overflow-hidden">
                    <div className="bg-muted/50 px-4 py-2 border-b border-border">
                      <h3 className="text-sm font-semibold uppercase text-muted-foreground">Cost Breakdown</h3>
                    </div>
                    <div className="p-0">
                      <table className="w-full text-sm">
                        <tbody>
                          <tr className="border-b border-border/50">
                            <td className="py-2.5 px-4 text-muted-foreground">Loan Amount</td>
                            <td className="py-2.5 px-4 text-right font-medium">${results.loanAmount.toLocaleString()}</td>
                          </tr>
                          <tr className="border-b border-border/50">
                            <td className="py-2.5 px-4 text-muted-foreground">Upfront Fees</td>
                            <td className="py-2.5 px-4 text-right font-medium text-amber-500">${results.fees.toLocaleString()}</td>
                          </tr>
                          <tr className="border-b border-border/50">
                            <td className="py-2.5 px-4 font-semibold">Net Disbursed</td>
                            <td className="py-2.5 px-4 text-right font-bold text-green-600">${results.netAmount.toLocaleString()}</td>
                          </tr>
                          <tr className="border-b border-border/50">
                            <td className="py-2.5 px-4 text-muted-foreground">Total Interest Paid</td>
                            <td className="py-2.5 px-4 text-right font-medium text-red-500">${results.totalInterest.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                          </tr>
                          <tr className="bg-muted/10 border-t-2 border-border">
                            <td className="py-3 px-4 font-bold">Total Cost of Loan</td>
                            <td className="py-3 px-4 text-right font-bold text-primary">${results.totalPaid.toLocaleString(undefined, {maximumFractionDigits: 0})}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 4. Chart */}
                  <div className="bg-card border border-border rounded-lg p-4 flex flex-col items-center justify-center">
                    <h3 className="text-sm font-semibold text-muted-foreground w-full text-center mb-2">Total Payment Distribution</h3>
                    <div className="h-[200px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={results.chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {results.chartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value: number) => `$${value.toLocaleString(undefined, {maximumFractionDigits: 0})}`} />
                          <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* 5. Summary Statistics */}
                <div className="bg-muted/30 border border-border rounded-lg p-5">
                  <h3 className="text-base font-semibold mb-3">Key Takeaways</h3>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div className="text-muted-foreground">Total Payments:</div>
                    <div className="font-medium text-right">{loanTerm} payments</div>
                    <div className="text-muted-foreground">Fee Percentage:</div>
                    <div className="font-medium text-right">
                      {((results.fees / results.loanAmount) * 100).toFixed(2)}% of loan
                    </div>
                    <div className="text-muted-foreground">Interest to Principal Ratio:</div>
                    <div className="font-medium text-right">
                      {((results.totalInterest / results.loanAmount) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* SEO CONTENT */}
        <PopularCalculators exclude="/calculator/apr-calculator" />
      </div>
    </>
  );
};

export default AprCalculator;
