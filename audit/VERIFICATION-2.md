# VERIFICATION-2.md — Read-Only Audit Verification Report

**Date:** 2026-12-18  
**Scope:** Read-only verification against existing production build on `http://localhost:3000` (`c:\Racira\racira-nextjs`). No source files were modified, committed, or pushed.

---

## Summary: Processed vs. Total by Item

| Item | Scope / Check | Processed | Total | Status |
|------|---------------|-----------|-------|--------|
| 1. `isBuilt` contradiction | Registry entries checked (`check-counts.ts` & `check-live-not-built.ts`) | 11,907 | 11,907 | Verified |
| 2. Sitemap audit | `/sitemap.xml` + child sitemaps vs. discoverable slugs | 102 child sitemaps / 1,667 slugs | 102 child sitemaps / 1,667 slugs | Verified |
| 3. Metadata metrics | `calculator-metadata-measured.json` + live crawl FAQ method counts | 1,667 | 1,667 | Verified |
| 4. Duplicate-content analysis | Live HTTP crawl of `<main>` paragraphs & FAQs | 1,667 | 1,667 | Verified |
| 5. Low-word (<300) `ssr:false` & headless render | Puppeteer render (concurrency 2, `protocolTimeout: 120000`) | 8 | 8 | Verified |
| 6. PMI FAQ count check | `PmiCalculator.tsx` + `sample-pmi.html` + `calculator-metadata-measured.json` | 1 | 1 | Verified |
| 7. Hardcoded FHA/USDA/VA rates | `pmiRates.ts`, `pmiLogic.ts`, `PmiCalculator.tsx` | 4 rate groups | 4 rate groups | Verified |
| 8. Housekeeping | `git status`, `package*.json` diff, `npm ls`, port 3000, superseded files | 5 checks | 5 checks | Verified |

---

## 1. Resolving the `isBuilt` Contradiction (11,907 / 11,907)

### Both Scripts' Code

**`scripts/check-counts.ts`** (9 lines):
```ts
import { calculatorRegistry } from "../src/domains/calculator/registry";

const liveByStatus = calculatorRegistry.filter(c => c.status === "live");
const liveByBuilt = calculatorRegistry.filter(c => c.status === "live" && c.isBuilt);

console.log("Total:", calculatorRegistry.length);
console.log("Status=live:", liveByStatus.length);
console.log("Status=live + isBuilt=true:", liveByBuilt.length);
console.log("Status=soon:", calculatorRegistry.filter(c => c.status === "soon").length);
```

**`scripts/check-live-not-built.ts`** (key filter on line 20):
```ts
// Find all status=live, isBuilt=false
const liveNotBuilt = calculatorRegistry.filter(c => c.status === "live" && c.isBuilt === false);
console.log(`Status=live, isBuilt=false: ${liveNotBuilt.length}`);
```

### Side-by-Side Execution Output

Command: `npx tsx scripts/check-counts.ts; Write-Output "---"; npx tsx scripts/check-live-not-built.ts`

```text
Total: 11907
Status=live: 1807
Status=live + isBuilt=true: 943
Status=soon: 10100
---
Status=live, isBuilt=false: 0
CSV written to C:\Racira\racira-nextjs\audit\live-not-built-check.csv

Summary:
Total live, not built: 0
...
```

### Explanation of the Difference

Direct distribution check of `(status, isBuilt, typeof isBuilt)` across all `11,907` registry entries:
- `status === "live"` and `isBuilt === true` (`boolean`): **943**
- `status === "live"` and `isBuilt === undefined` (`undefined`): **864**
- `status === "live"` and `isBuilt === false`: **0**
- `status === "soon"` and `isBuilt === undefined` (`undefined`): **10,100**

`check-counts.ts` used a truthy check (`c.status === "live" && c.isBuilt`), which excluded the **864** `status === "live"` entries where `isBuilt` is `undefined`, yielding **943**.  
`check-live-not-built.ts` used a strict equality check (`c.status === "live" && c.isBuilt === false`), which also excluded all **864** entries where `isBuilt` is `undefined`, yielding **0**.

---

## 2. Sitemap Audit vs. 1,667 Discoverable Slugs (102 / 102 child sitemaps; 1,667 / 1,667 slugs)

Fetched `http://localhost:3000/sitemap.xml` (HTTP 200, **102** child sitemaps, **12** under `/sitemaps/calculators/<category>/1`). Verification script: `audit/verify-sitemap.ts`, output: `audit/sitemap-verification.json`.

- **Total URLs in `/sitemaps/calculators/*`:** **1,626** unique calculator slugs (`0` duplicates).
- **In both sitemap and 1,667 discoverable slugs:** **1,626**
- **In sitemap but NOT in 1,667 discoverable (404 or hidden):** **0**
- **In sitemap AND `noindex`:** **0** (all **35** pages with `robots_raw: "noindex, follow"` in `calculator-metadata-measured.json` are excluded from the sitemap).
- **Discoverable (1,667) but MISSING from the sitemap:** **41** slugs (all return HTTP 200):
  - **35** have `robots: "noindex, follow"` (correctly excluded from sitemap):
    `0-60-mph-acceleration-estimator`, `1-3-5-daily-task-prioritization-calculator`, `arm-vs-fixed-rate-calculator`, `boat-loan-payment-calculator`, `carbon-dating-calculator`, `cat-age-calculator`, `ceiling-floor-calculator`, `closing-cost-calculator`, `consolidation-loan-rate-calculator`, `construction-loan-interest-calculator`, `cooking-temperature-converter`, `coordinate-geometry-calculator`, `countdown-calculator`, `covariance-calculator`, `cpm-calculator`, `csu-gpa-calculator`, `ctr-calculator`, `currency-converter`, `customer-retention-rate-calculator`, `cylinder-calculator`, `decimal-to-fraction-converter`, `density-converter`, `dental-loan-calculator`, `direct-variation-calculator`, `distance-calculator`, `dough-hydration-percentage-calculator`, `escrow-calculator`, `fha-loan-limit-calculator`, `graduated-payment-mortgage-calculator`, `interest-only-loan-payment-calculator`, `piggyback-loan-calculator`, `rent-vs-buy-calculator`, `student-loan-refinance-savings-calculator`, `waste-diversion-calculator`, `working-capital-loan-calculator`
  - **6** have no `robots` tag (`robots_raw: ""`), return HTTP 200, yet are missing from `/sitemaps/calculators/*`:
    `arc-length-calculator`, `audio-file-size-calculator`, `contrast-ratio-calculator`, `password-entropy-calculator`, `perimeter-calculator`, `subnet-calculator`

*(Note: `audit/discoverable-slugs.txt` has 1,670 non-empty lines due to 3 duplicate lines; unique slugs = 1,667, matching `LIVE_CALCULATORS.length` and `calculator-metadata-measured.json`.)*

---

## 3. Recomputed Metrics from `calculator-metadata-measured.json` & Live Crawl (1,667 / 1,667)

### Command Used on `audit/calculator-metadata-measured.json`
```powershell
node -e "
const d = require('./audit/calculator-metadata-measured.json');
const n = d.length;
const words = d.map(x => x.main_content_words).sort((a,b) => a-b);
const median = n % 2 ? words[(n-1)/2] : (words[n/2-1]+words[n/2])/2;
const h2Max = Math.max(...d.map(x => x.h2_count));
const h2MaxSlugs = d.filter(x => x.h2_count === h2Max).map(x => x.slug);
const avgLinks = d.reduce((s,x) => s + x.internal_links_count, 0) / n;
const hasFaqJsonLd = d.filter(x => String(x.jsonld_types).includes('FAQPage')).length;
const totalFaqCount = d.reduce((s,x) => s + (x.faq_count || 0), 0);
console.log({ n, wordMin: words[0], wordMedian: median, wordMax: words[n-1], h2Max, h2MaxSlugs, avgLinks: Number(avgLinks.toFixed(2)), hasFaqJsonLd, totalFaqCount });
"
```

### Measured Figures
- **Total pages:** `1,667`
- **Word count (`main_content_words`):** min = **242** (`escrow-calculator`), median = **732**, max = **2,729**
- **Max H2 count:** **12** (`compound-annual-growth-rate-calculator`, `nth-root-calculator`)
- **Average internal links:** **12.14**
- **Pages with `FAQPage` JSON-LD:** **1,532** / 1,667 (verified both in `calculator-metadata-measured.json` via `jsonld_types` string `"BreadcrumbList; FAQPage"` and in live crawl)
- **Total FAQ count by method** (measured by `audit/crawl-duplicate-and-faq.ts` across all 1,667 live pages):
  - **`FAQPage` JSON-LD (`mainEntity.length`):** **6,917** questions (across 1,532 pages)
  - **`<details>` elements in `<main>`:** **6,926** elements (across 1,532 pages; matches `faq_count` sum `6,926` in `calculator-metadata-measured.json`)
  - **Visible accordion (`button[aria-expanded]` in `<main>`):** **0** (across 0 pages)

---

## 4. Rendered Duplicate-Content Analysis on 1,667 Live Pages (1,667 / 1,667)

Script: `audit/crawl-duplicate-and-faq.ts` (concurrency 16, 0 errors, 8.0s).  
Outputs: `audit/duplicate-content-by-page.csv` and `audit/duplicate-content-summary.json`.

- **Method:** Extracted `<p>` elements inside `<main>` and FAQ questions (`<details> > summary`, fallback `FAQPage` JSON-LD). Normalized by replacing the tool name (`calc.name`, `<h1>`, slug words) with `<TOOL>` and numbers/currency/percentages with `<NUM>`, lowercasing, collapsing whitespace, and hashing with SHA-256. A paragraph is counted as shared if its hash appears on **≥ 6 pages** (i.e., 5 or more other pages).

### 4f. Classification Counts & CSV
- **Class A (`< 20%` shared paragraph words):** **1,223** pages (73.4%)
- **Class B (`20% – 60%` shared paragraph words):** **444** pages (26.6%)
- **Class C (`> 60%` shared paragraph words):** **0** pages (0.0%)
- **CSV:** [duplicate-content-by-page.csv](file:///c:/Racira/racira-nextjs/audit/duplicate-content-by-page.csv)

### 4d. Top 25 Repeated Paragraphs (with Page Counts)

*(Note: Ranks 1–8 appear on 1,661 pages because `<PopularCalculators>` renders 8 calculator card descriptions inside `<main>`.)*

| Rank | Pages | Normalized Text |
|---:|---:|---|
| 1 | 1,661 | `detailed auto loan with trade-in, taxes, fees, and amortization.` |
| 2 | 1,661 | `calculate bike loan emi, total cost, and repayment breakdown.` |
| 3 | 1,661 | `estimate boat financing payments, interest, and amortization.` |
| 4 | 1,661 | `calculate student loan payments with income-driven repayment plans.` |
| 5 | 1,661 | `calculate gold loan amount based on gold weight, purity, and ltv ratio.` |
| 6 | 1,661 | `calculate usda loan payments with guarantee fee and income eligibility.` |
| 7 | 1,661 | `calculate lap emi based on property value and loan-to-value ratio.` |
| 8 | 1,661 | `calculate home loan emi, total interest, and amortization schedule.` |
| 9 | 11 | `<NUM>` |
| 10 | 8 | `calculate how extra payments accelerate your mortgage payoff date.` |
| 11 | 5 | `m = p [ r(<NUM> + r)^n ] / [ (<NUM> + r)^n –<NUM> ]` |
| 12 | 5 | `constants checked<NUM>-<NUM>-<NUM> against the sources named in bakerspercentconstants.ts (king arthur baking ingredient weight chart and professional yeast reference). amounts are weight-based on purpose — cup volumes vary with how a flour is milled, stored and scooped, so this family never converts cups to grams.` |
| 13 | 5 | `constants checked<NUM>-<NUM>-<NUM> against the sources named in bakingsubstitutionconstants.ts — the american olive oil producers association conversion chart, colorado state university extension, oregon state university extension food hero, kansas state university research and extension, bob's red mill and the u.s. butter grade standard. every substitution in this family is a starting point, not a guarantee: bakers should expect small texture and browning differences, and read the amount as “about”, not exact.` |
| 14 | 5 | `log scale — target unit highlighted in amber` |
| 15 | 4 | `<NUM> ft` |
| 16 | 3 | `(<NUM> years)` |
| 17 | 3 | `where:` |
| 18 | 3 | `separate numbers with commas, spaces or new lines.` |
| 19 | 3 | `m = p × r(<NUM>+r)n / ((<NUM>+r)n −<NUM>)` |
| 20 | 3 | `<NUM> mph` |
| 21 | 2 | `m = p[r(<NUM>+r)^n] / [(<NUM>+r)^n -<NUM>]` |
| 22 | 2 | `minimums are the floor of the plan. they keep every account current while the extra is concentrated on one target, and when an account is paid off its minimum is redirected rather than spent. lowering a minimum lengthens the schedule for every remaining debt.` |
| 23 | 2 | `<NUM> days` |
| 24 | 2 | `ap, accrued liabilities, short-term debt` |
| 25 | 2 | `furthermore, lifting weights is the only way to build lean muscle mass. muscle is metabolically "expensive" tissue. your body must burn calories just to keep muscle tissue alive, even when you are sleeping. every pound of new muscle you add to your frame burns approximately<NUM> to<NUM> additional calories per day.` |

### 4d. Top 25 Repeated FAQ Questions (with Page Counts)

| Rank | Pages | Normalized Question |
|---:|---:|---|
| 1 | 9 | `what is the rule of<NUM>?` |
| 2 | 7 | `advanced options ▼` *(non-FAQ `<details>` UI element)* |
| 3 | 6 | `what is the<NUM> rule?` |
| 4 | 4 | `what is the break-even point?` |
| 5 | 4 | `what discount rate should i use?` |
| 6 | 4 | `what does piti stand for?` |
| 7 | 4 | `how is the monthly payment calculated?` |
| 8 | 4 | `what is a z-score?` |
| 9 | 4 | `what is a half-life?` |
| 10 | 4 | `what units should i use?` |
| 11 | 4 | `why must temperature be in kelvin?` |
| 12 | 3 | `should i refinance my student loans?` |
| 13 | 3 | `what is net operating income (noi)?` |
| 14 | 3 | `what is the debt avalanche method?` |
| 15 | 3 | `what is the debt snowball method?` |
| 16 | 3 | `what is the difference between margin and markup?` |
| 17 | 3 | `what is the profitability index (pi)?` |
| 18 | 3 | `what is yield to maturity (ytm)?` |
| 19 | 3 | `what happens if i make extra payments?` |
| 20 | 3 | `how is overtime pay calculated?` |
| 21 | 3 | `what is the retention ratio?` |
| 22 | 3 | `what is salvage value?` |
| 23 | 3 | `what is margin of safety?` |
| 24 | 3 | `what is days sales outstanding (dso)?` |
| 25 | 3 | `what is a good roe?` |

### 4e. Results Grouped by Category (All 12) & Top 10 Subcategories (of 115)

| Category | Pages | Avg % Shared | Class A | Class B | Class C |
|---|---:|---:|---:|---:|---:|
| ENVIRONMENT | 31 | 21.99% | 9 | 22 | 0 |
| EDUCATION | 35 | 19.35% | 19 | 16 | 0 |
| MATH | 136 | 18.65% | 73 | 63 | 0 |
| TECHNOLOGY | 57 | 18.05% | 29 | 28 | 0 |
| SCIENCE | 98 | 17.72% | 59 | 39 | 0 |
| EVERYDAY_LIFE | 232 | 16.99% | 160 | 72 | 0 |
| BUSINESS | 220 | 14.66% | 189 | 31 | 0 |
| FINANCE | 475 | 14.35% | 356 | 119 | 0 |
| HEALTH | 262 | 11.82% | 212 | 50 | 0 |
| ENGINEERING | 14 | 11.82% | 12 | 2 | 0 |
| TRANSPORTATION | 84 | 10.89% | 82 | 2 | 0 |
| CONSTRUCTION | 23 | 10.45% | 23 | 0 | 0 |

Top 10 subcategories by average % shared (full 115 subcategories in `audit/duplicate-content-summary.json`):
1. `ENVIRONMENT / Offset & Sequestration` (1 page, 29.72% avg, 0 A / 1 B)
2. `EDUCATION / Teaching & Curriculum` (3 pages, 28.84% avg, 0 A / 3 B)
3. `ENVIRONMENT / Carbon Footprint` (9 pages, 28.13% avg, 0 A / 9 B)
4. `ENGINEERING / Environmental Engineering` (2 pages, 25.49% avg, 0 A / 2 B)
5. `ENVIRONMENT / Ecology & Biodiversity` (4 pages, 24.41% avg, 1 A / 3 B)
6. `ENVIRONMENT / Crops & Soil` (2 pages, 24.34% avg, 0 A / 2 B)
7. `EDUCATION / Study Skills & Productivity` (4 pages, 23.77% avg, 2 A / 2 B)
8. `HEALTH / Cycling & Water Sports` (10 pages, 23.75% avg, 2 A / 8 B)
9. `ENVIRONMENT / Water & Waste` (1 page, 23.05% avg, 0 A / 1 B)
10. `EDUCATION / GPA & Grades` (8 pages, 21.67% avg, 3 A / 5 B)

---

## 5. Pages Under 300 Words — `ssr:false` Check & Headless Render (8 / 8)

Checked `src/app/calculator/lazyComponents.tsx`: **`ssr: false` count = 0**. None of the 8 pages under 300 SSR words load with `ssr: false`.

Rendered all **8** pages with Puppeteer (`audit/render-low-word.ts`, concurrency 2, `protocolTimeout: 120000`, `waitUntil: "networkidle0"` + 500ms settle):

| Slug | SSR Words | Headless Rendered Words | Delta | H2s | `<details>` |
|---|---:|---:|---:|---:|---:|
| `arm-vs-fixed-rate-calculator` | 247 | 280 | +33 | 1 | 0 |
| `closing-cost-calculator` | 284 | 285 | +1 | 2 | 0 |
| `construction-loan-interest-calculator` | 270 | 289 | +19 | 3 | 2 |
| `dental-loan-calculator` | 270 | 268 | -2 | 3 | 2 |
| `escrow-calculator` | 242 | 252 | +10 | 1 | 0 |
| `graduated-payment-mortgage-calculator` | 272 | 344 | +72 | 3 | 2 |
| `piggyback-loan-calculator` | 277 | 304 | +27 | 3 | 2 |
| `working-capital-loan-calculator` | 288 | 288 | 0 | 3 | 2 |

6 of the 8 pages remain under 300 words even after full client-side hydration.

---

## 6. PMI FAQ Investigation (1 / 1)

Checked `src/domains/calculator/components/PmiCalculator.tsx` (lines 1108–1117), `audit/sample-pmi.html`, and `audit/calculator-metadata-measured.json`:
- **`PmiCalculator.tsx`:** Passes **8** FAQ objects to `<FAQSection faqs={[...]} />`.
- **`audit/sample-pmi.html`:** Contains **8** `<details>` elements and **8** `FAQPage` JSON-LD `mainEntity` items — 100% identical.
- **`calculator-metadata-measured.json`:** Records `faq_count: 8` for `pmi-calculator`.
- **Conclusion:** **No FAQ is missing.** The "9 FAQs in component, 8 in FAQPage JSON-LD" claim in `PMI-CALCULATOR.md` and `FINAL-AUDIT-REPORT.md` was a miscount in the earlier audit.

---

## 7. Hardcoded FHA / USDA / VA Rate Constants — Source Comments & Dates

| Rate / Constant | File & Line(s) | Value(s) | Source Citation Comment? | Date in Code? |
|---|---|---|---|---|
| `getFhaAnnualMipRate(ltv)` | `src/domains/calculator/components/pmiRates.ts:55-59` | `0.50` (`<=90`), `0.50` (`<=95`), `0.55` (`>95`) | **No** (only `// Annual MIP rates for loans with term > 15 years`) | **No** |
| `FHA_UPFRONT_MIP_RATE` | `src/domains/calculator/components/pmiRates.ts:62` | `0.0175` | **No** (only `// FHA upfront MIP as a fraction of base loan amount`) | **No** |
| USDA annual guarantee fee | `src/domains/calculator/components/pmiLogic.ts:354-357` | `0.35` | **No** (no comment on USDA branch) | **No** |
| VA funding fee default | `src/domains/calculator/components/PmiCalculator.tsx:100` & `pmiLogic.ts:308` | `"2.15"` / `2.15` | **No** (no comment on state or calculation) | **No** |

---

## 8. Housekeeping (5 / 5)

- **`git status --short`:** Only untracked files in `audit/` and `scripts/`; **0** modified tracked files.
- **`git diff package.json package-lock.json`:** Empty (no changes).
- **`npm ls puppeteer cheerio --depth=0`:**
  - `cheerio@1.2.0 extraneous`
  - `puppeteer@26.3.0 extraneous`
- **Server on port 3000:** Running (`Test-NetConnection -ComputerName localhost -Port 3000 -InformationLevel Quiet` -> `True`).
- **Audit files containing estimated / superseded figures (marked `SUPERSEDED`, not deleted):**
  - `audit/CALCULATOR-METADATA-REPORT.md` — marked `SUPERSEDED` (contains `estimated_content_words: 800` placeholder, 1,807/1,670 scope).
  - `audit/FINAL-AUDIT-REPORT.md` — marked `SUPERSEDED` (contains `~400` estimated FAQPage JSON-LD, `150/815/3,500` word counts, `9 vs 8` PMI FAQ claim).
  - `audit/PMI-CALCULATOR.md` — marked `SUPERSEDED` (contains `9 FAQs in component, 8 measured in FAQPage JSON-LD`).
  - `audit/calculator-metadata.csv` — `SUPERSEDED` (contains `estimated_content_words: 800` placeholder; superseded by `calculator-metadata-measured.csv`).
  - `audit/calculator-metadata-summary.json` — `SUPERSEDED` (summary of unmeasured metadata; superseded by `calculator-metadata-measured.json` and `VERIFICATION-2.md`).
