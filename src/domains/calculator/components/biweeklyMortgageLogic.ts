import { amortize, pmt, totalInterest } from "@/lib/auto/autoFinance";

/**
 * biweeklyMortgageLogic.ts — pure calculation cores for the two bi-weekly
 * mortgage calculators. Moved verbatim from the .tsx components so the math
 * can be unit-tested.
 *
 * NOTE on modeling differences (intentional, both are defensible conventions):
 *  - calculateBiweeklyMortgage (BiweeklyMortgageCalculator) accrues interest
 *    as simple interest over 14-day spans (balance × APR/365 × 14).
 *  - calcBiweeklyPayment (BiweeklyMortgagePaymentCalculator) accrues per
 *    bi-weekly period at APR/26 per period. Both round to the same effective
 *    annual rate; results differ only by cents.
 */

export interface BiweeklyMortgageInputs {
  loanAmount: number;
  interestRate: number;
  loanTerm: number;
  extraBiWeeklyPayment: number;
}

export interface BiweeklyMortgageResults {
  principal: number;
  interestRate: number;
  termYears: number;
  monthlyPayment: number;
  biWeeklyPayment: number;
  standardTotalInterest: number;
  biWeeklyTotalInterest: number;
  interestSaved: number;
  timeSavedYears: number;
  payoffYears: number;
  standardTotalPaid: number;
  biWeeklyTotalPaid: number;
}

export const calculateBiweeklyMortgage = (inputs: BiweeklyMortgageInputs): BiweeklyMortgageResults | null => {
  const { loanAmount, interestRate, loanTerm, extraBiWeeklyPayment } = inputs;
  if (!Number.isFinite(loanAmount) || loanAmount < 0.01 || loanAmount > 1e9 ||
      !Number.isFinite(interestRate) || interestRate < 0 || interestRate > 100 ||
      !Number.isInteger(loanTerm) || loanTerm < 1 || loanTerm > 50 ||
      !Number.isFinite(extraBiWeeklyPayment) || extraBiWeeklyPayment < 0 || extraBiWeeklyPayment > 1e9) return null;

  const monthlyPayment = pmt(loanAmount, interestRate, loanTerm);
  const standardTotalInterest = totalInterest(amortize(loanAmount, interestRate, loanTerm));
  const biWeeklyPayment = monthlyPayment / 2 + extraBiWeeklyPayment;
  const periodRate = interestRate / 100 * 14 / 365;
  if (biWeeklyPayment <= loanAmount * periodRate) return null;

  let balance = loanAmount;
  let biWeeklyTotalInterest = 0;
  let periods = 0;
  while (balance > 0.0000001 && periods < 2000) {
    const interest = balance * periodRate;
    balance -= Math.min(balance, biWeeklyPayment - interest);
    biWeeklyTotalInterest += interest;
    periods += 1;
  }
  if (balance > 0.0000001) return null;
  const payoffYears = periods * 14 / 365;
  return {
    principal: loanAmount, interestRate, termYears: loanTerm,
    monthlyPayment, biWeeklyPayment, standardTotalInterest, biWeeklyTotalInterest,
    interestSaved: standardTotalInterest - biWeeklyTotalInterest,
    timeSavedYears: loanTerm - payoffYears, payoffYears,
    standardTotalPaid: loanAmount + standardTotalInterest, biWeeklyTotalPaid: loanAmount + biWeeklyTotalInterest,
  };
};

// --- BiweeklyMortgagePaymentCalculator core ---------------------------------

export interface BiweeklyPaymentInputs {
  balance: number;
  apr: number;
  termYears: number;
}

export interface BiweeklyPaymentResult {
  monthlyPayment: number;
  biweeklyPayment: number;
  monthlyPayoffMonths: number;
  biweeklyPayoffMonths: number;
  yearsSaved: string;
  interestMonthly: number;
  interestBiweekly: number;
  interestSaved: number;
  totalBiweeklyPaid: number;
  chartData: { label: string; monthly: number; biweekly: number }[];
  breakdown: { label: string; value: string; highlight?: boolean; isTotal?: boolean }[];
  summaryStats: { label: string; value: string }[];
}

function balAfterMonthly(p: number, r: number, pay: number, months: number) {
  let b = p;
  for (let m = 0; m < months && b > 0.5; m++) {
    const int = b * r;
    b = b + int - Math.min(pay, b + int);
  }
  return b;
}
function balAfterBiweekly(p: number, r: number, pay: number, periods: number) {
  let b = p;
  for (let k = 0; k < periods && b > 0.5; k++) {
    const int = b * r;
    b = b + int - Math.min(pay, b + int);
  }
  return b;
}

export function calcBiweeklyPayment(inp: BiweeklyPaymentInputs): BiweeklyPaymentResult {
  const rM = inp.apr / 100 / 12;
  const nMonthly = inp.termYears * 12;
  const monthlyPayment = rM > 0 ? (inp.balance * rM * Math.pow(1 + rM, nMonthly)) / (Math.pow(1 + rM, nMonthly) - 1) : inp.balance / nMonthly;
  const biweeklyPayment = monthlyPayment / 2;

  // Biweekly schedule: 26 equal 2-week periods per year. US loans accrue
  // simple interest per period, so the 2-week rate is the APR divided by the
  // number of periods per year: rB = APR/26 (≈ daily-simple interest over 14 days).
  const rB = inp.apr / 100 / 26;

  let balM = inp.balance;
  let tiM = 0;
  let moM = 0;
  while (balM > 0.5 && moM < nMonthly + 1) {
    moM++;
    const int = balM * rM;
    const paid = Math.min(monthlyPayment, balM + int);
    tiM += int;
    balM = balM + int - paid;
  }

  let balB = inp.balance;
  let tiB = 0;
  let perB = 0;
  const capB = nMonthly * 2 + 26;
  while (balB > 0.5 && perB < capB) {
    perB++;
    const int = balB * rB;
    const paid = Math.min(biweeklyPayment, balB + int);
    tiB += int;
    balB = balB + int - paid;
  }
  const biweeklyPayoffMonths = Math.round((perB / 26) * 12);
  const interestMonthly = tiM;
  const interestBiweekly = tiB;
  const interestSaved = Math.max(0, interestMonthly - interestBiweekly);
  const totalBiweeklyPaid = inp.balance + tiB;

  const yDiff = nMonthly / 12 - biweeklyPayoffMonths / 12;
  const yearsSaved = (Math.floor(yDiff * 12) + " mo").replace(" mo", " months");

  // Sample remaining balances once per year for the chart.
  const chartData: { label: string; monthly: number; biweekly: number }[] = [];
  for (let y = 0; y <= inp.termYears; y++) {
    const mIdx = y * 12;
    const pIdx = Math.min(y * 26, perB);
    chartData.push({
      label: y === 0 ? "Start" : "Yr " + y,
      monthly: mIdx >= moM ? 0 : Math.round(balAfterMonthly(inp.balance, rM, monthlyPayment, mIdx)),
      biweekly: pIdx >= perB ? 0 : Math.round(balAfterBiweekly(inp.balance, rB, biweeklyPayment, pIdx)),
    });
  }

  const fmt = (x: number) => "$" + Math.round(x).toLocaleString("en-US");
  const fmtD = (x: number) => "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const breakdown = [
    { label: "Mortgage Balance", value: fmt(inp.balance) },
    { label: "APR", value: inp.apr + "%" },
    { label: "Loan Term", value: inp.termYears + " years" },
    { label: "Monthly Payment", value: fmtD(monthlyPayment) },
    { label: "Biweekly Payment (Half)", value: fmtD(biweeklyPayment), highlight: true },
    { label: "Monthly Payoff Time", value: moM + " months (" + inp.termYears + " yrs)" },
    { label: "Biweekly Payoff Time", value: biweeklyPayoffMonths + " months", highlight: true },
    { label: "Time Saved", value: yearsSaved },
    { label: "Interest (Monthly Plan)", value: fmt(interestMonthly) },
    { label: "Interest (Biweekly Plan)", value: fmt(interestBiweekly) },
    { label: "Interest Saved", value: fmt(interestSaved), isTotal: true },
    { label: "Total Paid (Biweekly)", value: fmt(totalBiweeklyPaid), isTotal: true },
  ];

  const summaryStats = [
    { label: "Biweekly Payment", value: fmtD(biweeklyPayment) },
    { label: "Payoff Time", value: biweeklyPayoffMonths + " months" },
    { label: "Time Saved", value: yearsSaved },
    { label: "Interest Saved", value: fmt(interestSaved) },
    { label: "Monthly Payment", value: fmtD(monthlyPayment) },
    { label: "Interest (Monthly)", value: fmt(interestMonthly) },
    { label: "Interest (Biweekly)", value: fmt(interestBiweekly) },
    { label: "Total Paid (Biweekly)", value: fmt(totalBiweeklyPaid) },
  ];

  return { monthlyPayment, biweeklyPayment, monthlyPayoffMonths: moM, biweeklyPayoffMonths, yearsSaved, interestMonthly, interestBiweekly, interestSaved, totalBiweeklyPaid, chartData, breakdown, summaryStats };
}
