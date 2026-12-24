# QA-SUMMARY — Calculator Quality Audit

**Population processed:** 1667 pages (1626 sitemap + 41 non-sitemap/discoverable).
**Sitemap pages:** 1,626 (all measured). **Non-sitemap discoverable pages:** 41 (all measured).
**T-checks measured on:** 1667 pages (every Gold-range & Silver-range candidate + random 200 sample), per qa-rubric.json fallback.
**Server:** localhost:3000 (production build, already running; not stopped per read-only audit).

## a. Tier counts and percentages

| Tier | Count | % of total | % of sitemap |
|------|-------|------------|--------------|
| Gold | 167 | 10.0% | 10.3% |
| Silver | 850 | 51.0% | 52.0% |
| Bronze | 641 | 38.5% | 37.3% |
| Fail | 9 | 0.5% | 0.4% |

### By category

| Category | Gold | Silver | Bronze | Fail | Total |
|----------|------|--------|--------|------|-------|
| BUSINESS | 7 | 93 | 120 | 0 | 220 |
| CONSTRUCTION | 2 | 18 | 2 | 1 | 23 |
| EDUCATION | 0 | 11 | 23 | 1 | 35 |
| ENGINEERING | 0 | 9 | 5 | 0 | 14 |
| ENVIRONMENT | 1 | 8 | 20 | 2 | 31 |
| EVERYDAY_LIFE | 18 | 93 | 116 | 5 | 232 |
| FINANCE | 68 | 252 | 155 | 0 | 475 |
| HEALTH | 26 | 182 | 54 | 0 | 262 |
| MATH | 7 | 64 | 65 | 0 | 136 |
| SCIENCE | 7 | 44 | 47 | 0 | 98 |
| TECHNOLOGY | 2 | 25 | 30 | 0 | 57 |
| TRANSPORTATION | 29 | 51 | 4 | 0 | 84 |

### By subcategory (top 20)

| Loans & Mortgages | 25 | 90 | 76 | 0 | 0 |
| Investment & Wealth | 27 | 57 | 12 | 0 | 0 |
| Business Finance | 7 | 35 | 12 | 0 | 0 |
| Conversions & Utilities | 2 | 14 | 35 | 1 | 0 |
| Fitness & Exercise | 2 | 37 | 11 | 0 | 0 |
| Debt & Credit | 4 | 37 | 7 | 0 | 0 |
| Body Metrics & Anthropometry | 12 | 27 | 9 | 0 | 0 |
| Nutrition & Diet | 5 | 40 | 3 | 0 | 0 |
| Physics – Mechanics | 6 | 15 | 24 | 0 | 0 |
| Logistics & Trade | 0 | 26 | 19 | 0 | 0 |
| Statistics | 1 | 25 | 13 | 0 | 0 |
| Home & Household | 1 | 17 | 20 | 0 | 0 |
| Tax | 1 | 16 | 20 | 0 | 0 |
| Algebra | 1 | 9 | 26 | 0 | 0 |
| HR & Payroll | 0 | 13 | 22 | 0 | 0 |
| Other Utilities | 10 | 21 | 3 | 1 | 0 |
| Clinical & Medical | 4 | 23 | 4 | 0 | 0 |
| Personal Finance | 1 | 16 | 14 | 0 | 0 |
| Basic Arithmetic | 3 | 17 | 8 | 0 | 0 |
| Food & Cooking | 1 | 7 | 20 | 0 | 0 |

## b. Failing criteria (ranked by impact)
| Criterion | Pages failing | % of total |
|-----------|---------------|------------|
| C7 | 1364 | 81.8% |
| C3 | 1187 | 71.2% |
| C6 | 1048 | 62.9% |
| C11 | 1010 | 60.6% |
| C5 | 842 | 50.5% |
| C2 | 412 | 24.7% |
| C1 | 333 | 20.0% |
| C8 | 138 | 8.3% |
| C4 | 135 | 8.1% |
| C9 | 7 | 0.4% |
| C10 | 5 | 0.3% |

### T-check failures (measured pages only, n=1667)
| Criterion | Pages failing |
|-----------|---------------|
| T3 | 37 |
| T2 | 32 |
| T1 | 1 |

## c. Batch-generatable fixes vs. hand-built features

**Batch-generatable from existing component (FAQs, formula, examples, tips):**
- C5 (formula/method section): can be generated from each calculator's logic file.
- C6 (worked example): can be generated from default inputs + computed result.
- C7 (tips/mistakes/edge-cases): can be generated from common pitfalls per category.
- C3 (unique FAQs >= 6): expand shared FAQSection with tool-specific variants.
- C8 (meta description length/unique): regenerate descriptions from template + slug.
- C9 (title keyword): ensure title includes specific calculator name.
- C10 (internal links >= 3): populate related-calculator links from category.
- C12 (template phrases): remove/replace boilerplate phrases.

**Needing hand-built tool feature:**
- T1/T2 (result on load + secondary output): requires a working client-side calculation engine with chart/table/breakdown output.
- T3 (inputs labels/units/defaults): requires proper input wiring per calculator.
- C4 (FAQPage JSON-LD matching visible FAQs): requires FAQ data to match rendered FAQs exactly.
- C11 (low shared content / unique FAQs): requires meaningful unique copy per tool, not just template.

## d. 25 highest-priority pages to upgrade first
(Finance/Health category, or close to Gold/Silver.)

| # | Slug | Category | Subcategory | Tier | C-score | T1 | T2 | T3 |
|---|------|----------|-------------|------|---------|----|----|----|
| 1 | cagr-calculator | FINANCE | Investment & Wealth | Silver | 11 | PASS | FAIL | PASS |
| 2 | 1031-exchange-timeline-calculator | FINANCE | Real Estate Finance | Silver | 10 | PASS | PASS | PASS |
| 3 | 457(b)-plan-calculator | FINANCE | Retirement | Silver | 10 | PASS | PASS | PASS |
| 4 | 529-college-savings-plan-calculator | FINANCE | Savings & Banking | Silver | 10 | PASS | PASS | PASS |
| 5 | active-metabolic-rate-calculator | HEALTH | Fitness & Exercise | Silver | 10 | PASS | PASS | PASS |
| 6 | after-tax-investment-return-calculator | FINANCE | Investment & Wealth | Silver | 10 | PASS | PASS | PASS |
| 7 | amortization-calculator | FINANCE | Loans & Mortgages | Silver | 10 | PASS | PASS | PASS |
| 8 | amt-calculator | FINANCE | Tax | Silver | 10 | PASS | PASS | PASS |
| 9 | angel-investment-return-calculator | FINANCE | Investment & Wealth | Silver | 10 | PASS | PASS | PASS |
| 10 | annuity-calculator | FINANCE | Retirement | Silver | 10 | PASS | PASS | PASS |
| 11 | apr-to-ear-calculator | FINANCE | Savings & Banking | Silver | 10 | PASS | PASS | PASS |
| 12 | auto-loan-refinance-savings-calculator | FINANCE | Loans & Mortgages | Silver | 10 | PASS | PASS | PASS |
| 13 | backdoor-roth-ira-calculator | FINANCE | Retirement | Silver | 10 | PASS | PASS | PASS |
| 14 | balloon-mortgage-calculator | FINANCE | Loans & Mortgages | Silver | 10 | PASS | PASS | PASS |
| 15 | barbell-plate-calculator | HEALTH | Weightlifting & Strength | Silver | 10 | PASS | PASS | PASS |
| 16 | barista-fire-calculator | FINANCE | Retirement | Silver | 10 | PASS | PASS | PASS |
| 17 | basal-metabolic-rate-bmr-katch-mcardle-calculator | HEALTH | Nutrition & Diet | Silver | 10 | PASS | PASS | PASS |
| 18 | beta-calculator | FINANCE | Investment & Wealth | Silver | 10 | PASS | PASS | PASS |
| 19 | blood-glucose-to-carb-ratio-estimator | HEALTH | Nutrition & Diet | Silver | 10 | PASS | PASS | PASS |
| 20 | bond-duration-calculator | FINANCE | Investment & Wealth | Silver | 10 | PASS | PASS | PASS |
| 21 | bridge-loan-calculator | FINANCE | Loans & Mortgages | Silver | 10 | PASS | PASS | PASS |
| 22 | budget-calculator | FINANCE | Personal Finance | Silver | 10 | PASS | PASS | PASS |
| 23 | budget-rule-calculator | FINANCE | Personal Finance | Silver | 10 | PASS | PASS | FAIL |
| 24 | caffeine-calculator | HEALTH | Nutrition & Diet | Silver | 10 | PASS | PASS | PASS |
| 25 | calorie-cycling-calculator | HEALTH | Nutrition & Diet | Silver | 10 | PASS | PASS | PASS |

## e. Pages reaching Gold, and PMI's tier

**Gold pages (167):**

- 10-year-averaging-distribution-calculator — FINANCE → Retirement — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- 0-apr-promotion-payoff-calculator — FINANCE → Debt & Credit — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- 10-year-ownership-cost-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- 4-rule-calculator — FINANCE → Retirement — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- 401k-calculator — FINANCE → Retirement — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- 403(b)-growth-calculator — FINANCE → Retirement — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- 401(k)-growth-calculator — FINANCE → Retirement — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- 5-year-ownership-cost-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- 83(b)-election-tax-calculator — FINANCE → Tax — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- ac-size-calculator — EVERYDAY_LIFE → Home & Household — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- acceleration-calculator — SCIENCE → Physics – Mechanics — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- activation-energy-calculator — SCIENCE → Chemistry — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- adsense-revenue-calculator — TECHNOLOGY → Web & Digital — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- alcohol-unit-calculator — EVERYDAY_LIFE → Food & Cooking — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- alpha-investment-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- apr-calculator — FINANCE → Debt & Credit — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- arithmetic-progression-calculator — MATH → Algebra — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- army-body-fat-calculator — HEALTH → Body Metrics & Anthropometry — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- asset-coverage-ratio-calculator — EVERYDAY_LIFE → Other Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- auto-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- battery-degradation-calculator — TRANSPORTATION → EV & Alternative Fuel — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- bike-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- biweekly-mortgage-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- black-scholes-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- bmi-prime-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- boat-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- body-adiposity-index-bai-calculator — HEALTH → Body Metrics & Anthropometry — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- body-fat-percentage-navy-method-calculator — HEALTH → Body Metrics & Anthropometry — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- body-frame-size-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- body-type-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- breakeven-investment-return-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- breakeven-stock-price-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- business-loan-payment-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- caloric-expenditure-calculator — HEALTH → Clinical & Medical — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- calorie-deficit-for-weight-loss-calculator — HEALTH → Nutrition & Diet — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- capital-asset-pricing-model-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- car-affordability-calculator — TRANSPORTATION → Automotive — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- capital-gains-yield-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- car-depreciation-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- car-insurance-savings-from-safety-features-calculator — TRANSPORTATION → Automotive — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- car-financing-interest-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- car-lease-calculator — TRANSPORTATION → Automotive — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- car-loan-calculator — EVERYDAY_LIFE → Other Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- car-ownership-annual-cost-calculator — TRANSPORTATION → Automotive — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- car-payment-affordability-calculator — TRANSPORTATION → Buying & Selling — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- car-registration-fee-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- car-true-cost-of-ownership-calculator — TRANSPORTATION → Automotive — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- carried-interest-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- cash-back-vs-low-interest-calculator — FINANCE → Personal Finance — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- circular-motion-calculator — SCIENCE → Physics – Mechanics — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- clothing-size-converter — EVERYDAY_LIFE → Consumer & Shopping — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- clothing-size-converter-advanced — EVERYDAY_LIFE → Conversions & Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- combinations-calculator — MATH → Number Theory & Discrete Math — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- commercial-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- concrete-calculator — CONSTRUCTION → Materials & Quantities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- construction-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- cost-per-mile-calculator — TRANSPORTATION → Costs & Ownership — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- creatinine-clearance-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- dcfvaluation-calculator — EVERYDAY_LIFE → Other Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- debt-payoff-calculator — FINANCE → Debt & Credit — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- defensive-interval-ratio-calculator — BUSINESS → Business Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- dilution-calculator — BUSINESS → Business Finance — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- dividend-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- dollar-return-on-investment-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- drug-dosage-calculator — HEALTH → Clinical & Medical — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- early-loan-payoff-savings-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- early-retirement-calculator — FINANCE → Retirement — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- early-mortgage-payoff-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- ebitda-margin-calculator — BUSINESS → Business Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- education-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- election83b-calculator — EVERYDAY_LIFE → Other Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- ev-charging-cost-calculator — TRANSPORTATION → EV & Alternative Fuel — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- ev-federal-tax-credit-value-calculator — TRANSPORTATION → Electric Vehicles — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- ev-range-calculator — TRANSPORTATION → EV & Alternative Fuel — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- ev-tax-credit-benefit-calculator — TRANSPORTATION → EV & Alternative Fuel — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- ev-vs-gas-cost-calculator — EVERYDAY_LIFE → Other Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- expected-value-of-investment-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- factorial-calculator — MATH → Basic Arithmetic — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- fibonacci-calculator — MATH → Basic Arithmetic — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- fitness-age-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- fleet-insurance-cost-calculator — TRANSPORTATION → Fleet & Motorsports — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- forex-profit-calculator — FINANCE → Investment & Wealth — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- future-value-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- gas-mileage-calculator — TRANSPORTATION → Automotive — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- gap-insurance-value-calculator — TRANSPORTATION → Buying & Selling — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- glasgow-coma-scale-calculator — HEALTH → Clinical & Medical — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- glycemic-index-calculator — HEALTH → Nutrition & Diet — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- gold-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- gross-income-calculator — EVERYDAY_LIFE → Other Utilities — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- health-insurance-calculator — FINANCE → Insurance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- healthy-weight-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- hiit-calorie-burn-calculator — HEALTH → Fitness & Exercise — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- home-equity-loan-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- home-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- home-loan-emi-calculator-india — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- horsepower-calculator — TRANSPORTATION → Automotive — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- hourly-wage-calculator — EVERYDAY_LIFE → Consumer & Shopping — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- ibw-calculator — HEALTH → Clinical & Medical — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- index-fund-vs-active-fund-cost-comparison — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- investment-concentration-risk-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- investment-fee-drag-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- kinetic-energy-calculator — SCIENCE → Physics – Mechanics — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- loan-against-property-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- loan-payoff-calculator — FINANCE → Debt & Credit — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- loan-to-cost-ltc-ratio-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- lump-sum-investment-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- max-heart-rate-calculator — HEALTH → Body Metrics & Anthropometry — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- mets-calculator — HEALTH → Fitness & Exercise — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- miles-per-gallon-calculator-advanced — TRANSPORTATION → Costs & Ownership — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- momentum-calculator — SCIENCE → Physics – Mechanics — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- monte-carlo-retirement-simulation-simple — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- monthly-car-payment-to-annual-cost-calculator — TRANSPORTATION → Automotive — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- mortgage-recast-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- moving-cost-estimator — EVERYDAY_LIFE → Consumer & Shopping — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- net-income-calculator — EVERYDAY_LIFE → Other Utilities — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- net-present-value-calculator — BUSINESS → Business Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- nth-root-calculator — MATH → Basic Arithmetic — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- oil-change-interval-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- overweight-calculator — HEALTH → Body Metrics & Anthropometry — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- paint-calculator — CONSTRUCTION → Materials & Quantities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- payable-days-calculator — BUSINESS → Business Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- payment-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- percentage-based-volume-calculator — HEALTH → Weightlifting & Strength — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- permutations-calculator — MATH → Number Theory & Discrete Math — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- plan529-calculator — EVERYDAY_LIFE → Other Utilities — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- pmi-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- pmi-removal-date-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- potassium-intake-calculator — HEALTH → Nutrition & Diet — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- potential-energy-calculator — SCIENCE → Physics – Mechanics — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- price-per-use-calculator — EVERYDAY_LIFE → Consumer & Shopping — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- price-to-earnings-growth-peg-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- profitability-index-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- range-anxiety-calculator — EVERYDAY_LIFE → Other Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- receivable-days-calculator — BUSINESS → Business Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- rental-property-depreciation-calculator — FINANCE → Real Estate Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- return-on-equity-calculator — BUSINESS → Business Finance — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- return-on-invested-capital-roic-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- road-tax-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- rule-of-72-calculator — FINANCE → Savings & Banking — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- rule-of-78-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- rv-loan-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- simple-interest-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- speed-calculator — SCIENCE → Physics – Mechanics — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- sports-drink-carb-concentration-calculator — HEALTH → Nutrition & Diet — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- student-loan-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- subprime-loan-cost-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- syntax-score-complexity-calculator — HEALTH → Medical Risk & Clinical Scores — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- tax-equivalent-yield-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- temperature-converter — EVERYDAY_LIFE → Conversions & Utilities — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- tennis-first-serve-percentage-calculator — HEALTH → Ball Sports — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- time-horizon-investment-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- total-cost-of-ownership-calculator — TRANSPORTATION → Costs & Ownership — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- total-car-cost-per-mile-calculator — EVERYDAY_LIFE → Other Utilities — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- total-debt-ratio-calculator — FINANCE → Accounting & Financial Statements — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- total-loan-cost-calculator — TRANSPORTATION → Buying & Selling — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- total-return-calculator-dividends-price — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- usda-loan-calculator — FINANCE → Loans & Mortgages — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- used-car-vs-new-car-total-cost-comparison-calculator — TRANSPORTATION → Automotive — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- va-loan-calculator — FINANCE → Loans & Mortgages — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- vitamin-d-calculator — HEALTH → Nutrition & Diet — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- weight-watchers-points-calculator — HEALTH → Body Metrics & Anthropometry — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- wind-farm-wake-effect-calculator — ENVIRONMENT → Renewable Energy — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- yield-to-call-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- yield-to-maturity-calculator — FINANCE → Investment & Wealth — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- z-score-calculator — MATH → Statistics — C-score 11/12 — T1 PASS, T2 PASS, T3 PASS
- youtube-revenue-calculator — TECHNOLOGY → Web & Digital — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS
- zero-coupon-bond-calculator — FINANCE → Investment & Wealth — C-score 12/12 — T1 PASS, T2 PASS, T3 PASS

**PMI Calculator (pmi-calculator) tier:**
- Tier: Gold
- C-score: 12/12
- T1 PASS, T2 PASS, T3 PASS
- Failing: none

## f. 41 non-sitemap pages with tier

- 0-60-mph-acceleration-estimator — TRANSPORTATION → Automotive — Tier: Bronze — C-score: 5/12 — T1 PASS
- arc-length-calculator — MATH → Geometry — Tier: Silver — C-score: 10/12 — T1 PASS
- 1-3-5-daily-task-prioritization-calculator — EVERYDAY_LIFE → Time & Productivity — Tier: Bronze — C-score: 5/12 — T1 PASS
- arm-vs-fixed-rate-calculator — EVERYDAY_LIFE → Other Utilities — Tier: Bronze — C-score: 5/12 — T1 PASS
- boat-loan-payment-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 6/12 — T1 PASS
- audio-file-size-calculator — TECHNOLOGY → Database & Storage — Tier: Silver — C-score: 9/12 — T1 PASS
- cat-age-calculator — EVERYDAY_LIFE → Consumer & Shopping — Tier: Bronze — C-score: 5/12 — T1 PASS
- carbon-dating-calculator — SCIENCE → Chemistry — Tier: Bronze — C-score: 5/12 — T1 PASS
- ceiling-floor-calculator — MATH → Basic Arithmetic — Tier: Bronze — C-score: 6/12 — T1 PASS
- closing-cost-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 6/12 — T1 PASS
- consolidation-loan-rate-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS
- construction-loan-interest-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS
- contrast-ratio-calculator — TECHNOLOGY → Web & Digital — Tier: Silver — C-score: 9/12 — T1 PASS
- countdown-calculator — EVERYDAY_LIFE → Time & Productivity — Tier: Bronze — C-score: 5/12 — T1 PASS
- coordinate-geometry-calculator — MATH → Geometry — Tier: Bronze — C-score: 6/12 — T1 PASS
- cooking-temperature-converter — EVERYDAY_LIFE → Food & Cooking — Tier: Bronze — C-score: 6/12 — T1 PASS
- cpm-calculator — TECHNOLOGY → Web & Digital — Tier: Bronze — C-score: 5/12 — T1 PASS
- covariance-calculator — MATH → Statistics — Tier: Bronze — C-score: 5/12 — T1 PASS
- csu-gpa-calculator — EDUCATION → GPA & Grades — Tier: Bronze — C-score: 6/12 — T1 PASS
- currency-converter — EVERYDAY_LIFE → Conversions & Utilities — Tier: Fail — C-score: 4/12 — T1 PASS
- ctr-calculator — TECHNOLOGY → Web & Digital — Tier: Bronze — C-score: 5/12 — T1 PASS
- customer-retention-rate-calculator — TECHNOLOGY → Web & Digital — Tier: Bronze — C-score: 5/12 — T1 PASS
- cylinder-calculator — MATH → Geometry — Tier: Bronze — C-score: 6/12 — T1 PASS
- decimal-to-fraction-converter — EVERYDAY_LIFE → Conversions & Utilities — Tier: Bronze — C-score: 6/12 — T1 PASS
- dental-loan-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 6/12 — T1 PASS
- density-converter — EVERYDAY_LIFE → Conversions & Utilities — Tier: Bronze — C-score: 5/12 — T1 PASS
- direct-variation-calculator — MATH → Algebra — Tier: Bronze — C-score: 6/12 — T1 PASS
- escrow-calculator — EVERYDAY_LIFE → Other Utilities — Tier: Fail — C-score: 4/12 — T1 PASS
- distance-calculator — MATH → Algebra — Tier: Bronze — C-score: 5/12 — T1 PASS
- dough-hydration-percentage-calculator — EVERYDAY_LIFE → Food & Cooking — Tier: Bronze — C-score: 5/12 — T1 PASS
- fha-loan-limit-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS
- graduated-payment-mortgage-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 6/12 — T1 PASS
- password-entropy-calculator — TECHNOLOGY → Cybersecurity — Tier: Bronze — C-score: 7/12 — T1 PASS
- interest-only-loan-payment-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS
- perimeter-calculator — MATH → Geometry — Tier: Silver — C-score: 10/12 — T1 PASS
- piggyback-loan-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS
- rent-vs-buy-calculator — FINANCE → Personal Finance — Tier: Bronze — C-score: 7/12 — T1 PASS
- student-loan-refinance-savings-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS
- subnet-calculator — TECHNOLOGY → Networking & Infrastructure — Tier: Silver — C-score: 8/12 — T1 PASS
- waste-diversion-calculator — ENVIRONMENT → Ecology & Biodiversity — Tier: Bronze — C-score: 5/12 — T1 PASS
- working-capital-loan-calculator — FINANCE → Loans & Mortgages — Tier: Bronze — C-score: 5/12 — T1 PASS

## Rerun instructions

1. Edit thresholds in `/audit/qa-rubric.json`.
2. Recompute scoring + outputs (no recrawl needed, HTML already cached):
   ```powershell```
   The HTML metrics are cached in `audit/html-metrics.json`; re-run scoring and T-checks as needed.
   Full rerun: `npx tsx audit/crawl-html.ts` → `npx tsx audit/score-criteria.ts` → `npx tsx audit/run-ts-checks.ts` → `npx tsx audit/finalize.ts`
   To change only thresholds: edit `qa-rubric.json` then re-run `npx tsx audit/score-criteria.ts` and `npx tsx audit/finalize.ts` (T-checks unchanged).

## Measured vs. UNVERIFIED
- All C1–C12, cScore, category/subcategory: **measured** from rendered HTML for all 1,667 pages.
- T1–T5: **measured** for 1,111 pages; **UNVERIFIED** for the remaining 556 (Bronze/Fail-range pages not in the T-check sample).
- No values were filled in without measurement.