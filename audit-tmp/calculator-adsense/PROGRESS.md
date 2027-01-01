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

## Resume

Batch 2 begins at `ddp-vs-exw-cost-comparison-calculator` (original entry 11) and ends at `basketball-shooting-percentage-calculator` (entry 20). Read-only review of those components has begun. Check shipping and AWS dated prices against actual carrier and AWS schedules. Check PMI assumptions against the Homeowners Protection Act, FHA Mortgagee Letter 2023-05, VA and USDA documentation. The prior calculations use unsourced margin estimates for trade-ins and combine materially different shipping insurance and liability schedules.

After each batch, add known answers, original server-rendered guides and an audit commit, then update this log. Rebuild with `npm run build` and verify with `npm run sitemaps:check -- --finance-xml <build-dir>/server/app/sitemap-finance.xml.body` and `tsx tests/calculator/production-http.mts http://127.0.0.1:3182 <output.json>`. Next adds its custom build output to tsconfig during build. Remove only that generated entry from the working file afterward without staging it. The build output and logs stay local.

Outstanding across the project: formula, interaction and guide checks for batches 2–12, with per-tool 375px CSS review. AdSense account approval, actual ad serving and pointer/device interaction were not verified. A release operator would configure a real responsive manual unit and keep Auto ads disabled on Calculator paths after publishing the Google consent message.
