"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";

export function calculateYoutube(viewsPerDay: number, rpm: number) {
  if (![viewsPerDay, rpm].every(value => Number.isFinite(value) && value >= 0 && value <= 1e9)) return null;
  const daily = viewsPerDay * rpm / 1000;
  return { daily, month: daily * 30, year: daily * 365, annualViews: viewsPerDay * 365 };
}

export default function YoutubeRevenueCalculator() {
  return <NumericCalculator slug="youtube-revenue-calculator"
    fields={[
      { id: "views", label: "Average daily video views", initial: 10000 },
      { id: "rpm", label: "Entered creator revenue per 1,000 matching views ($)", initial: 4.5 },
    ]}
    error="Enter non-negative daily views and a non-negative creator RPM."
    evaluate={({ views, rpm }) => {
      const r = calculateYoutube(views, rpm);
      return r && { label: "Estimated 30-day revenue", value: usd(r.month), details: [
        ["Daily estimate", usd(r.daily)], ["365-day estimate", usd(r.year)], ["Views in the 365-day scenario", number(r.annualViews, 0)],
      ] };
    }}
  />;
}
