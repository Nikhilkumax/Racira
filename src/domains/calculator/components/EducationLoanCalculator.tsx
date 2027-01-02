"use client";

import { useState, useRef, useEffect } from "react";
import { amortize, pmt, totalInterest, yearlySchedule } from "@/lib/auto/autoFinance";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import AmortizationTable, { type AmortRow } from "@/domains/calculator/components/ui/AmortizationTable";
import { ChevronDown, Printer, RotateCcw, GraduationCap } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

// 1. TypeScript Interfaces
interface EducationLoanInputs {
  tuitionFees: number;
  livingExpenses: number;
  otherExpenses: number;
  scholarshipsOrGrants: number;
  personalSavings: number;
  interestRate: number;
  repaymentTermYears: number;
  gracePeriodMonths: number;
  payInterestDuringGrace: boolean;
}

interface EducationLoanResults {
  totalLoanAmountRequested: number;
  interestAccruedDuringGrace: number;
  principalAtRepaymentStart: number;
  monthlyPayment: number;
  totalInterestPaidDuringRepayment: number;
  totalInterestPaidOverall: number;
  totalCostOfLoan: number;
  payoffDate: string;
  chartData: { name: string; value: number; color: string }[];
  summaryStats: { label: string; value: string }[];
  breakdown: { label: string; amount: string; isTotal?: boolean; colorClass?: string }[];
  monthlyRows: AmortRow[];
  yearlyRows: AmortRow[];
}

// 2. Pure Calculation Function
export const calculateEducationLoan = (inputs: EducationLoanInputs): EducationLoanResults | null => {
  const {
    tuitionFees,
    livingExpenses,
    otherExpenses,
    scholarshipsOrGrants,
    personalSavings,
    interestRate,
    repaymentTermYears,
    gracePeriodMonths,
    payInterestDuringGrace
  } = inputs;

  if (![tuitionFees, livingExpenses, otherExpenses, scholarshipsOrGrants, personalSavings].every(value =>
    Number.isFinite(value) && value >= 0 && value <= 1e9
  ) || !Number.isFinite(interestRate) || interestRate < 0 || interestRate > 100 ||
      !Number.isInteger(repaymentTermYears) || repaymentTermYears < 1 || repaymentTermYears > 50 ||
      !Number.isInteger(gracePeriodMonths) || gracePeriodMonths < 0 || gracePeriodMonths > 120) return null;
  const totalEducationCost = tuitionFees + livingExpenses + otherExpenses;
  const totalFinancialAid = scholarshipsOrGrants + personalSavings;

  const totalLoanAmountRequested = Math.max(0, totalEducationCost - totalFinancialAid);

  const annualRate = interestRate / 100;
  const monthlyRate = annualRate / 12;

  // Calculate Interest during Grace Period (Simple Interest typically)
  const interestAccruedDuringGrace = totalLoanAmountRequested * monthlyRate * gracePeriodMonths;

  let principalAtRepaymentStart = totalLoanAmountRequested;
  let upfrontInterestPaid = 0;

  if (payInterestDuringGrace) {
    // Borrower pays interest monthly during school; principal doesn't grow
    upfrontInterestPaid = interestAccruedDuringGrace;
  } else {
    // Interest is capitalized (added to principal)
    principalAtRepaymentStart += interestAccruedDuringGrace;
  }

  principalAtRepaymentStart = Math.round(principalAtRepaymentStart * 100) / 100;
  const monthlyPayment = pmt(principalAtRepaymentStart, interestRate, repaymentTermYears);
  const monthlyRows = amortize(principalAtRepaymentStart, interestRate, repaymentTermYears);
  const yearlyRows = yearlySchedule(monthlyRows);
  const totalInterestPaidDuringRepayment = totalInterest(monthlyRows);

  const totalInterestPaidOverall = totalInterestPaidDuringRepayment + upfrontInterestPaid + (payInterestDuringGrace ? 0 : interestAccruedDuringGrace);

  // Total cost of the loan (Original Loan + All Interest)
  const totalCostOfLoan = totalLoanAmountRequested + totalInterestPaidOverall;

  const currentDate = new Date();
  const payoffDate = monthlyRows.length === 0 ? "No loan" : `${gracePeriodMonths + monthlyRows.length} months from disbursement`;

  const chartData = [
    { name: "Original Loan Amount", value: totalLoanAmountRequested, color: "hsl(var(--primary))" },
    { name: "Grace Period Interest", value: interestAccruedDuringGrace, color: "#ef4444" },
    { name: "Repayment Interest", value: totalInterestPaidDuringRepayment, color: "#f59e0b" },
  ].filter(d => d.value > 0);

  const summaryStats = [
    { label: "Original Loan Amount", value: `$${totalLoanAmountRequested.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Principal at Repayment Start", value: `$${principalAtRepaymentStart.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Grace Period Interest", value: `$${interestAccruedDuringGrace.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Repayment Interest", value: `$${totalInterestPaidDuringRepayment.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Modeled payoff", value: payoffDate },
    { label: "Total Cost of Loan", value: `$${totalCostOfLoan.toLocaleString("en-US", { maximumFractionDigits: 0 })}` }
  ];

  const breakdown = [
    { label: "Total Education Cost", amount: `$${totalEducationCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-primary" },
    { label: "Scholarships & Savings", amount: `-$${totalFinancialAid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-emerald-500" },
    { label: "Original Loan Requested", amount: `$${totalLoanAmountRequested.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-blue-500" },
    { label: "Total Interest Paid", amount: `$${totalInterestPaidOverall.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-amber-500" },
    { label: "Total Cost of Loan", amount: `$${totalCostOfLoan.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, isTotal: true }
  ];

  return {
    totalLoanAmountRequested,
    interestAccruedDuringGrace,
    principalAtRepaymentStart,
    monthlyPayment,
    totalInterestPaidDuringRepayment,
    totalInterestPaidOverall,
    totalCostOfLoan,
    payoffDate,
    chartData,
    summaryStats,
    breakdown,
    monthlyRows,
    yearlyRows
  };
};

// 3. DEFAULTS Object
const DEFAULTS = {
  tuitionFees: "40000",
  livingExpenses: "15000",
  otherExpenses: "2000",
  scholarshipsOrGrants: "5000",
  personalSavings: "2000",
  interestRate: "6.5",
  repaymentTermYears: "10",
  gracePeriodMonths: "48", // 4 years of college
  payInterestDuringGrace: false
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

export default function EducationLoanCalculator() {
  // 4. Component State
  const [tuitionFees, setTuitionFees] = useState(DEFAULTS.tuitionFees);
  const [livingExpenses, setLivingExpenses] = useState(DEFAULTS.livingExpenses);
  const [scholarshipsOrGrants, setScholarshipsOrGrants] = useState(DEFAULTS.scholarshipsOrGrants);
  const [interestRate, setInterestRate] = useState(DEFAULTS.interestRate);
  const [repaymentTermYears, setRepaymentTermYears] = useState(DEFAULTS.repaymentTermYears);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [otherExpenses, setOtherExpenses] = useState(DEFAULTS.otherExpenses);
  const [personalSavings, setPersonalSavings] = useState(DEFAULTS.personalSavings);
  const [gracePeriodMonths, setGracePeriodMonths] = useState(DEFAULTS.gracePeriodMonths);
  const [payInterestDuringGrace, setPayInterestDuringGrace] = useState(DEFAULTS.payInterestDuringGrace);

  const [results, setResults] = useState<EducationLoanResults | null>(null);
  const [viewMode, setViewMode] = useState<"yearly" | "monthly">("yearly");
  const printRef = useRef<HTMLDivElement>(null);

  const handleCalculate = () => {
    const inputs: EducationLoanInputs = {
      tuitionFees: readCalculatorNumber(tuitionFees),
      livingExpenses: readCalculatorNumber(livingExpenses),
      otherExpenses: readCalculatorNumber(otherExpenses),
      scholarshipsOrGrants: readCalculatorNumber(scholarshipsOrGrants),
      personalSavings: readCalculatorNumber(personalSavings),
      interestRate: readCalculatorNumber(interestRate),
      repaymentTermYears: readCalculatorNumber(repaymentTermYears),
      gracePeriodMonths: readCalculatorNumber(gracePeriodMonths),
      payInterestDuringGrace
    };
    setResults(calculateEducationLoan(inputs));
  };

  const handleReset = () => {
    setTuitionFees(DEFAULTS.tuitionFees);
    setLivingExpenses(DEFAULTS.livingExpenses);
    setScholarshipsOrGrants(DEFAULTS.scholarshipsOrGrants);
    setInterestRate(DEFAULTS.interestRate);
    setRepaymentTermYears(DEFAULTS.repaymentTermYears);
    setOtherExpenses(DEFAULTS.otherExpenses);
    setPersonalSavings(DEFAULTS.personalSavings);
    setGracePeriodMonths(DEFAULTS.gracePeriodMonths);
    setPayInterestDuringGrace(DEFAULTS.payInterestDuringGrace);
    setShowAdvanced(false);

    setViewMode("yearly");
    setResults(calculateEducationLoan({
      tuitionFees: readCalculatorNumber(DEFAULTS.tuitionFees),
      livingExpenses: readCalculatorNumber(DEFAULTS.livingExpenses),
      otherExpenses: readCalculatorNumber(DEFAULTS.otherExpenses),
      scholarshipsOrGrants: readCalculatorNumber(DEFAULTS.scholarshipsOrGrants),
      personalSavings: readCalculatorNumber(DEFAULTS.personalSavings),
      interestRate: readCalculatorNumber(DEFAULTS.interestRate),
      repaymentTermYears: readCalculatorNumber(DEFAULTS.repaymentTermYears),
      gracePeriodMonths: readCalculatorNumber(DEFAULTS.gracePeriodMonths),
      payInterestDuringGrace: DEFAULTS.payInterestDuringGrace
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
    w.document.write(`<html><head><title>Education Loan Estimate</title><style>body{font-family:system-ui;padding:2rem}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border:1px solid #ddd;padding:8px;text-align:right}th{background:#f5f5f5;text-align:left}</style></head><body>`);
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
              <CompactInput id="tuition" label="Tuition Fees" value={tuitionFees} onChange={setTuitionFees} prefix="$" />
              <CompactInput id="living" label="Living Expenses" value={livingExpenses} onChange={setLivingExpenses} prefix="$" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <CompactInput id="rate" label="Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />
              <CompactInput id="term" label="Repayment Term" value={repaymentTermYears} onChange={setRepaymentTermYears} suffix="years" />
            </div>

            <div>
              <button type="button" onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-1 focus:outline-none">
                Advanced Options <ChevronDown className={`h-3 w-3 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
              </button>
              {showAdvanced && (
                <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-secondary/20 border border-border mt-3 animate-fade-in-up">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold col-span-2">Funding Sources</div>
                  <CompactInput id="grants" label="Scholarships/Grants" value={scholarshipsOrGrants} onChange={setScholarshipsOrGrants} prefix="$" />
                  <CompactInput id="other-exp" label="Other Expenses" value={otherExpenses} onChange={setOtherExpenses} prefix="$" />
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2 font-bold col-span-2">Repayment Details</div>
                  <CompactInput id="savings" label="Personal Savings" value={personalSavings} onChange={setPersonalSavings} prefix="$" />
                  <CompactInput id="grace" label="Grace Period" value={gracePeriodMonths} onChange={setGracePeriodMonths} suffix="mo" />

                  <div className="flex items-center gap-2 col-span-2 mt-2">
                    <input
                      type="checkbox"
                      id="pay-interest"
                      checked={payInterestDuringGrace}
                      onChange={(e) => setPayInterestDuringGrace(e.target.checked)}
                      className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                    />
                    <label htmlFor="pay-interest" className="text-sm font-medium text-foreground cursor-pointer">I will pay interest during the grace period</label>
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
            {!results && <p role="alert">Enter non-negative costs and aid, a rate of 0–100%, 1–50 repayment years and 0–120 whole grace months.</p>}
            {results && <CopyCalculatorResult text={`Monthly education loan payment: $${results.monthlyPayment.toFixed(2)}; financed at repayment: $${results.principalAtRepaymentStart.toFixed(2)}`} />}
            {results && (
              <div ref={printRef} className="flex min-w-0 flex-col gap-4">

                {/* 1. Primary Result Card */}
                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 relative">
                  <button onClick={handlePrint} className="absolute top-4 right-4 text-muted-foreground hover:text-primary transition-colors print:hidden" aria-label="Print Results">
                    <Printer className="h-4 w-4" />
                  </button>
                  <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Estimated Monthly Payment (Post-Grace)</div>
                  <div className="text-4xl font-extrabold text-foreground tracking-tight [overflow-wrap:anywhere]">${results.monthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  <div className="text-sm text-muted-foreground mt-1 font-medium">For {repaymentTermYears} years after a {gracePeriodMonths}-month grace period</div>
                </div>

                {/* 2. 3-Stat Bar */}
                <div className="grid grid-cols-1 gap-0 break-words rounded-lg border border-border bg-card min-[440px]:grid-cols-3">
                  <div className="p-4 text-center">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Original Loan</div>
                    <div className="text-lg font-bold">${results.totalLoanAmountRequested.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Total Interest</div>
                    <div className="text-lg font-bold text-amber-600">${results.totalInterestPaidOverall.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                  <div className="p-4 text-center border-l border-border">
                    <div className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-1">Cost of Loan</div>
                    <div className="text-lg font-bold text-blue-600">${results.totalCostOfLoan.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  {/* 3. Breakdown Table */}
                  <div className="card-calculator min-w-0 overflow-x-auto !p-5 border border-border bg-card">
                    <h3 className="text-base font-bold mb-4">Financial Breakdown</h3>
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
                    <h3 className="text-base font-bold mb-2 w-full text-left">Loan Composition</h3>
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
                  <h3 className="text-base font-bold mb-4">Repayment Summary</h3>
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
                    <h3 className="text-base font-bold">Repayment Amortization</h3>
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
        <PopularCalculators exclude="/calculator/education-loan-calculator" />
      </div>
    </>
  );
}
