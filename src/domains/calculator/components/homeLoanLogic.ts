/**
 * homeLoanLogic.ts — pure calculation core for HomeLoanCalculator.
 * Moved verbatim from HomeLoanCalculator.tsx so the math can be unit-tested.
 */
import { amortize, pmt, totalInterest, yearlySchedule } from "@/lib/auto/autoFinance";
import type { AmortRow } from "./ui/AmortizationTable";

export interface HomeLoanInputs {
  propertyPrice: number;
  downPaymentPct: number;
  downPaymentAmt: number;
  dpMode: "percent" | "amount";
  interestRate: number;
  loanTerm: number;
  annualPropertyTax: number;
  annualInsurance: number;
  monthlyHoa: number;
}

export interface HomeLoanResults {
  loanAmount: number;
  monthlyPI: number;
  monthlyTax: number;
  monthlyInsurance: number;
  totalMonthlyPayment: number;
  totalInterestPaid: number;
  totalPrincipalPaid: number;
  totalCostOfLoan: number;
  payoffYear: number;
  chartData: { name: string; value: number; color: string }[];
  summaryStats: { label: string; value: string }[];
  breakdown: { label: string; monthly: string; total: string; isTotal?: boolean; colorClass?: string }[];
  yearlyRows: AmortRow[];
  monthlyRows: AmortRow[];
}

export const calculateHomeLoan = (inputs: HomeLoanInputs): HomeLoanResults | null => {
  const {
    propertyPrice,
    downPaymentPct,
    downPaymentAmt,
    dpMode,
    interestRate,
    loanTerm,
    annualPropertyTax,
    annualInsurance,
    monthlyHoa,
  } = inputs;

  if (!["amount", "percent"].includes(dpMode) ||
      ![propertyPrice, annualPropertyTax, annualInsurance, monthlyHoa].every(value =>
        Number.isFinite(value) && value >= 0 && value <= 1e9
      ) || propertyPrice === 0 || !Number.isFinite(interestRate) || interestRate < 0 || interestRate > 100 ||
      !Number.isInteger(loanTerm) || loanTerm < 1 || loanTerm > 50 ||
      (dpMode === "percent" && (!Number.isFinite(downPaymentPct) || downPaymentPct < 0 || downPaymentPct > 100))) return null;
  const actualDownPayment = dpMode === "percent" ? propertyPrice * (downPaymentPct / 100) : downPaymentAmt;
  if (!Number.isFinite(actualDownPayment) || actualDownPayment < 0 || actualDownPayment > propertyPrice) return null;
  const loanAmount = Math.round((propertyPrice - actualDownPayment) * 100) / 100;
  const monthlyPI = pmt(loanAmount, interestRate, loanTerm);

  const monthlyTax = annualPropertyTax / 12;
  const monthlyInsurance = annualInsurance / 12;
  const totalMonthlyPayment = monthlyPI + monthlyTax + monthlyInsurance + monthlyHoa;

  const monthlyRows = amortize(loanAmount, interestRate, loanTerm);
  const yearlyRows = yearlySchedule(monthlyRows);
  const totalInterestPaid = totalInterest(monthlyRows);

  const totalPrincipalPaid = loanAmount;

  const totalTaxes = annualPropertyTax * loanTerm;
  const totalIns = annualInsurance * loanTerm;
  const totalHoa = monthlyHoa * 12 * loanTerm;

  const totalCostOfLoan = totalPrincipalPaid + totalInterestPaid + totalTaxes + totalIns + totalHoa;

  const currentYear = new Date().getFullYear();
  const payoffYear = currentYear + monthlyRows.length / 12;

  const chartData = [
    { name: "Principal & Interest", value: monthlyPI, color: "hsl(var(--primary))" },
    { name: "Property Tax", value: monthlyTax, color: "#10b981" },
    { name: "Home Insurance", value: monthlyInsurance, color: "#f59e0b" },
    { name: "HOA Fees", value: monthlyHoa, color: "#8b5cf6" },
  ].filter(d => d.value > 0);

  const summaryStats = [
    { label: "Loan Amount", value: `$${loanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Interest Paid", value: `$${totalInterestPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Taxes & Fees", value: `$${(totalTaxes + totalIns + totalHoa).toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Loan and listed ownership costs", value: `$${totalCostOfLoan.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Scheduled payments", value: monthlyRows.length.toString() },
    { label: "Down Payment", value: `$${actualDownPayment.toLocaleString("en-US", { maximumFractionDigits: 0 })}` }
  ];

  const breakdown = [
    { label: "Principal & Interest", monthly: `$${monthlyPI.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, total: `$${(totalPrincipalPaid + totalInterestPaid).toLocaleString("en-US", { maximumFractionDigits: 0 })}`, colorClass: "text-primary" },
    { label: "Property Tax", monthly: `$${monthlyTax.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, total: `$${totalTaxes.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, colorClass: "text-emerald-500" },
    { label: "Home Insurance", monthly: `$${monthlyInsurance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, total: `$${totalIns.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, colorClass: "text-amber-500" },
    { label: "HOA Fees", monthly: `$${monthlyHoa.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, total: `$${totalHoa.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, colorClass: "text-violet-500" },
    { label: "Total Payment", monthly: `$${totalMonthlyPayment.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, total: `$${totalCostOfLoan.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, isTotal: true }
  ];

  return {
    loanAmount,
    monthlyPI,
    monthlyTax,
    monthlyInsurance,
    totalMonthlyPayment,
    totalInterestPaid,
    totalPrincipalPaid,
    totalCostOfLoan,
    payoffYear,
    chartData,
    summaryStats,
    breakdown,
    monthlyRows,
    yearlyRows
  };
};
