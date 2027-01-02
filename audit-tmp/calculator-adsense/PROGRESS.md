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

All 42 focused tests passed. Production verification is running. Source word counts for all 22 audited guides exceeded 500 without headings, references or disclaimers.

| Slug | Status | Change or reason |
|---|---|---|
| returns-processing-cost-calculator | FIXED | Validated costs and the loss share, including zero returns and full loss, and clarified the per-item cost model. |
| rv-loan-payment-calculator | FIXED | Supported a zero rate, capped the final instalment and used the actual accelerated amortization schedule for interest and total. |
| reaction-time-calculator | FIXED | Applied exact speed conversions, validated zero and invalid inputs and replaced driver alertness claims with reference delays. |
| personal-loan-payoff-calculator | FIXED | Added fees to the balance, used the accelerated schedule in the main results, and distinguished hypothetical 2% and 3% minimums from lender rules. |
| mortgage-points-calculator | FIXED | Separated cash-flow break-even from interest through the planned horizon, and made extra payments change amortization. |
| tax-refund-calculator | FIXED | Replaced outdated rates and guessed child credits with the 2026 and 2027 IRS schedules and separately entered qualifying credits. |
| alternator-output-calculator | FIXED | Replaced the invented RPM output curve with measured or specified currents and calculated demand at the entered voltage. |
| fha-loan-calculator | FIXED | Used scheduled annual average balances for insurance, based LTV on the base loan, and stopped counting the financed initial premium twice. |
| cost-per-mile-calculator | FIXED | Removed duplicate down payment from the shared ownership-cost formula, fixed the print control and removed unsupported price benchmarks. |
| car-performance060-calculator | HIDDEN | The 0–60 launch, drivetrain and tire factors were unsourced. The energy lower bound was presented as a calibrated road-test prediction. |

## Resume

After batch 3 production verification, batch 4 starts at `radiator-size-calculator` (original entry 31) and ends at `soccer-goals-per-game-calculator` (entry 40).

After each batch, add known answers, original server-rendered guides and an audit commit, then update this log. Rebuild with `npm run build` and verify with `npm run sitemaps:check -- --finance-xml <build-dir>/server/app/sitemap-finance.xml.body` and `tsx tests/calculator/production-http.mts http://127.0.0.1:3182 <output.json>`. Next adds its custom build output to tsconfig during build. Remove only that generated entry from the working file afterward without staging it. The build output and logs stay local.

Outstanding across the project: formula, interaction and guide checks for batches 4–12, with per-tool 375px CSS review. AdSense account approval, actual ad serving and pointer/device interaction were not verified. A release operator would configure a real responsive manual unit and keep Auto ads disabled on Calculator paths after publishing the Google consent message.
