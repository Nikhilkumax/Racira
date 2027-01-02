"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";

export function calculateHourly(salary: number, hours: number, days: number, weeks: number) {
  if (!Number.isFinite(salary) || salary < 0 || salary > 1e12 || !Number.isFinite(hours) || hours < 0.01 ||
      !Number.isInteger(days) || days < 1 || days > 7 || hours > days * 24 ||
      !Number.isFinite(weeks) || weeks < .01 || weeks > 53) return null;
  const weekly = salary / weeks;
  return { hourly: weekly / hours, daily: weekly / days, weekly, twoWeeks: weekly * 2, monthly: salary / 12, totalHours: hours * weeks };
}

export default function HourlyWageCalculator() {
  return <NumericCalculator slug="hourly-wage-calculator"
    fields={[
      { id: "salary", label: "Annual gross pay for the scheduled weeks ($)", initial: 65000 },
      { id: "hours", label: "Paid hours per working week", initial: 40 },
      { id: "days", label: "Paid days per working week", initial: 5 },
      { id: "weeks", label: "Paid working weeks in the year", initial: 52 },
    ]}
    error="Use non-negative annual pay, positive paid hours and weeks, and 1–7 whole workdays per week."
    evaluate={({ salary, hours, days, weeks }) => {
      const r = calculateHourly(salary, hours, days, weeks);
      return r && { label: "Equivalent gross pay per hour", value: usd(r.hourly), details: [
        ["Per paid workday", usd(r.daily)], ["Per paid working week", usd(r.weekly)], ["Per two paid working weeks", usd(r.twoWeeks)],
        ["Average calendar month", usd(r.monthly)], ["Total paid hours", number(r.totalHours)],
      ] };
    }}
  />;
}
