"use client";
import { useState } from "react";
import { amortize, pmt, totalInterest, totalPaid, yearlySchedule } from "@/lib/auto/autoFinance";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import PopularCalculators from "@/components/PopularCalculators";
import { RotateCcw, Calculator, IndianRupee } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const fmtINR = (n: number) => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
};
const fmt = (n: number, d = 0) => n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

const Inp = ({ id, label, value, onChange, prefix, suffix }: { id: string; label: string; value: string; onChange: (v: string) => void; prefix?: string; suffix?: string }) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="text-sm font-semibold text-foreground mb-1">{label}</label>
    <div className="relative flex items-center rounded-md border border-input bg-background h-10 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      {prefix && <span className="pl-3 pr-1 text-sm text-muted-foreground select-none shrink-0">{prefix}</span>}
      <input id={id} type="number" step="any" value={value} onChange={e => onChange(e.target.value)} className="w-full min-w-0 h-full px-3 py-1 text-base bg-transparent outline-none border-none text-foreground" />
      {suffix && <span className="pr-3 pl-1 text-sm text-muted-foreground select-none shrink-0">{suffix}</span>}
    </div>
  </div>
);

interface EMIResult {
  emi: number; totalPayment: number; totalInterest: number; principal: number;
  yearlyData: { year: number; principal: number; interest: number; balance: number }[];
  pieData: { name: string; value: number }[];
}

type TenureUnit = "years" | "months";

export function calculateHomeLoanEmi(principal: number, annualRate: number, tenure: number, unit: TenureUnit): EMIResult | null {
  if (unit !== "years" && unit !== "months") return null;
  const exactMonths = unit === "years" ? tenure * 12 : tenure;
  const months = Math.round(exactMonths);
  if (!Number.isFinite(principal) || principal < 0.01 || principal > 1e10 ||
      !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100 ||
      !Number.isFinite(exactMonths) || Math.abs(exactMonths - months) > 1e-8 || months < 1 || months > 600) return null;
  const emi = pmt(principal, annualRate, months / 12);
  const schedule = amortize(principal, annualRate, months / 12);
  const interest = totalInterest(schedule);
  const yearlyData = yearlySchedule(schedule).map(({ period, principal, interest, balance }) =>
    ({ year: period, principal, interest, balance }));
  return {
    emi, principal, totalPayment: totalPaid(schedule), totalInterest: interest, yearlyData,
    pieData: [{ name: "Principal", value: principal }, { name: "Total Interest", value: interest }],
  };
}

export default function HomeLoanEmiIndia() {
  const [loanAmount, setLoanAmount] = useState("5000000");
  const [interestRate, setInterestRate] = useState("8.5");
  const [tenure, setTenure] = useState("20");
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>("years");
  const [res, setRes] = useState<EMIResult | null>(() => calculateHomeLoanEmi(5_000_000, 8.5, 20, "years"));
  const calculate = () => setRes(calculateHomeLoanEmi(readCalculatorNumber(loanAmount),
    readCalculatorNumber(interestRate), readCalculatorNumber(tenure), tenureUnit));

  const COLORS = ["#6366f1", "#ef4444"];


  return (
    <>
      <div className="racira-page-container py-4">

        <div className="grid grid-cols-1 lg:grid-cols-[460px_minmax(0,1fr)] gap-6 items-start">
          <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card">
            <h2 className="text-2xl font-bold mb-3">Loan Details</h2>
            <div className="flex min-w-0 flex-col gap-4">
              <Inp id="loan" label="Loan Amount" value={loanAmount} onChange={setLoanAmount} prefix="₹" />

              {/* Quick amount buttons */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quick Select</span>
                <div className="flex flex-wrap gap-1.5">
                  {[["25L", "2500000"], ["50L", "5000000"], ["75L", "7500000"], ["1Cr", "10000000"], ["1.5Cr", "15000000"]].map(([label, val]) => (
                    <button key={label} type="button" onClick={() => setLoanAmount(val)} className={`px-2.5 py-1 text-xs font-bold rounded-md border transition-colors ${loanAmount === val ? "bg-primary text-primary-foreground border-primary" : "border-border bg-background hover:bg-secondary text-muted-foreground"}`}>
                      ₹{label}
                    </button>
                  ))}
                </div>
              </div>

              <Inp id="ir" label="Annual Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />

              {/* Common rates */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bank Rates (2024-25)</span>
                <div className="flex flex-wrap gap-1.5">
                  {[["SBI", "8.5"], ["HDFC", "8.7"], ["ICICI", "8.75"], ["Axis", "8.75"], ["Kotak", "8.65"]].map(([bank, rate]) => (
                    <button key={bank} type="button" onClick={() => setInterestRate(rate)} className={`px-2.5 py-1 text-xs font-bold rounded-md border transition-colors ${interestRate === rate ? "bg-primary text-primary-foreground border-primary" : "border-border bg-background hover:bg-secondary text-muted-foreground"}`}>
                      {bank} {rate}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-foreground">Loan Tenure</span>
                <div className="flex gap-2">
                  <div className="relative flex items-center rounded-md border border-input bg-background h-10 overflow-hidden shadow-sm flex-1">
                    <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} className="w-full min-w-0 h-full px-3 text-base bg-transparent outline-none border-none text-foreground" />
                  </div>
                  <div className="flex rounded-md border border-border overflow-hidden">
                    {(["years", "months"] as const).map(u => (
                      <button key={u} type="button" onClick={() => setTenureUnit(u)} className={`px-3 text-sm font-semibold h-10 transition-colors ${tenureUnit === u ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-secondary"}`}>
                        {u === "years" ? "Yrs" : "Mo"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <button type="button" onClick={calculate} className="flex-1 flex items-center justify-center gap-1.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-base transition-all active:scale-[0.98] shadow-sm">Calculate</button>
              <button type="button" aria-label="Reset" onClick={() => { setLoanAmount("5000000"); setInterestRate("8.5"); setTenure("20"); setTenureUnit("years"); setRes(calculateHomeLoanEmi(5_000_000, 8.5, 20, "years")); }} className="px-3 rounded-md border border-border bg-background hover:bg-secondary text-muted-foreground h-10 transition-colors flex items-center justify-center">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {!res && <p role="alert">Enter a positive principal, a rate from 0% to 100%, and a term of 1–600 whole months.</p>}
            {res && <CopyCalculatorResult text={`Monthly EMI: ₹${fmt(res.emi, 2)}; interest: ₹${fmt(res.totalInterest, 2)}`} />}
            {res && (
              <>
                <>

              <div className="card-calculator flex flex-col gap-3 !p-4 shadow-sm border border-border bg-card">
                <div className="flex items-center justify-between pb-2 border-b border-border">
                  <h2 className="text-2xl font-bold mb-3">EMI Breakdown</h2>
                  <IndianRupee className="h-5 w-5 text-primary" />
                </div>

                <div className="bg-primary/10 border-l-4 border-primary rounded-lg p-5 text-center relative overflow-hidden">
                  <div className="text-[13px] font-bold text-primary mb-1 uppercase tracking-wider">Monthly EMI</div>
                  <div className="text-4xl font-extrabold text-foreground mb-1 tracking-tight">₹{fmt(Math.round(res.emi))}</div>
                  <div className="text-sm text-muted-foreground font-medium">Total Interest: {fmtINR(Math.round(res.totalInterest))}</div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-left">
                    <thead><tr className="bg-secondary/40 border-b border-border text-[12px] font-bold text-muted-foreground uppercase tracking-wider">
                      <th className="p-2.5 pl-3">Detail</th><th className="p-2.5 pr-3 text-right">Amount</th>
                    </tr></thead>
                    <tbody className="divide-y divide-border/50 text-base">
                      {[
                        { label: "Monthly EMI", value: `₹${fmt(Math.round(res.emi))}` },
                        { label: "Principal Loan Amount", value: fmtINR(res.principal) },
                        { label: "Total Interest Payable", value: fmtINR(Math.round(res.totalInterest)) },
                        { label: "Total Amount Payable", value: fmtINR(Math.round(res.totalPayment)) },
                        { label: "Interest to Principal Ratio", value: `${((res.totalInterest / res.principal) * 100).toFixed(1)}%` },
                      ].map(row => (
                        <tr key={row.label} className="hover:bg-secondary/20">
                          <td className="p-2.5 pl-3 font-medium text-foreground">{row.label}</td>
                          <td className="p-2.5 pr-3 text-right font-semibold text-foreground">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-border bg-card">
                    <h3 className="text-sm font-bold text-foreground mb-3">Principal vs Interest</h3>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={res.pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                          {res.pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                        </Pie>
                        <Tooltip formatter={(v: any, n: string) => [fmtINR(v), n]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="p-4 rounded-xl border border-border bg-card">
                    <h3 className="text-sm font-bold text-foreground mb-3">Year-wise Payment Breakdown</h3>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={res.yearlyData.slice(0, 20)} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="year" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 9 }} tickFormatter={v => `₹${(v / 1e5).toFixed(0)}L`} />
                        <Tooltip formatter={(v: any, n: string) => [fmtINR(v), n === "principal" ? "Principal" : "Interest"]} labelFormatter={l => `Year ${l}`} />
                        <Legend />
                        <Bar dataKey="principal" name="Principal" stackId="a" fill="#6366f1" />
                        <Bar dataKey="interest" name="Interest" stackId="a" fill="#ef4444" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl border border-border bg-muted/30">
                  {[
                    { label: "Monthly EMI", value: `₹${fmt(Math.round(res.emi))}` },
                    { label: "Principal", value: fmtINR(res.principal) },
                    { label: "Total Interest", value: fmtINR(Math.round(res.totalInterest)) },
                    { label: "Total Payable", value: fmtINR(Math.round(res.totalPayment)) },
                  ].map(item => (
                    <div key={item.label} className="flex flex-col">
                      <span className="text-[12px] font-bold uppercase text-muted-foreground tracking-wider mb-0.5">{item.label}</span>
                      <span className="text-base font-extrabold text-foreground">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

</>
              </>
            )}
          </div>
        </div>

        <PopularCalculators exclude="/calculator/home-loan-emi-calculator-india" />
      </div>
    </>
  );
}
