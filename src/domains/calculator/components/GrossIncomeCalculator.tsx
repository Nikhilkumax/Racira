"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";

export function calculateGrossIncome(period: string, pay: number, hours: number, days: number, weeks: number) {
  if (!Number.isFinite(pay) || pay < 0 || pay > 1e12) return null;
  const counts: Record<string, number> = { annual: 1, monthly: 12, "semi-monthly": 24, biweekly: weeks / 2,
    weekly: weeks, daily: days * weeks, hourly: hours * weeks };
  const count = Object.hasOwn(counts, period) ? counts[period] : NaN;
  if (!Number.isFinite(count) || count <= 0 || (["biweekly", "weekly", "daily", "hourly"].includes(period) &&
      (!Number.isFinite(weeks) || weeks <= 0 || weeks > 53)) ||
      (period === "daily" && (!Number.isInteger(days) || days < 1 || days > 7)) ||
      (period === "hourly" && (!Number.isFinite(hours) || hours <= 0 || hours > 168))) return null;
  const annual = pay * count;
  return { annual, monthly: annual / 12, semiMonthly: annual / 24, calendarBiweekly: annual / 26 };
}

export default function GrossIncomeCalculator() {
  return <NumericCalculator slug="gross-income-calculator"
    modes={[{ id: "hourly", label: "Hourly" }, { id: "daily", label: "Daily" }, { id: "weekly", label: "Weekly" },
      { id: "biweekly", label: "Every two paid weeks" }, { id: "semi-monthly", label: "Semimonthly" },
      { id: "monthly", label: "Monthly" }, { id: "annual", label: "Annual" }]}
    fields={[
      { id: "pay", label: "Gross amount for the selected period ($)", initial: 35 },
      { id: "hours", label: "Paid hours per working week", initial: 40, modes: ["hourly"] },
      { id: "days", label: "Paid days per working week", initial: 5, modes: ["daily"] },
      { id: "weeks", label: "Paid weeks in the year", initial: 52, modes: ["hourly", "daily", "weekly", "biweekly"] },
    ]}
    error="Use non-negative gross pay and valid positive schedule inputs for the selected period."
    evaluate={({ pay, hours, days, weeks }, mode) => {
      const r = calculateGrossIncome(mode, pay, hours, days, weeks);
      return r && { label: "Annualized gross income", value: usd(r.annual), details: [
        ["Average calendar month", usd(r.monthly)], ["Equivalent semimonthly amount", usd(r.semiMonthly)],
        ["Equivalent amount assuming 26 payments a year", usd(r.calendarBiweekly)],
      ] };
    }}
  />;
}
