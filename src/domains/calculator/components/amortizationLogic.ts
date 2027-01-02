import { amortize, pmt, totalInterest, yearlySchedule } from "@/lib/auto/autoFinance";
/**
 * amortizationLogic.ts — pure calculation core for AmortizationCalculator.
 * Moved verbatim from AmortizationCalculator.tsx so the math can be unit-tested.
 */
import type { AmortRow } from "./ui/AmortizationTable";

export interface AmortizationInputs {
  loanAmount: number;
  interestRate: number;
  loanTermYears: number;
  extraMonthlyPayment: number;
}

export interface AmortizationResults {
  loanAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPaid: number;
  monthsToPayoff: number;
  interestSaved: number;
  monthsSaved: number;

  chartData: { month: number; principal: number; interest: number; balance: number }[];
  summaryStats: { label: string; value: string }[];
  breakdown: { label: string; amount: string; isTotal?: boolean; colorClass?: string }[];

  monthlyRows: AmortRow[];
  yearlyRows: AmortRow[];
}

export const calculateAmortization = (inputs: AmortizationInputs): AmortizationResults | null => {
  const {
    loanAmount,
    interestRate,
    loanTermYears,
    extraMonthlyPayment
  } = inputs;

  if (!Number.isFinite(loanAmount) || loanAmount < 0.01 || loanAmount > 1e9 ||
      !Number.isFinite(interestRate) || interestRate < 0 || interestRate > 100 ||
      !Number.isFinite(extraMonthlyPayment) || extraMonthlyPayment < 0 || extraMonthlyPayment > 1e9 ||
      !Number.isInteger(loanTermYears) || loanTermYears < 1 || loanTermYears > 50) return null;
  const standardMonths = loanTermYears * 12;
  const standardMonthlyPayment = pmt(loanAmount, interestRate, loanTermYears);
  const standardTotalInterest = totalInterest(amortize(loanAmount, interestRate, loanTermYears));
  const accelerated = amortize(loanAmount, interestRate, loanTermYears, { extraMonthly: extraMonthlyPayment });
  const monthlyRows = accelerated.map(row => ({
    ...row, principal: row.principal + (row.extraPayment ?? 0),
    payment: row.payment + (row.extraPayment ?? 0), extraPayment: undefined,
  }));
  const yearlyRows = yearlySchedule(monthlyRows);
  const totalInterestPaid = totalInterest(monthlyRows);
  const monthsToPayoff = monthlyRows.length;
  const chartData = monthlyRows.filter(row => row.period % Math.max(1, Math.floor(monthsToPayoff / 60)) === 0 ||
    row.period === monthsToPayoff).map(row => ({ ...row, month: row.period }));

  const totalPaid = loanAmount + totalInterestPaid;
  const interestSaved = Math.max(0, standardTotalInterest - totalInterestPaid);
  const monthsSaved = Math.max(0, standardMonths - monthsToPayoff);

  const summaryStats = [
    { label: "Loan Amount", value: `$${loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Interest Rate", value: `${interestRate.toFixed(2)}%` },
    { label: "Original Term", value: `${loanTermYears} Years` },
    { label: "Actual Payoff Time", value: `${Math.floor(monthsToPayoff / 12)}y ${monthsToPayoff % 12}m` },
    { label: "Total Interest", value: `$${totalInterestPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Paid", value: `$${totalPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}` }
  ];

  const breakdown = [
    { label: "Principal Repayment", amount: `$${loanAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-primary" },
    { label: "Total Interest Paid", amount: `$${totalInterestPaid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-amber-500" },
    { label: "Total Cost of Financing", amount: `$${totalPaid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, isTotal: true }
  ];

  return {
    loanAmount,
    monthlyPayment: standardMonthlyPayment,
    totalInterest: totalInterestPaid,
    totalPaid,
    monthsToPayoff,
    interestSaved,
    monthsSaved,
    chartData,
    summaryStats,
    breakdown,
    monthlyRows,
    yearlyRows
  };
};
