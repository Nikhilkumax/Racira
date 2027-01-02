# Calculator AdSense audit

Branch `calculator-adsense` starts from local `main` at `aec7ab0b`. The starting working tree was clean. Original scope was 117 unique slugs in `src/domains/calculator/allowlist.ts`. Use the allow-list order at `aec7ab0b` to reconstruct batches after demotions.

## Batch 1 (original entries 1–10)

| Slug | Status | Change or reason | Guide words | Local HTTP |
|---|---|---|---:|---:|
| egg-quality-age-calculator | HIDDEN | The dose-free IVF model uses unsourced AMH-to-oocyte and embryo probability assumptions. ASRM's 2020 ovarian reserve guidance does not support individualized predictions of egg quality from AMH. | — | 404 |
| metered-billing-cost-calculator | FIXED | Separated setup from recurring revenue. Applied cent rounding per invoice, showed an undefined zero-allowance utilization, and rejected malformed amounts. | 554 | 200 |
| repunit-length-calculator | FIXED | Rejected truncated input and fixed scientific display for length one and very large exact values. Corrected divisor and primality descriptions. | 506 | 200 |
| kaizen-event-savings-calculator | FIXED | Defined overtime as a subset of saved hours. Corrected first-year ROI, handled zero investment and validated assumptions. | 549 | 200 |
| sird-epidemic-model-calculator | FIXED | Counted active infections in cumulative cases, bounded the time step and simulation length, and showed the starting compartment state. | 537 | 200 |
| data-size-converter | FIXED | Corrected SI and IEC unit labels and factors and prevented stale unit results and non-finite output. | 543 | 200 |
| critical-density-of-universe-calculator | FIXED | Validated physical inputs, corrected the equality and geometry display, and labeled the de Sitter limit. | 516 | 200 |
| solder-joint-reliability-calculator | HIDDEN | Alloy life factors and package calibration could not be tied to an applicable dataset. NASA's thermal cycling guidance limits the applicability of the empirical acceleration relationships. | — | 404 |
| parrot-calorie-calculator | HIDDEN | The species, activity, breeding, weight correction and water prescriptions were not validated against the clinical avian reference. | — | 404 |
| impact-crater-diameter-estimator | HIDDEN | Earth crater scaling did not substantiate all Moon, Mars and water modes, or the displayed fireball, seismic, depth and recurrence estimates. | — | 404 |

All hidden implementations and their registry entries were retained. The Calculator route, sitemap, search and advertising policy share the public scope. Existing insulin, drug, anaesthesia and steroid routes stayed hidden. Calculator ad units require both existing CMP gates and a configured manual slot after an audited guide. The local build used a dummy slot, and HTTP checks did not execute scripts.

Verification files next to this log: `build-batch-one.log`, `sitemap-batch-one.log`, `types-batch-one.log`, `http-batch-one.json`. The production build and existing pre/post hooks passed. The production HTTP audit found 113 public tool routes and 113 calculator sitemap entries, 11,791 hidden registry paths returning 404, matching search and one H1 on each of the six audited routes. Guide counts are rendered prose paragraphs, including FAQs and where applicable the disclaimer, excluding headings, reference links and widget text. The 25 focused unit/scope/advertising tests passed. The final repunit large-exponent guard and metered input cap were unit-tested after this build and must be included in the next production build.

## Batch 2 (original entries 11–20)

Batch 1 commit: `c250a54b`. Batch 2 commit: `f7c6ced1`. All 33 focused tests, typecheck, production build hooks, page-margin check and sitemap validator passed. Local HTTP confirmed 110 public tools, 110 sitemap entries, 11,794 hidden registry slugs returning 404, matching search, and a single H1 and a configured test slot after each audited guide.

| Slug | Status | Change or reason | Guide words | Local HTTP |
|---|---|---|---:|---:|
| ddp-vs-exw-cost-comparison-calculator | FIXED | Compared integer-cent totals, handled ties and zero denominators, and removed unsupported claims about supplier margins. | 553 | 200 |
| calorie-calculator | FIXED | Kept the Mifflin–St Jeor adult energy calculation and named activity assumptions. Removed prescriptive hydration, diet and weight-change figures that the model could not establish. | 562 | 200 |
| trade-in-value-calculator | HIDDEN | Fixed dealer margin adjustments and a forced $500 floor had no valuation basis. Tax savings were applied to the entire estimated trade-in without establishing a lawful taxable credit. | — | 404 |
| hours-calculator | FIXED | Corrected identical times, invalid unpaid breaks and shift rounding. | 551 | 200 |
| gpa-calculator | FIXED | Validated grade points and credit weights, removed the unrelated percentage thresholds and stopped rounding intermediate results. | 530 | 200 |
| shipping-insurance-cost-calculator | HIDDEN | Generic surcharges and one shared FedEx/UPS rate could not be reconciled with carrier-specific fee schedules. FedEx declared value is a liability limit, which the old calculator treated as insurance. | — | 404 |
| pmi-calculator | FIXED | Preserved the widget layout and corrected financed fees, recurring premiums, early payoff and quote comparison. Replaced the unsourced conventional rate table with a labeled example or quote. Linked primary sources with effective dates. | 577 | 200 |
| cycling-calories-calculator | FIXED | Used 2024 Adult Compendium activities and exact mass conversion. Showed total and above-rest energy without inferring a distance. | 550 | 200 |
| aws-s3-cost-calculator | HIDDEN | A 10 GB transfer allowance disagreed with AWS's 100 GB aggregate offer. The implementation reused one request rate across storage classes and could not substantiate Intelligent-Tiering, archive and lifecycle combinations. | — | 404 |
| basketball-shooting-percentage-calculator | FIXED | Counted the third point only once, checked subset consistency, showed undefined rates, and accepted custom references including zero. | 537 | 200 |

## Batch 3 (original entries 21–30)

Batch 3 commit: `88253e81`. All 42 focused tests and the full production build, SEO hooks and sitemap validator passed. Local HTTP confirmed 109 public tools, 109 sitemap entries, 11,795 hidden registry slugs returning 404 and matching search.

| Slug | Status | Change or reason | Guide words | Local HTTP |
|---|---|---|---:|---:|
| returns-processing-cost-calculator | FIXED | Validated costs and loss share, including zero returns and full loss. | 524 | 200 |
| rv-loan-payment-calculator | FIXED | Supported a zero rate, capped the final instalment and used accelerated amortization in results. | 541 | 200 |
| reaction-time-calculator | FIXED | Applied exact speed conversions and replaced driver alertness claims with reference delays. | 530 | 200 |
| personal-loan-payoff-calculator | FIXED | Added fees to the balance, used the accelerated schedule and labeled hypothetical minimums. | 535 | 200 |
| mortgage-points-calculator | FIXED | Separated cash-flow break-even from interest through the plan horizon and applied extra payments. | 537 | 200 |
| tax-refund-calculator | FIXED | Replaced outdated rates and guessed child credits with 2026 and 2027 IRS schedules and entered credits. | 548 | 200 |
| alternator-output-calculator | FIXED | Replaced the invented RPM curve with measured or specified currents at the entered voltage. | 546 | 200 |
| fha-loan-calculator | FIXED | Used scheduled annual average balances, base-loan LTV and one financed upfront premium. | 558 | 200 |
| cost-per-mile-calculator | FIXED | Removed a duplicate down payment and unsupported price benchmarks and fixed print. | 524 | 200 |
| car-performance060-calculator | HIDDEN | The 0–60 launch, drivetrain and tire factors were unsourced. The energy lower bound was presented as a road-test prediction. | — | 404 |

## Batch 4 (original entries 31–40)

All 50 focused tests, the standalone typecheck, both production builds and the final sitemap, page-margin and SEO validators passed. The first production HTTP check found two H1s on the angel investment page. The final build and HTTP check passed with one H1 per audited guide, 106 public 200s, 11,798 hidden 404s, matching calculator sitemap and search, correct category counts, intact trust links and no local ad slot before an audited guide.

| Slug | Status | Change or reason | Guide words | Local HTTP |
|---|---|---|---:|---:|
| radiator-size-calculator | HIDDEN | The universal horsepower, core row and temperature factors lacked a validated heat-rejection model. | — | 404 |
| wetland-mitigation-ratio-calculator | FIXED | Calculates acreage from entered permit ratios or credits and removes unsourced practice multipliers. | 549 | 200 |
| vehicle-reliability-score-calculator | HIDDEN | Unvalidated weights transformed warning lights and recalls into predictions of reliability and repair cost. | — | 404 |
| championship-points-calculator | FIXED | Uses dated 2027 FIA race and sprint tables, exact distance thresholds and dead-heat scoring, with manual points for other series. | 523 | 200 |
| function-point-calculator | FIXED | Uses all 15 IFPUG unadjusted weights and estimates effort only from entered productivity. | 543 | 200 |
| mechanical-seal-pressure-calculator | HIDDEN | Its generic seal multipliers and spring-pressure subtraction could not establish a safe operating limit. | — | 404 |
| angel-investment-return-calculator | FIXED | Corrected exit timing and zero-exit returns and separated distributable equity from headline valuation. | 565 | 200 |
| ssd-tbw-calculator | FIXED | Corrected anniversary growth, partial warranty years, zero writes and GB/TB versus GiB/TiB labeling. | 577 | 200 |
| break-bulk-cargo-cost-calculator | FIXED | Validates whole trucks and billed days, handles omitted quotes and cent-level ties. | 577 | 200 |
| soccer-goals-per-game-calculator | FIXED | Uses recorded appearances and minutes with a zero-goal result, explicit comparison scope and unrounded projections. | 517 | 200 |

## Batch 5 (original entries 41–50)

Batch 5 commit: `6de2ca84`.

All 59 focused tests, standalone typecheck, full production build and SEO/sitemap validators passed. Local HTTP verified 105 public routes returning 200, all 11,799 hidden registry paths returning 404, matching sitemap and search, and rendered review guides.

| Slug | Status | Change or reason | Guide words | Local HTTP |
|---|---|---|---:|---:|
| sale-leaseback-value-calculator | FIXED | Compares discounted cash flows with holding, including the asset value given up. | 594 | 200 |
| histamine-intolerance-load-calculator | HIDDEN | Food scores, liberator multipliers and symptom thresholds could not be validated against the clinical guideline. | — | 404 |
| gymnastics-difficulty-score-calculator | FIXED | Totals recognized difficulty credits and separates execution from neutral deductions. | 535 | 200 |
| car-registration-fee-calculator | FIXED | Totals entered assessments and fees with validated fields and cent rounding. | 560 | 200 |
| plan529-calculator | FIXED | Corrected zero and negative return handling, enrollment now and monthly contributions. | 588 | 200 |
| home-loan-calculator | FIXED | Uses capped amortization, validates both down-payment modes and separates carrying costs. | 563 | 200 |
| auto-loan-calculator | FIXED | Distinguishes the sales tax basis, trade payoff and cash or financed fees. | 585 | 200 |
| bike-loan-calculator | FIXED | Counts accessories once and applies selected tax and fee treatment. | 580 | 200 |
| boat-loan-calculator | FIXED | Reconciles trade, tax and fees and supports zero interest and cash purchase. | 573 | 200 |
| biweekly-mortgage-calculator | FIXED | Corrects zero-interest and final installments in the 14-day scenario. | 547 | 200 |

## Batch 6 (original entries 51–60)

Batch 6 commit: `babf9dd4`.

All 13 focused tests and the standalone typecheck passed. The batch 8 production checkpoint verified HTTP status and rendered guide counts. Guide counts below are source prose counts without headings, reference links or disclaimers.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| home-loan-emi-calculator-india | FIXED | Supports zero interest and consistent years/months conversion, with validated terms and capped amortization. | 533 | 200 |
| commercial-loan-calculator | FIXED | Separates recurring coverage and payoff balloon, validates maturity and supports zero interest. | 530 | 200 |
| education-loan-calculator | FIXED | Separates paid and capitalized grace interest and uses the actual fixed monthly balance. | 529 | 200 |
| rv-loan-calculator | FIXED | Reconciles fees, qualifying trade credit and negative equity. | 559 | 200 |
| payment-calculator | FIXED | Validates whole periods, uses stable periodic rates and caps the final installment. | 544 | 200 |
| amortization-calculator | FIXED | Corrects recurring extra principal and aggregates the actual capped schedule. | 534 | 200 |
| apr-calculator | FIXED | Uses a bracketed actuarial solver and positive net proceeds, including zero-rate offers. | 545 | 200 |
| 0-apr-promotion-payoff-calculator | FIXED | Removes invented minimum payments, rounds the payoff target up and reports insufficient payments. | 548 | 200 |
| 1031-exchange-timeline-calculator | FIXED | Uses date-only arithmetic and the earlier applicable return or 180-day deadline, citing 2026 IRS instructions. | 530 | 200 |
| yield-to-maturity-calculator | FIXED | Uses the selected coupon frequency and solves zero and negative bond yields. | 555 | 200 |

## Batch 7 (original entries 61–70)

Batch 7 commit: `0c2c873c`.

All 23 focused tests and the standalone typecheck passed. The batch 8 production checkpoint verified HTTP status and rendered guide counts. Source counts below exclude headings, references and disclaimers.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| capital-asset-pricing-model-calculator | FIXED | Removes fabricated volatility and Sharpe estimates while keeping the CAPM inputs. | 528 | 200 |
| yield-to-call-calculator | FIXED | Uses coupon frequency and terminal call amount consistently and supports negative yields. | 536 | 200 |
| zero-coupon-bond-calculator | FIXED | Supports negative and zero yields with an effective annual discount basis. | 529 | 200 |
| cagr-calculator | FIXED | Validates forward, inverse and annualization modes including zero and unreachable targets. | 532 | 200 |
| rule-of-72-calculator | FIXED | Compares Rules 72, 70 and 69.3 against exact annual compounding. | 521 | 200 |
| loan-to-cost-ltc-ratio-calculator | FIXED | Reports cost and valuation ratios separately and avoids treating a policy cap as approval. | 527 | 200 |
| mortgage-recast-calculator | FIXED | Corrects zero-rate payments and retains signed interest savings after the fee. | 533 | 200 |
| business-loan-payment-calculator | FIXED | Uses net proceeds for cost rate and cash available for debt service rather than revenue. | 527 | 200 |
| loan-origination-fee-calculator | FIXED | Reconciles all three fee treatments with cash to close, disbursement and loan balance. | 535 | 200 |
| cash-back-vs-low-interest-calculator | FIXED | Compares full cash outlay including the rebate and finds the first early-payoff crossover. | 534 | 200 |

## Batch 8 (original entries 71–80)

Batch 8 commit: `ba0872ac`.

Focused tests, standalone typecheck, full production build, SEO hooks, sitemap validator and local HTTP passed. Verified 105 public 200s, 11,799 hidden 404s, matching sitemap and search, and 68 audited guides. The checkpoint covers batches 6 through 8.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| profitability-index-calculator | FIXED | Handles signed flows, conventional IRR only, and verified discounted totals. | 539 | 200 |
| forex-profit-calculator | FIXED | Makes direction explicit and calculates correct pips, currency conversion, exposure and gross margin return. | 531 | 200 |
| fixed-charge-coverage-ratio-calculator | FIXED | Separates the definition, removes speculative grades and reports undefined zero-charge coverage. | 525 | 200 |
| debt-to-asset-ratio-calculator | FIXED | Aligns itemized and totals modes and allows negative net assets. | 527 | 200 |
| total-debt-ratio-calculator | FIXED | Totals documented asset and debt inputs without unsupported scores. | 521 | 200 |
| gross-margin-calculator | FIXED | Separates markup and margin and handles zero denominators and losses. | 529 | 200 |
| quick-ratio-calculator | FIXED | Uses the quick asset definition and meaningful zero-liability handling. | 520 | 200 |
| margin-of-safety-percentage-calculator | FIXED | Preserves signed dollar gaps and distinguishes zero-sales percentages. | 519 | 200 |
| annual-recurring-revenue-calculator | FIXED | Uses opening-cohort retention and explicit snapshot annualization, including zero MRR. | 522 | 200 |
| glycemic-index-calculator | FIXED | Calculates glycemic load from documented available carbohydrate and omits unsupported health predictions. | 534 | 200 |

## Batch 9 (original entries 81–90)

Batch 9 commit: `06b27f52`.

All 13 focused tests and standalone typecheck passed. HTTP and rendered word counts verified at the batch 10 production checkpoint.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| body-frame-size-calculator | FIXED | Applies the MedlinePlus chart and reports uncovered measurements and the overlapping boundary; removes unsupported weight adjustments. | 523 | 200 |
| mets-based-calorie-burn-calculator | FIXED | Uses dated Compendium presets and oxygen-equivalent conversion with total and above-rest energy. | 527 | 200 |
| body-adiposity-index-bai-calculator | FIXED | Calculates Bergman BAI with consistent units and removes unsupported diagnostic categories. | 526 | 200 |
| healthy-weight-calculator | FIXED | Uses adult CDC BMI screening cutoffs and replaces unsupported ideal-weight prescriptions. | 529 | 200 |
| perimeter-calculator | FIXED | Validates actual triangle feasibility and all five boundary modes. | 506 | 200 |
| angle-converter | FIXED | Converts all seven angle units on a common revolution basis. | 505 | 200 |
| z-score-calculator | FIXED | Uses signed standardization and identifies modeled normal-tail probabilities. | 510 | 200 |
| nth-root-calculator | FIXED | Correctly handles real odd roots, zero and undeclared even roots. | 504 | 200 |
| coefficient-of-variation-calculator | FIXED | Distinguishes sample and population variance and checks for a meaningful positive mean. | 507 | 200 |
| harmonic-mean-calculator | FIXED | Uses scaled reciprocals for positive values and keeps arithmetic mean separate. | 503 | 200 |

## Batch 10 (original entries 91–100)

Batch 10 commit: `696c143e`.

All 13 focused tests, standalone typecheck, full production build, SEO hooks, sitemap validator and local HTTP passed. Verified 105 public 200s, 11,799 hidden 404s, matching sitemap and search, and 88 audited guides. The checkpoint covers batches 9 and 10.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| number-sequence-calculator | FIXED | Proper exact Fibonacci integers, separate rule inputs and finite arithmetic/geometric terms. | 506 | 200 |
| root-calculator | FIXED | Correct reciprocal and principal even complex roots, with explicit domain guards. | 510 | 200 |
| acceleration-calculator | FIXED | Uses signed velocity change and explicitly handles invalid or zero elapsed time. | 524 | 200 |
| avogadros-number-calculator | FIXED | Uses exact SI constant, correct mass conversion and absolute ideal gas conditions. | 501 | 200 |
| mean-time-between-failures-mtbf-calculator | FIXED | Removes fabricated zero-failure rates and uses a stated mission for the exponential scenario. | 522 | 200 |
| youtube-revenue-calculator | FIXED | Uses entered creator RPM and matching views, removing unsupported platform payout claims. | 529 | 200 |
| adsense-revenue-calculator | FIXED | Separates page RPM and click-based scenarios and distinguishes page views from impressions. | 517 | 200 |
| margin-calculator | FIXED | Verifies all four forward/inverse pricing modes and zero denominators. | 520 | 200 |
| inflation-adjusted-return-calculator | FIXED | Uses compound real factors and supports deflation and zero time. | 527 | 200 |
| hourly-wage-calculator | FIXED | Uses actual entered paid hours and weeks, with separate gross pay periods. | 522 | 200 |

## Batch 11 (original entries 101–110)

Batch 11 commit `e39d34ab`. All 13 focused tests and standalone typecheck passed. Local HTTP and rendered word counts passed at the batch 12 checkpoint.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| microwave-wattage-conversion-calculator | FIXED | Uses an equal-energy watt-second estimate and removes unverified food, container and cooking adjustments. | 527 | 200 |
| car-lease-calculator | FIXED | Separates MSRP, negotiated price, financed and upfront fees, rent, taxes and trade value. | 527 | 200 |
| early-loan-payoff-savings-calculator | FIXED | Uses capped actual schedules and applies extra principal at the selected month. | 529 | 200 |
| total-loan-cost-calculator | FIXED | Separates upfront and financed fees with one cash-outlay total. | 530 | 200 |
| monthly-car-payment-to-annual-cost-calculator | FIXED | Caps payments with remaining term and separates running costs from economic ownership cost. | 531 | 200 |
| total-cost-of-ownership-calculator | FIXED | Uses resale, exact accrued financing interest through sale, fuel and stated operating expenses without duplicate principal. | 531 | 200 |
| car-financing-interest-calculator | FIXED | Uses disclosed principal or builds it from the quote and applies tax and down payment once. | 529 | 200 |
| car-affordability-calculator | FIXED | Solves discounted payment capacity and correct net trade and tax arithmetic. | 527 | 200 |
| quarter-to-semester-credit-conversion-calculator | FIXED | Converts both directions and distinguishes the arithmetic total from actual transfer or degree approval. | 508 | 200 |
| adjustable-rate-mortgage-calculator | FIXED | Models payment resets on outstanding balance with first, later and absolute rate constraints. | 526 | 200 |

## Batch 12 (original entries 111–117)

All 126 focused tests, standalone typecheck, production build with existing hooks, page-margin check and sitemap validation passed. Local HTTP verified all 105 public routes return 200, every public guide has 501–594 rendered prose words, and 11,799 hidden registry paths return 404 without ads or placeholder pages. Search, Calculator sitemaps and populated categories match the allow-list. The audit also checked unique SEO metadata, canonical links, headings, local link and anchor targets, trust links, ads.txt, robots.txt and placement of the configured test ad slot below each guide. The HTTP checks did not execute browser scripts.

| Slug | Status | Change | Guide words | Local HTTP |
|---|---|---|---:|---:|
| asset-coverage-ratio-calculator | FIXED | Validates balance-sheet amounts and counts the short-term debt adjustment once. | 526 | 200 |
| buy-down-calculator | FIXED | Computes temporary 1-0, 2-1 and 3-2-1 subsidies against the unchanged contractual payment. | 527 | 200 |
| gross-income-calculator | FIXED | Annualizes seven supported pay periods from explicit inputs and reports gross equivalents. | 524 | 200 |
| housing-ratio-calculator | FIXED | Uses consistently annualized or monthly income and the entered housing limit in its capacity figures. | 524 | 200 |
| net-income-calculator | FIXED | Uses entered withholding and deductions with documented pay frequencies, removing unsupported tax estimates. | 526 | 200 |
| total-car-cost-per-mile-calculator | FIXED | Uses entered depreciation and financing interest without double-counting principal, and supports two fuel units. | 528 | 200 |
| miles-per-gallon-calculator-advanced | FIXED | Validates trip and odometer modes and applies exact U.S. gallon and mile conversion factors. | 508 | 200 |

Final verification artifacts beside this log include `tests-batch-twelve.log`, `types-batch-twelve.log`, `build-batch-twelve-final.log`, `margins-batch-twelve.log`, `sitemap-batch-twelve.log` and `http-batch-twelve.json`. The rendered guide counts and HTTP statuses in all batch rows reflect the final checkpoint.

## Completion

All 117 original allow-list entries have been addressed. There are 105 FIXED and 12 HIDDEN. Existing hidden calculators, including dosing tools, remain hidden. No batches remain pending. The ad slot check used a dummy publisher slot. Browser and device interactions, live serving and consent behavior, and Google AdSense approval remain unverified. Before release, configure the real responsive slot as `NEXT_PUBLIC_CALCULATOR_AD_SLOT`, publish the Google consent message and exclude Calculator paths from Auto ads.
