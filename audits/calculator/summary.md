# Calculator Domain Read-Only Audit Summary

- **Total `status: "live"` registry entries:** 1807
- **Classification:** 1635 real (1632 unique slugs), 76 alias (HTTP 301), 0 stub, 96 held-back (61 HTTP 410, 35 HTTP 200 `noindex`)
- **GSC Data:** `audits/calculator/gsc.csv` not provided (0 `P1` entries; GSC columns left blank)
- **Templated Content Comparison:** 26 of 1632 unique real calculators share ≥1 templated paragraph (after replacing calculator names & numbers with placeholders)

## Counts by Suggested Bucket
| Bucket | Count |
|---|---|
| keep-candidate | 1022 |
| small-update | 610 |

## Counts by Severity
| Severity | Count |
|---|---|
| critical | 284 |
| medium | 285 |
| minor | 173 |
| none | 890 |

## Counts by Priority
| Priority | Count |
|---|---|
| P1 | 0 |
| P2 | 189 |
| P3 | 261 |
| P4 | 1182 |

## `NOT_TESTED` Counts
Total `NOT_TESTED` test cells: **354**

| Test Column | `NOT_TESTED` Count |
|---|---|
| test_default | 0 |
| test_typical_realistic | 30 |
| test_zero | 50 |
| test_blank | 33 |
| test_negative | 53 |
| test_very_large | 53 |
| test_long_decimal | 135 |

## Common Failures
| Failure Pattern | Occurrences |
|---|---|
| stale result with validation message | 826 |
| stale result with no message | 543 |
| NaN | 114 |
| input silently changed without message | 99 |
| undefined | 91 |
| Tab froze / timeout >6s | 87 |
| Infinity | 74 |
| Minified React error #422 | 69 |
| visit https://react.dev/errors/422 for the full message or use the non-minified  | 69 |
| output unchanged between default and typical | 67 |
| impossible negative Loan Amount | 32 |
| locator.fill: Error: Malformed value | 10 |
| NaN, undefined | 8 |
| Invalid array length | 7 |
| NaN, Infinity | 6 |
| Cannot read properties of undefined | 2 |
| HTTP 200 | 1 |

## Held-Back Leak Check (96 Held-Back Slugs)
- **Sitemaps checked:** 14 calculator sitemaps
- **Sitemap leaks:** 0
- **Internal link / manifest leaks:** 163

| File | Held-Back Slug References |
|---|---|
| `src/generated/live-manifest.json` | 35 |
| `src/domains/calculator/components/AccelerationEstimatorCalculator.tsx` | 2 |
| `src/domains/calculator/components/BoatLoanPaymentCalculator.tsx` | 2 |
| `src/domains/calculator/components/CarbonDatingCalculator.tsx` | 2 |
| `src/domains/calculator/components/CatAgeCalculator.tsx` | 2 |
| `src/domains/calculator/components/CeilingFloorCalculator.tsx` | 2 |
| `src/domains/calculator/components/ConsolidationLoanRateCalculator.tsx` | 2 |
| `src/domains/calculator/components/ConstructionLoanInterestCalculator.tsx` | 2 |
| `src/domains/calculator/components/CookingTemperatureConverter.tsx` | 2 |
| `src/domains/calculator/components/CoordinateGeometryCalculator.tsx` | 2 |
| `src/domains/calculator/components/CountdownCalculator.tsx` | 2 |
| `src/domains/calculator/components/CovarianceCalculator.tsx` | 2 |
| `src/domains/calculator/components/CpmCalculator.tsx` | 2 |
| `src/domains/calculator/components/CsuGpaCalculator.tsx` | 2 |
| `src/domains/calculator/components/CtrCalculator.tsx` | 2 |
| `src/domains/calculator/components/CurrencyConverter.tsx` | 2 |
| `src/domains/calculator/components/CustomerRetentionRateCalculator.tsx` | 2 |
| `src/domains/calculator/components/CylinderCalculator.tsx` | 2 |
| `src/domains/calculator/components/DecimalToFractionConverter.tsx` | 2 |
| `src/domains/calculator/components/DensityConverter.tsx` | 2 |

## Critical Failures (284 total, sorted by Priority P1→P4)
| Priority | Slug | Category | Loads | Failure Detail |
|---|---|---|---|---|
| P2 | `0-apr-promotion-payoff-calculator` | FINANCE | PASS | blank: NaN |
| P2 | `15-year-vs-30-year-mortgage-comparison` | FINANCE | PASS | very_large: NaN |
| P2 | `auto-loan-calculator` | FINANCE | PASS | zero: Infinity; blank: Infinity; negative: undefined; long_decimal: undefined |
| P2 | `auto-loan-vs-lease-comparison-calculator` | FINANCE | PASS | very_large: impossible negative Loan Amount |
| P2 | `balloon-mortgage-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: NaN |
| P2 | `bike-loan-calculator` | FINANCE | PASS | zero: Infinity; blank: Infinity; negative: undefined; long_decimal: undefined |
| P2 | `biweekly-mortgage-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: NaN |
| P2 | `bridge-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `business-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `business-loan-payment-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: NaN, undefined |
| P2 | `buy-down-calculator` | EVERYDAY_LIFE | PASS | very_large: NaN |
| P2 | `cagr-calculator` | FINANCE | PASS | negative: input silently changed without message; very_large: Tab froze / timeout >6s |
| P2 | `canadian-mortgage-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `car-loan-calculator` | EVERYDAY_LIFE | PASS | very_large: impossible negative Loan Amount |
| P2 | `compound-interest-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P2 | `construction-loan-draw-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `credit-card-annual-fee-breakeven-calculator` | FINANCE | PASS | zero: Tab froze / timeout >6s |
| P2 | `credit-card-payoff-calculator` | FINANCE | PASS | very_large: Infinity |
| P2 | `debt-avalanche-calculator` | FINANCE | PASS | very_large: Infinity |
| P2 | `debt-payoff-calculator` | FINANCE | PASS | very_large: NaN, Infinity |
| P2 | `debt-payoff-timeline-calculator` | FINANCE | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P2 | `debt-ratio-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P2 | `debt-service-coverage-ratio-dscr-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P2 | `debt-to-equity-personal-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P2 | `debt-to-income-dti-ratio-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P2 | `early-mortgage-payoff-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `education-loan-calculator` | FINANCE | PASS | negative: undefined; very_large: NaN; long_decimal: undefined |
| P2 | `emergency-loan-cost-calculator` | FINANCE | PASS | zero: Infinity; blank: Infinity |
| P2 | `fha-mortgage-insurance-premium-mip-calculator` | FINANCE | PASS | zero: NaN; blank: NaN |
| P2 | `fixed-rate-mortgage-payment-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: impossible negative Loan Amount |
| P2 | `gold-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `green-energy-loan-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `home-improvement-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `home-loan-eligibility-calculator` | FINANCE | PASS | zero: NaN; blank: NaN |
| P2 | `home-loan-emi-calculator-india` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `inflation-adjusted-return-calculator` | EVERYDAY_LIFE | PASS | negative: Infinity; very_large: Tab froze / timeout >6s |
| P2 | `investment-return-vs-inflation-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `jumbo-loan-payment-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: impossible negative Loan Amount |
| P2 | `loan-against-property-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `loan-comparison-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `loan-deferment-interest-accumulation-calculator` | FINANCE | PASS | zero: Tab froze / timeout >6s |
| P2 | `loan-origination-fee-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: impossible negative Loan Amount |
| P2 | `loan-prepayment-penalty-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `loan-to-cost-ltc-ratio-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `maximum-mortgage-affordability-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `medical-loan-calculator` | FINANCE | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P2 | `microfinance-loan-repayment-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `mortgage-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount; very_large: impossible negative Loan Amount |
| P2 | `mortgage-payoff-calculator` | FINANCE | PASS | negative: Cannot read properties of undefined (reading 'month'); very_large: NaN |
| P2 | `mortgage-recast-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `mortgage-refinance-savings-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: NaN |
| P2 | `mortgage-stress-test-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `motorcycle-loan-payment-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `net-debt-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P2 | `pay-off-debt-vs-invest-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `peer-to-peer-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: Tab froze / timeout >6s |
| P2 | `personal-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `pmi-removal-date-calculator` | FINANCE | PASS | very_large: Invalid array length |
| P2 | `prepayment-penalty-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P2 | `reverse-mortgage-estimation-calculator` | FINANCE | PASS | blank: NaN |
| P2 | `rv-loan-calculator` | FINANCE | PASS | zero: Infinity; blank: Infinity; negative: undefined; long_decimal: undefined |
| P2 | `sba-loan-calculator` | FINANCE | PASS | zero: NaN; blank: NaN; negative: impossible negative Loan Amount; very_large: NaN |
| P2 | `seasonal-payment-loan-calculator` | FINANCE | PASS | negative: Invalid array length; very_large: Invalid array length; long_decimal: Invalid array length |
| P2 | `sip-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `step-up-loan-payment-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: Tab froze / timeout >6s |
| P2 | `student-loan-payoff-calculator` | FINANCE | PASS | very_large: Infinity |
| P2 | `subprime-loan-cost-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P2 | `systematic-investment-plan-sip-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P2 | `teaser-rate-mortgage-calculator` | FINANCE | PASS | zero: NaN; blank: NaN; negative: NaN; very_large: Tab froze / timeout >6s |
| P2 | `title-loan-cost-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P2 | `total-loan-cost-calculator` | TRANSPORTATION | PASS | very_large: NaN |
| P2 | `vacation-loan-calculator` | FINANCE | PASS | very_large: NaN |
| P2 | `wedding-loan-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount |
| P3 | `area-under-the-curve-auc-pharmacokinetics-calculator` | HEALTH | PASS | default: Infinity; typical_realistic: Infinity; zero: Infinity; blank: Infinity; negative: Infinity; very_large: Infinity; long_decimal: Infinity |
| P3 | `basal-metabolic-rate-bmr-katch-mcardle-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `blood-glucose-to-carb-ratio-estimator` | HEALTH | PASS | blank: NaN |
| P3 | `bmr-calculator` | HEALTH | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P3 | `body-adiposity-index-bai-calculator` | HEALTH | PASS | blank: NaN; negative: input silently changed without message |
| P3 | `body-fat-calculator` | HEALTH | PASS | zero: NaN; blank: NaN; negative: NaN |
| P3 | `body-surface-area-calculator` | HEALTH | PASS | zero: NaN; blank: NaN; negative: NaN |
| P3 | `caffeine-half-life-calculator` | HEALTH | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P3 | `calorie-deficit-for-weight-loss-calculator` | HEALTH | PASS | blank: NaN; negative: input silently changed without message |
| P3 | `calorie-surplus-for-weight-gain-calculator` | HEALTH | PASS | blank: NaN; negative: input silently changed without message |
| P3 | `carb-to-insulin-ratio-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `carbohydrate-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `carbohydrate-loading-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `gestational-age-calculator` | HEALTH | PASS | blank: NaN; negative: NaN; very_large: NaN; long_decimal: NaN |
| P3 | `infant-milk-calculator` | HEALTH | PASS | zero: stale result with no message; blank: stale result with no message; negative: stale result with no message; very_large: Tab froze / timeout >6s |
| P3 | `intermittent-fasting-calculator` | HEALTH | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P3 | `ivf-due-date-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `low-carb-threshold-calculator` | HEALTH | PASS | blank: NaN; negative: input silently changed without message |
| P3 | `macronutrient-calorie-distribution-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `meal-frequency-calorie-split-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `nutrient-timing-calculator` | HEALTH | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P3 | `olympic-lift-percentage-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `percentage-based-volume-calculator` | HEALTH | PASS | blank: NaN |
| P3 | `ponderal-index-calculator` | HEALTH | PASS | blank: NaN; negative: input silently changed without message |
| P3 | `radiation-dose-fractionation-calculator` | HEALTH | PASS | zero: NaN; blank: NaN |
| P3 | `sird-epidemic-model-calculator` | HEALTH | PASS | very_large: Tab froze / timeout >6s |
| P3 | `sleep-calculator` | HEALTH | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P3 | `sports-drink-carb-concentration-calculator` | HEALTH | PASS | blank: NaN; negative: input silently changed without message |
| P3 | `weightlifting-percentage-calculator` | HEALTH | PASS | blank: NaN |
| P4 | `4-rule-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `4-rule-retirement-portfolio-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `401(k)-growth-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `403(b)-growth-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `457(b)-plan-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `529-college-savings-plan-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `after-tax-investment-return-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `age-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `altman-z-score-calculator` | BUSINESS | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `amortization-schedule-builder` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount |
| P4 | `angel-investment-return-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `angle-converter` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `annual-percentage-rate-apr-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount |
| P4 | `annuity-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `annuity-payout-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `antilog-calculator` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `apr-calculator` | FINANCE | PASS | long_decimal: NaN |
| P4 | `apr-to-ear-calculator` | FINANCE | PASS | blank: NaN; very_large: Infinity |
| P4 | `area-calculator` | MATH | PASS | default: NaN; typical_realistic: NaN; zero: NaN; blank: NaN; negative: NaN; very_large: NaN; long_decimal: NaN |
| P4 | `arm-vs-fixed-rate-comparison-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: Tab froze / timeout >6s |
| P4 | `as-built-survey-tolerance-calculator` | CONSTRUCTION | PASS | default: Infinity; typical_realistic: Infinity; zero: Infinity; blank: Infinity; negative: Infinity; very_large: Infinity; long_decimal: Infinity |
| P4 | `aspect-ratio-calculator` | TECHNOLOGY | PASS | default: NaN; typical_realistic: NaN; zero: NaN; blank: NaN; negative: NaN; very_large: NaN; long_decimal: NaN |
| P4 | `asset-based-lending-cost-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `asset-coverage-ratio-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; blank: NaN |
| P4 | `audio-file-size-calculator` | TECHNOLOGY | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: input silently changed without message |
| P4 | `balance-transfer-calculator` | FINANCE | PASS | very_large: Infinity |
| P4 | `barista-fire-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; blank: NaN |
| P4 | `basic-calculator` | MATH | PASS | default: NaN, undefined; typical_realistic: NaN, undefined; zero: NaN, undefined; blank: NaN, undefined; negative: NaN, undefined; very_large: NaN, undefined; long_decimal: NaN, undefined |
| P4 | `battery-degradation-calculator` | TRANSPORTATION | PASS | very_large: Tab froze / timeout >6s |
| P4 | `bill-split-calculator` | FINANCE | PASS | zero: NaN; blank: NaN |
| P4 | `binomial-distribution-calculator` | MATH | PASS | very_large: NaN |
| P4 | `black-scholes-calculator` | FINANCE | PASS | zero: Tab froze / timeout >6s |
| P4 | `bond-duration-calculator` | FINANCE | PASS | blank: NaN; very_large: Tab froze / timeout >6s |
| P4 | `book-publishing-cost-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `book-value-per-share-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `burn-rate-calculator` | BUSINESS | PASS | negative: Infinity; very_large: Infinity; long_decimal: Infinity |
| P4 | `buy-down-points-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount |
| P4 | `cake-serving-calculator` | EVERYDAY_LIFE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `capital-asset-pricing-model-calculator` | FINANCE | PASS | blank: NaN |
| P4 | `car-depreciation-calculator` | TRANSPORTATION | PASS | very_large: Tab froze / timeout >6s |
| P4 | `car-financing-interest-calculator` | TRANSPORTATION | PASS | very_large: NaN |
| P4 | `car-true-cost-of-ownership-calculator` | TRANSPORTATION | PASS | negative: input silently changed without message; very_large: Tab froze / timeout >6s |
| P4 | `cash-back-vs-low-interest-calculator` | FINANCE | PASS | blank: NaN; very_large: NaN |
| P4 | `cd-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `charge-off-rate-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `churn-rate-calculator` | TECHNOLOGY | PASS | negative: Infinity |
| P4 | `clausius-clapeyron-phase-transition-calculator` | SCIENCE | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `coefficient-of-variation-calculator` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `college-savings-calculator` | EDUCATION | PASS | negative: Infinity; very_large: Tab froze / timeout >6s |
| P4 | `colpitts-oscillator-calculator` | ENGINEERING | PASS | zero: NaN; blank: NaN |
| P4 | `combinations-calculator` | MATH | PASS | negative: input silently changed without message; very_large: Tab froze / timeout >6s |
| P4 | `combined-ltv-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `complex-numbers-calculator` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `compound-annual-growth-rate-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `construction-draw-schedule-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount; very_large: Invalid array length |
| P4 | `cost-of-living-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; zero: stale result with validation message; blank: stale result with validation message; negative: stale result with validation message |
| P4 | `date-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `dcfvaluation-calculator` | EVERYDAY_LIFE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `demurrage-cost-calculator` | BUSINESS | PASS | very_large: Tab froze / timeout >6s |
| P4 | `depreciation-tax-shield-calculator` | BUSINESS | PASS | very_large: Tab froze / timeout >6s |
| P4 | `dice-roller` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `discounted-cash-flow-dcf-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `discounted-payback-period-calculator` | FINANCE | PASS | negative: Infinity |
| P4 | `dividend-calculator` | FINANCE | PASS | negative: NaN; very_large: Infinity |
| P4 | `dividend-reinvestment-drip-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `dollar-return-on-investment-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `doppler-effect-calculator` | SCIENCE | PASS | zero: stale result with no message; blank: stale result with no message; negative: stale result with no message; very_large: Infinity; long_decimal: Infinity |
| P4 | `down-payment-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; zero: stale result with validation message; blank: stale result with validation message; negative: stale result with validation message; very_large: stale result with validation message |
| P4 | `down-payment-savings-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `driver-cost-per-mile-calculator` | TRANSPORTATION | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `ear-to-apr-calculator` | FINANCE | PASS | negative: Infinity |
| P4 | `early-retirement-calculator` | FINANCE | PASS | blank: NaN |
| P4 | `election83b-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `epoch-time-converter` | EVERYDAY_LIFE | FAIL (locator.fill: Error: Malformed value) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; load: locator.fill: Error: Malformed value |
| P4 | `equipment-financing-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `equivalent-annual-annuity-calculator` | FINANCE | PASS | negative: Invalid array length; very_large: Tab froze / timeout >6s |
| P4 | `ethereum-gas-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: input silently changed without message |
| P4 | `ev-vs-gas-cost-calculator` | EVERYDAY_LIFE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `exponent-calculator` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `extra-payment-impact-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount |
| P4 | `ffmi-fat-free-mass-index-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `first-home-buyer-cost-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: impossible negative Loan Amount; very_large: impossible negative Loan Amount |
| P4 | `fleet-depreciation-calculator` | TRANSPORTATION | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `forex-profit-calculator` | FINANCE | PASS | zero: NaN; blank: NaN |
| P4 | `fourier-transform-calculator` | MATH | PASS | very_large: Tab froze / timeout >6s |
| P4 | `fractional-distillation-calculator` | SCIENCE | PASS | zero: stale result with no message; blank: stale result with no message; negative: stale result with no message; very_large: Infinity; long_decimal: Infinity |
| P4 | `fugacity-calculator` | ENGINEERING | PASS | zero: NaN, Infinity; blank: NaN, Infinity; negative: NaN, Infinity |
| P4 | `future-value-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `gap-insurance-value-calculator` | TRANSPORTATION | PASS | very_large: Tab froze / timeout >6s |
| P4 | `gdp-calculator` | FINANCE | PASS | negative: Infinity; very_large: Tab froze / timeout >6s |
| P4 | `geometric-progression-calculator` | MATH | PASS | default: Infinity; typical_realistic: Infinity; zero: Infinity; blank: Infinity; negative: Infinity; very_large: Infinity; long_decimal: Infinity |
| P4 | `heloc-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `heloc-home-equity-line-of-credit-payment-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `high-yield-savings-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `home-equity-line-draw-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `ideal-weight-calculator-for-women` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `interest-only-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `interest-rate-buy-down-roi-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `interest-rate-vs-apr-comparison` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `investment-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `investment-growth-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `investment-return-calculator` | EVERYDAY_LIFE | PASS | very_large: NaN, Infinity |
| P4 | `invoice-factoring-cost-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `invoice-financing-cost-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `ira-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `labor-cost-burn-rate-calculator` | BUSINESS | PASS | zero: Infinity; blank: Infinity; negative: Infinity |
| P4 | `lease-vs-buy-calculator` | FINANCE | PASS | very_large: NaN |
| P4 | `lease-vs-finance-calculator` | TRANSPORTATION | PASS | very_large: Tab froze / timeout >6s |
| P4 | `liquidated-damages-calculator` | FINANCE | PASS | very_large: Invalid array length |
| P4 | `log-calculator` | MATH | PASS | zero: undefined; blank: undefined; negative: undefined |
| P4 | `logarithm-change-of-base-calculator` | MATH | PASS | blank: NaN |
| P4 | `long-division-calculator` | MATH | FAIL (HTTP 200) | loads: HTTP 200; default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `loyalty-points-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `lump-sum-extra-payment-savings-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `lumpsum-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `matrix-multiplication-calculator` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `merchant-cash-advance-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `microwave-wattage-conversion-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `modified-duration-calculator` | FINANCE | PASS | zero: stale result with validation message; blank: stale result with validation message; negative: stale result with validation message; very_large: Tab froze / timeout >6s |
| P4 | `monthly-car-payment-to-annual-cost-calculator` | TRANSPORTATION | PASS | very_large: NaN |
| P4 | `negative-amortization-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `net-present-value-calculator` | BUSINESS | PASS | blank: NaN |
| P4 | `new-hire-cost-calculator` | BUSINESS | PASS | zero: NaN; blank: NaN; negative: NaN |
| P4 | `nth-root-calculator` | MATH | PASS | default: Infinity; typical_realistic: Infinity; zero: Infinity; blank: Infinity; negative: Infinity; very_large: Tab froze / timeout >6s |
| P4 | `odometer-correction-calculator` | TRANSPORTATION | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `overhead-absorption-calculator` | BUSINESS | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `payment-calculator` | FINANCE | PASS | very_large: NaN |
| P4 | `payroll-tax-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; negative: input silently changed without message |
| P4 | `piti-payment-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `pizza-size-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `plan529-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `poisson-distribution-calculator` | MATH | PASS | very_large: Tab froze / timeout >6s |
| P4 | `polygon-calculator` | MATH | PASS | default: Infinity; typical_realistic: Infinity; zero: Infinity; blank: Infinity; negative: Infinity; very_large: Infinity; long_decimal: Infinity |
| P4 | `population-growth-ecology-calculator` | ENVIRONMENT | PASS | very_large: Infinity |
| P4 | `present-value-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `price-per-use-calculator` | EVERYDAY_LIFE | PASS | zero: undefined; blank: undefined; negative: undefined |
| P4 | `price-to-sales-calculator` | FINANCE | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `project-burn-rate-calculator` | BUSINESS | PASS | very_large: Tab froze / timeout >6s |
| P4 | `property-appreciation-calculator` | FINANCE | PASS | negative: NaN, Infinity; very_large: Tab froze / timeout >6s |
| P4 | `real-estate-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `repayment-calculator` | FINANCE | PASS | negative: Cannot read properties of undefined (reading 'month') |
| P4 | `required-minimum-distribution-calculator` | FINANCE | PASS | zero: Infinity; blank: NaN |
| P4 | `retirement-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `retirement-savings-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Infinity; long_decimal: Infinity |
| P4 | `retirement-savings-target-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `retirement-withdrawal-rate-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; very_large: Tab froze / timeout >6s |
| P4 | `reynolds-number-calculator` | SCIENCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `road-tax-calculator` | TRANSPORTATION | PASS | blank: NaN |
| P4 | `roth-ira-calculator` | FINANCE | PASS | long_decimal: Tab froze / timeout >6s |
| P4 | `rule-of-78-calculator` | FINANCE | PASS | negative: impossible negative Loan Amount; very_large: Tab froze / timeout >6s |
| P4 | `rule-of-78-rebate-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `safe-withdrawal-rate-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `savings-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `savings-goal-calculator` | FINANCE | PASS | blank: NaN; very_large: Tab froze / timeout >6s |
| P4 | `school-day-minutes-calculator` | EDUCATION | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P4 | `shoe-size-converter` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `shopping-budget-calculator` | EVERYDAY_LIFE | PASS | blank: NaN |
| P4 | `simple-interest-calculator` | FINANCE | PASS | zero: stale result with no message; blank: stale result with no message; negative: stale result with no message; very_large: Tab froze / timeout >6s |
| P4 | `slope-calculator` | MATH | PASS | default: undefined; typical_realistic: undefined; zero: undefined; blank: undefined; negative: undefined; very_large: undefined; long_decimal: undefined |
| P4 | `soil-cement-stabilization-calculator` | CONSTRUCTION | PASS | zero: NaN; blank: NaN |
| P4 | `staking-rewards-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `swp-calculator` | FINANCE | PASS | very_large: Infinity |
| P4 | `term-life-vs-whole-life-calculator` | FINANCE | PASS | very_large: Infinity |
| P4 | `time-horizon-investment-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `times-interest-earned-calculator` | BUSINESS | PASS | negative: Infinity |
| P4 | `tire-pressure-calculator` | TRANSPORTATION | PASS | blank: NaN; very_large: Tab froze / timeout >6s |
| P4 | `token-burn-rate-calculator` | FINANCE | PASS | zero: Infinity; blank: Infinity; negative: Infinity; long_decimal: Infinity |
| P4 | `torque-calculator` | SCIENCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `total-cost-of-ownership-calculator` | TRANSPORTATION | PASS | very_large: NaN |
| P4 | `total-interest-cost-calculator` | FINANCE | FAIL (locator.fill: Error: Malformed value) | load: locator.fill: Error: Malformed value |
| P4 | `total-interest-paid-calculator` | FINANCE | FAIL (locator.fill: Error: Malformed value) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme; load: locator.fill: Error: Malformed value |
| P4 | `total-return-calculator-dividends-price` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `tractive-effort-calculator` | SCIENCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `traditional-ira-calculator` | FINANCE | PASS | long_decimal: Tab froze / timeout >6s |
| P4 | `travel-insurance-calculator` | EVERYDAY_LIFE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `treasury-bond-price-calculator` | FINANCE | PASS | very_large: Tab froze / timeout >6s |
| P4 | `tuition-roi-calculator` | EDUCATION | PASS | very_large: Tab froze / timeout >6s |
| P4 | `unsecured-business-line-cost-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `used-car-value-calculator` | TRANSPORTATION | PASS | very_large: Tab froze / timeout >6s |
| P4 | `weighted-average-cost-of-capital-wacc-calculator` | FINANCE | FAIL (Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme) | loads: Minified React error #422; visit https://react.dev/errors/422 for the full message or use the non-minified dev environme |
| P4 | `wind-farm-wake-effect-calculator` | ENVIRONMENT | PASS | very_large: Tab froze / timeout >6s |
| P4 | `zero-coupon-bond-calculator` | FINANCE | PASS | zero: stale result with no message; blank: stale result with no message; negative: stale result with no message; very_large: Tab froze / timeout >6s |
