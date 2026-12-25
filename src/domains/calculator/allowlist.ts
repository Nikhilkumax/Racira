/**
 * Allowlist of calculator slugs that remain publicly visible after demotion.
 * Keep list source: audit/FinalCalculatorlist01.txt (filtered to live, non-dose,
 * non-duplicate tools; pediatric-sofa-score-calculator also hidden -> 117 total).
 *
 * To preview hidden live calculators in local development only:
 *   SHOW_HIDDEN_CALCULATORS=true npm run dev
 * This flag has NO effect in production builds (NODE_ENV === "production").
 */
export const CALCULATOR_ALLOWLIST: readonly string[] = [
  "egg-quality-age-calculator",
  "metered-billing-cost-calculator",
  "repunit-length-calculator",
  "kaizen-event-savings-calculator",
  "sird-epidemic-model-calculator",
  "data-size-converter",
  "critical-density-of-universe-calculator",
  "solder-joint-reliability-calculator",
  "parrot-calorie-calculator",
  "impact-crater-diameter-estimator",
  "ddp-vs-exw-cost-comparison-calculator",
  "calorie-calculator",
  "trade-in-value-calculator",
  "hours-calculator",
  "gpa-calculator",
  "shipping-insurance-cost-calculator",
  "pmi-calculator",
  "cycling-calories-calculator",
  "aws-s3-cost-calculator",
  "basketball-shooting-percentage-calculator",
  "returns-processing-cost-calculator",
  "rv-loan-payment-calculator",
  "reaction-time-calculator",
  "personal-loan-payoff-calculator",
  "mortgage-points-calculator",
  "tax-refund-calculator",
  "alternator-output-calculator",
  "fha-loan-calculator",
  "cost-per-mile-calculator",
  "car-performance060-calculator",
  "radiator-size-calculator",
  "wetland-mitigation-ratio-calculator",
  "vehicle-reliability-score-calculator",
  "championship-points-calculator",
  "function-point-calculator",
  "mechanical-seal-pressure-calculator",
  "angel-investment-return-calculator",
  "ssd-tbw-calculator",
  "break-bulk-cargo-cost-calculator",
  "soccer-goals-per-game-calculator",
  "sale-leaseback-value-calculator",
  "histamine-intolerance-load-calculator",
  "gymnastics-difficulty-score-calculator",
  "car-registration-fee-calculator",
  "plan529-calculator",
  "home-loan-calculator",
  "auto-loan-calculator",
  "bike-loan-calculator",
  "boat-loan-calculator",
  "biweekly-mortgage-calculator",
  "home-loan-emi-calculator-india",
  "commercial-loan-calculator",
  "education-loan-calculator",
  "rv-loan-calculator",
  "payment-calculator",
  "amortization-calculator",
  "apr-calculator",
  "0-apr-promotion-payoff-calculator",
  "1031-exchange-timeline-calculator",
  "yield-to-maturity-calculator",
  "capital-asset-pricing-model-calculator",
  "yield-to-call-calculator",
  "zero-coupon-bond-calculator",
  "cagr-calculator",
  "rule-of-72-calculator",
  "loan-to-cost-ltc-ratio-calculator",
  "mortgage-recast-calculator",
  "business-loan-payment-calculator",
  "loan-origination-fee-calculator",
  "cash-back-vs-low-interest-calculator",
  "profitability-index-calculator",
  "forex-profit-calculator",
  "fixed-charge-coverage-ratio-calculator",
  "debt-to-asset-ratio-calculator",
  "total-debt-ratio-calculator",
  "gross-margin-calculator",
  "quick-ratio-calculator",
  "margin-of-safety-percentage-calculator",
  "annual-recurring-revenue-calculator",
  "glycemic-index-calculator",
  "body-frame-size-calculator",
  "mets-based-calorie-burn-calculator",
  "body-adiposity-index-bai-calculator",
  "healthy-weight-calculator",
  "perimeter-calculator",
  "angle-converter",
  "z-score-calculator",
  "nth-root-calculator",
  "coefficient-of-variation-calculator",
  "harmonic-mean-calculator",
  "number-sequence-calculator",
  "root-calculator",
  "acceleration-calculator",
  "avogadros-number-calculator",
  "mean-time-between-failures-mtbf-calculator",
  "youtube-revenue-calculator",
  "adsense-revenue-calculator",
  "margin-calculator",
  "inflation-adjusted-return-calculator",
  "hourly-wage-calculator",
  "microwave-wattage-conversion-calculator",
  "car-lease-calculator",
  "early-loan-payoff-savings-calculator",
  "total-loan-cost-calculator",
  "monthly-car-payment-to-annual-cost-calculator",
  "total-cost-of-ownership-calculator",
  "car-financing-interest-calculator",
  "car-affordability-calculator",
  "quarter-to-semester-credit-conversion-calculator",
  "adjustable-rate-mortgage-calculator",
  "asset-coverage-ratio-calculator",
  "buy-down-calculator",
  "gross-income-calculator",
  "housing-ratio-calculator",
  "net-income-calculator",
  "total-car-cost-per-mile-calculator",
  "miles-per-gallon-calculator-advanced",
];

export const CALCULATOR_ALLOWLIST_SET = new Set<string>(CALCULATOR_ALLOWLIST);

/**
 * True only in local development (never in production) when
 * SHOW_HIDDEN_CALCULATORS=true is set.
 */
export function isShowHiddenCalculatorsEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.SHOW_HIDDEN_CALCULATORS === "true"
  );
}

/**
 * Returns true if the given calculator slug is allowed to be visible.
 */
export function isCalculatorAllowed(slug: string | undefined | null): boolean {
  if (!slug) return false;
  if (isShowHiddenCalculatorsEnabled()) return true;
  return CALCULATOR_ALLOWLIST_SET.has(slug);
}
