"use client";

import NumericCalculator, { number, usd } from "./ui/NumericCalculator";

export function calculateAdsense(mode: string, pages: number, rpm: number, adsPerPage: number, ctr: number, cpc: number) {
  if (!Number.isFinite(pages) || pages < 0 || pages > 1e9) return null;
  if (mode === "rpm") {
    if (!Number.isFinite(rpm) || rpm < 0 || rpm > 1e9) return null;
    return { daily: pages * rpm / 1000, impressions: null, clicks: null, effectiveRpm: pages > 0 ? rpm : null };
  }
  if (mode !== "cpc" || ![adsPerPage, ctr, cpc].every(value => Number.isFinite(value) && value >= 0) ||
      adsPerPage > 1000 || ctr > 100 || cpc > 1e9) return null;
  const impressions = pages * adsPerPage;
  const clicks = impressions * ctr / 100;
  const daily = clicks * cpc;
  return { daily, impressions, clicks, effectiveRpm: pages > 0 ? daily * 1000 / pages : null };
}

export default function AdsenseRevenueCalculator() {
  return <NumericCalculator slug="adsense-revenue-calculator"
    modes={[{ id: "rpm", label: "Estimate using page RPM" }, { id: "cpc", label: "Estimate click-priced revenue" }]}
    fields={[
      { id: "pages", label: "Average page views per day", initial: 5000 },
      { id: "rpm", label: "Earnings per 1,000 page views ($)", initial: 5, modes: ["rpm"] },
      { id: "adsPerPage", label: "Recorded ad impressions per page view", initial: 2, modes: ["cpc"] },
      { id: "ctr", label: "Click-through rate per ad impression (%)", initial: 1, modes: ["cpc"] },
      { id: "cpc", label: "Average publisher earnings per click ($)", initial: 0.25, modes: ["cpc"] },
    ]}
    error="Enter non-negative traffic and earnings assumptions. A click-through rate must be between 0% and 100%."
    evaluate={({ pages, rpm, adsPerPage, ctr, cpc }, mode) => {
      const r = calculateAdsense(mode, pages, rpm, adsPerPage, ctr, cpc);
      if (!r) return null;
      const details: [string, string][] = [
        ["Estimated daily earnings", usd(r.daily)], ["Estimated 365-day earnings", usd(r.daily * 365)],
        ["Modeled page RPM", r.effectiveRpm === null ? "Unavailable with zero page views" : usd(r.effectiveRpm)],
      ];
      if (r.impressions !== null && r.clicks !== null) details.push(["Estimated daily ad impressions", number(r.impressions)], ["Estimated daily clicks", number(r.clicks)]);
      return { label: "Estimated 30-day earnings", value: usd(r.daily * 30), details };
    }}
  />;
}
