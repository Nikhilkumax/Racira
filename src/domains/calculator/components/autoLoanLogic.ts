/**
 * autoLoanLogic.ts — pure calculation core for AutoLoanCalculator.
 * Moved verbatim from AutoLoanCalculator.tsx so the math can be unit-tested.
 */
import { amortize, pmt, totalInterest, totalPaid, yearlySchedule } from "@/lib/auto/autoFinance";
import type { AmortRow } from "./ui/AmortizationTable";

export interface AutoLoanInputs {
  vehiclePrice: number;
  downPaymentAmt: number;
  tradeInValue: number;
  amountOwedOnTradeIn: number;
  salesTaxRate: number;
  subtractTradeForSalesTax: boolean;
  taxableAccessories?: number;
  titleAndRegistrationFees: number;
  otherDealerFees: number;
  cashIncentives: number;
  interestRate: number;
  loanTermMonths: number;
  includeTaxAndFeesInLoan: boolean;
}

export interface AutoLoanResults {
  termMonths: number;
  interestRate: number;
  totalLoanAmount: number;
  monthlyPayment: number;
  totalInterestPaid: number;
  totalPrincipalPaid: number;
  totalSalesTax: number;
  totalFees: number;
  cashAtPurchase: number;
  totalCostOfVehicle: number;
  payoffDate: string;
  chartData: { name: string; value: number; color: string }[];
  summaryStats: { label: string; value: string }[];
  breakdown: { label: string; amount: string; isTotal?: boolean; colorClass?: string }[];
  monthlyRows: AmortRow[];
  yearlyRows: AmortRow[];
}

export const calculateAutoLoan = (inputs: AutoLoanInputs): AutoLoanResults | null => {
  const {
    vehiclePrice,
    downPaymentAmt,
    tradeInValue,
    amountOwedOnTradeIn,
    salesTaxRate,
    subtractTradeForSalesTax,
    taxableAccessories = 0,
    titleAndRegistrationFees,
    otherDealerFees,
    cashIncentives,
    interestRate,
    loanTermMonths,
    includeTaxAndFeesInLoan
  } = inputs;

  if (![vehiclePrice, downPaymentAmt, tradeInValue, amountOwedOnTradeIn, titleAndRegistrationFees,
    otherDealerFees, cashIncentives, taxableAccessories].every(value => Number.isFinite(value) && value >= 0 && value <= 1e9) ||
      vehiclePrice === 0 || ![salesTaxRate, interestRate].every(value => Number.isFinite(value) && value >= 0 && value <= 100) ||
      !Number.isInteger(loanTermMonths) || loanTermMonths < 1 || loanTermMonths > 360) return null;

  const netTradeInEquity = tradeInValue - amountOwedOnTradeIn;
  const priceWithAccessories = vehiclePrice + taxableAccessories;
  const taxableAmount = Math.max(0, priceWithAccessories - (subtractTradeForSalesTax ? tradeInValue : 0));
  const totalSalesTax = Math.round(taxableAmount * salesTaxRate) / 100;
  const totalFees = titleAndRegistrationFees + otherDealerFees;
  const settlement = priceWithAccessories - netTradeInEquity - cashIncentives;
  const due = settlement + totalSalesTax + totalFees;
  if (downPaymentAmt > due || cashIncentives > priceWithAccessories) return null;

  const taxAndFeesInCash = includeTaxAndFeesInLoan ? 0 : totalSalesTax + totalFees;
  const totalLoanAmount = Math.max(0, Math.round((due - downPaymentAmt - taxAndFeesInCash) * 100) / 100);
  const monthlyPayment = pmt(totalLoanAmount, interestRate, loanTermMonths / 12);
  const monthlyRows = amortize(totalLoanAmount, interestRate, loanTermMonths / 12);
  const yearlyRows = yearlySchedule(monthlyRows);
  const totalPrincipalPaid = totalLoanAmount;
  const totalInterestPaid = totalInterest(monthlyRows);
  const cashAtPurchase = Math.max(0, due - totalLoanAmount);
  const totalCostOfVehicle = cashAtPurchase + totalPaid(monthlyRows);
  const payoffDate = monthlyRows.length === 0 ? "No loan" : `After ${monthlyRows.length} payments`;

  const chartData = [
    { name: "Financed amount", value: totalLoanAmount, color: "hsl(var(--primary))" },
    { name: "Total Interest", value: totalInterestPaid, color: "#f59e0b" },
    { name: "Cash at purchase", value: cashAtPurchase, color: "#10b981" },
  ].filter(d => d.value > 0);

  const summaryStats = [
    { label: "Total Loan Amount", value: `$${totalLoanAmount.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Interest Paid", value: `$${totalInterestPaid.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Total Taxes & Fees", value: `$${(totalSalesTax + totalFees).toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Out of Pocket at Purchase", value: `$${cashAtPurchase.toLocaleString("en-US", { maximumFractionDigits: 0 })}` },
    { label: "Payoff", value: payoffDate },
    { label: "Total cash outlay", value: `$${totalCostOfVehicle.toLocaleString("en-US", { maximumFractionDigits: 0 })}` }
  ];

  const breakdown = [
    { label: "Price and financed accessories", amount: `$${priceWithAccessories.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-primary" },
    { label: "Total Interest", amount: `$${totalInterestPaid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-amber-500" },
    { label: "Sales Tax", amount: `$${totalSalesTax.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-emerald-500" },
    { label: "Dealer & Title Fees", amount: `$${totalFees.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-blue-500" },
    { label: "Net Trade-In Equity", amount: `${netTradeInEquity < 0 ? "+" : "−"}$${Math.abs(netTradeInEquity).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-muted-foreground" },
    { label: "Cash Incentives", amount: `-$${cashIncentives.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, colorClass: "text-muted-foreground" },
    { label: "Total cash outlay", amount: `$${totalCostOfVehicle.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, isTotal: true }
  ];

  return {
    termMonths: loanTermMonths,
    interestRate,
    totalLoanAmount,
    monthlyPayment,
    totalInterestPaid,
    totalPrincipalPaid,
    totalSalesTax,
    totalFees,
    cashAtPurchase,
    totalCostOfVehicle,
    payoffDate,
    chartData,
    summaryStats,
    breakdown,
    monthlyRows,
    yearlyRows
  };
};
