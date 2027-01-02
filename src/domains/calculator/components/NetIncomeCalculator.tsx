"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateNetIncome(gross: number, taxItems: number[], deductionItems: number[]) {
  const taxes = sumBalances(taxItems);
  const deductions = sumBalances(deductionItems);
  if (sumBalances([gross]) === null || taxes === null || deductions === null) return null;
  const net = gross - taxes - deductions;
  return { net, taxes, deductions, monthly: net / 12, biweekly: net / 26, taxShare: gross > 0 ? taxes / gross * 100 : null };
}

export default function NetIncomeCalculator() {
  return <NumericCalculator slug="net-income-calculator"
    fields={[
      { id: "gross", label: "Annual gross pay ($)", initial: 75000 },
      { id: "federal", label: "Annual federal tax withheld ($)", initial: 9000 },
      { id: "state", label: "Annual state tax withheld ($)", initial: 3000 },
      { id: "local", label: "Annual local tax withheld ($)", initial: 0 },
      { id: "payroll", label: "Annual employee payroll taxes withheld ($)", initial: 5000 },
      { id: "health", label: "Annual employee health deductions ($)", initial: 1800 },
      { id: "retirement", label: "Annual employee retirement contributions withheld ($)", initial: 3750 },
      { id: "other", label: "Other annual deductions withheld ($)", initial: 0 },
    ]}
    error="Use non-negative annual amounts from the same pay records or a consistent budget scenario."
    evaluate={({ gross, federal, state, local, payroll, health, retirement, other }) => {
      const r = calculateNetIncome(gross, [federal, state, local, payroll], [health, retirement, other]);
      return r && { label: "Estimated annual net pay", value: usd(r.net), details: [
        ["Taxes entered", usd(r.taxes)], ["Other deductions entered", usd(r.deductions)], ["Average calendar month", usd(r.monthly)],
        ["Equivalent payment at 26 per year", usd(r.biweekly)], ["Taxes entered as share of gross", r.taxShare === null ? "Unavailable with zero gross pay" : percent(r.taxShare)],
      ] };
    }}
  />;
}
