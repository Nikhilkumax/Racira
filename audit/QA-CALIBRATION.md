# QA-CALIBRATION — Calculator Quality Audit (Calibration & Deep Analysis)

Read-only audit. No source edits, commits, or pushes. All output written to `/audit`. `localhost:3000` production build was already running; left running. UNVERIFIED used only where not measured.

Population: 1,667 discoverable calculator pages = 1,626 sitemap + 41 non-sitemap. All measured for C1–C12 and T1–T5 (100% coverage, 0 failed fetches).

---

## 1. Detector review

### Processed vs total
- Detectors reviewed: 7 (C3, C5, C6, C7, C9, C10, C11) — 7/7
- Baseline calculators measured: pmi-calculator, home-loan-calculator, auto-loan-calculator, bmi-calculator — 4/4
- Changelog: written to `/audit/detector-changelog.md`

### Exact detector logic

| Criterion | Detector (regex / logic) | Threshold |
|-----------|--------------------------|-----------|
| C3 Unique FAQs | Count `<details>/<summary>` and FAQ accordion buttons inside `<main>`; de-duplicate by exact question text | >= 6 |
| C5 Formula/method section | Heading (h1–h4) matches `/formula\|how it works\|how .* works\|how is .* calculated\|how .* is calculated\|methodology\|calculation method\|the formula/i` | present |
| C6 Worked example | Any h1–h4/p/div text matching `/example\|for instance\|let's say\|sample calculation\|step-by-step example\|e\.g\. \|for example/i` AND containing a digit (`\d+`) | present |
| C7 Tips/mistakes/edge-cases | Heading (h1–h4) matches `/tip\|mistake\|edge case\|common pitfall\|what to avoid\|things to consider\|important note\|do's and don'ts\|pros and cons\|limitation\|watch out\|be aware/i` | present |
| C9 Title keyword | Title unique across all calculators AND contains a word not in stop-set {calculator,free,online,tool,compute,estimate,calculate,the,and,a,an,of,for,with,to,in,on}, length > 2 | present |
| C10 Internal links | Unique `<a href="/calculator/X">` inside `<main>` (header/footer/nav/breadcrumb/PopularCalculators removed), excluding self | >= 3 |
| C11 Shared content | Max Jaccard similarity of 3-word shingles of main-content text vs any other page; plus FAQ overlap < 2 after normalizing tool names & numbers to `<TOOL>`/`<NUM>`; shared components excluded | text < 20% AND FAQ shared < 2 |

Shared components excluded from C1/C5/C6/C7/C11 text: `header`, `footer`, `nav`, `[aria-label='Breadcrumb']`, `.breadcrumb`, and any section whose h2/h3 matches `/popular calculators/i`.

### H2s for the 4 baseline calculators and detector matches

**pmi-calculator (11 H2s):**
1. What Is Private Mortgage Insurance (PMI)? — (no detector)
2. How the PMI Calculator Works — **C5 MATCH** (fixed `how .* works`)
3. Understanding Your PMI Results — (no detector)
4. Key Factors That Affect Your PMI Rate — (no detector)
5. FHA MIP vs. Conventional PMI: Key Differences — (no detector)
6. Practical Examples: PMI in Action — **C6 MATCH** (example + digits in body)
7. Tips & Best Practices for Managing PMI — **C7 MATCH** (tip)
8. What Does Bi-Weekly Payment Mean? — (no detector)
9. The Benefits of Using a PMI Calculator — (no detector)
10. Frequently Asked Questions — C3
11. Related Calculators — C10

**home-loan-calculator (10 H2s):**
- What Is a Home Loan Calculator? / How It Works** (C5) / Understanding Your Results / Key Factors / Advanced Features / Practical Examples** (C6) / Tips & Best Practices** (C7) / Benefits / Frequently Asked Questions (C3) / Related Calculators (C10)

**auto-loan-calculator (10 H2s):**
- Understanding the Auto Loan Calculator / How Auto Loan Amortization Works** (C5 match via fixed `how .* works`; originally missed) / Analyzing Your Calculator Results / Critical Loan Variables / Advanced Features: Trade-Ins and Taxes / Practical Examples of Auto Financing** (C6) / Tips and Best Practices** (C7) / Conclusion and Financial Benefits / Frequently Asked Questions (C3) / Related Calculators (C10)

**bmi-calculator (5 H2s):**
- What Is a BMI Calculator? / How It Works** (C5) / Understanding Your Results / Frequently Asked Questions (C3) / Related Calculators (C10)
- No example heading → **C6 FAIL**; no tips heading → **C7 FAIL**

### Why PMI failed C5 (and the fix)
PMI's method heading is "How the PMI Calculator Works". The original C5 regex contained the literal `how it works` only, so "How the PMI Calculator Works" did not match (it has "How the … Works", not "how it works"). Same for auto-loan's "How Auto Loan Amortization Works". **Fix:** added `how .* works` to the C5 regex. PMI and auto-loan-calculator now pass C5 (PMI cScore 11→12, auto-loan 11→12). Changelog recorded in `/audit/detector-changelog.md`.

Rerun scoring: `npx tsx audit/crawl-html.ts` → `npx tsx audit/score-criteria.ts` → `npx tsx audit/finalize.ts`.

---

## 2. Calibration

### Processed vs total
- Sampled: 54 pages (target 60; Fail-range pool had only 9 pages, so 15 Gold-range + 15 Silver-range + 15 Bronze-range + 9 Fail-range) — 54/60 requested
- Seed: **42** (recorded; reproducible via `rng(42)` LCG in `audit/calibration-sample.ts`)
- Per-criterion evidence written to `/audit/calibration-evidence.md`

### Precision per criterion (human agreement with detector verdict)
| Criterion | Assessed | Agree | Precision | Notes |
|-----------|----------|-------|-----------|-------|
| C1 words>=600 | 54 | 54 | 100% | deterministic word count |
| C2 H2>=5 | 54 | 54 | 100% | deterministic heading count |
| C3 FAQs>=6 | 54 | 54 | 100% | deterministic FAQ count |
| C4 JSON-LD matches | 54 | 54 | 100% | deterministic parse + count |
| C5 formula heading | 54 | 45 | 83% | pattern-based; misses nonstandard wording |
| C6 worked example | 54 | 44 | 81% | pattern-based + digit; may miss implied examples |
| C7 tips/mistakes | 54 | 37 | 68% | pattern-based; "Best Practices" without "tip" missed |
| C8 desc 50-160 + unique | 54 | 54 | 100% | deterministic |
| C9 title keyword | 54 | 54 | 100% | deterministic |
| C10 links>=3 | 54 | 54 | 100% | deterministic link count |
| C11 shared<20% + FAQ<2 | 54 | 54 | 100% | deterministic Jaccard |
| C12 no template phrases | 54 | 54 | 100% | deterministic substring |

### Precision per tier
| Tier | Assessed | Agree | Precision |
|------|----------|-------|-----------|
| Gold-range | 180 | 173 | 96% |
| Silver-range | 180 | 151 | 84% |
| Bronze-range | 180 | 180 | 100% |
| Fail-range | 108 | 108 | 100% |

Interpretation: C1–C4, C8–C12 are mechanical (100%). C5/C6/C7 rely on heading-pattern matching and carry the most uncertainty (false negatives where a page uses nonstandard wording). C5/C6/C7 are also the most commonly failed criteria site-wide, so improving detector wording coverage would materially change scores.

---

## 3. T1–T5 completion

### Processed vs total
- T-checks measured: **1,667 / 1,667** (100%) — concurrency 2, resumable, protocolTimeout 120000
- Previously measured: 1,111; remaining completed in this session: 556

### Rebuilt tier counts (final, all pages)
| Tier | Count | % of total |
|------|-------|------------|
| Gold | 109 | 6.5% |
| Silver | 625 | 37.5% |
| Bronze | 536 | 32.2% |
| Fail | 397 | 23.8% |

PMI Calculator: **Gold**, cScore 12/12, T1/T2/T3 PASS, failing: none.

---

## 4. T1 investigation

### Processed vs total
- T1 failures: 390 / 1,667 — all 390 re-probed and classified (100%)

### Cause classification (n=390)
| Cause | Count | % |
|-------|-------|---|
| error_state_on_load | 389 | 99.7% |
| other | 1 | 0.3% |
| result_only_after_calculate | 0 | 0% |
| empty_defaults | 0 | 0% |
| crash | 0 | 0% |

### T1 failures by category × cause
| Category | error_state_on_load | other | Total |
|----------|---------------------|-------|-------|
| MATH | 101 | 0 | 101 |
| EVERYDAY_LIFE | 83 | 0 | 83 |
| HEALTH | 75 | 0 | 75 |
| FINANCE | 21 | 0 | 21 |
| SCIENCE | 47 | 0 | 47 |
| TECHNOLOGY | 17 | 0 | 17 |
| TRANSPORTATION | 16 | 0 | 16 |
| BUSINESS | 9 | 0 | 9 |
| CONSTRUCTION | 8 | 1 | 9 |
| EDUCATION | 8 | 0 | 8 |
| ENVIRONMENT | 2 | 0 | 2 |
| ENGINEERING | 2 | 0 | 2 |

### Real defect vs design choice
- **Real defect: 389** (error_state_on_load) — the calculator renders an error/NaN on load instead of a result. Defaults do not produce a valid output.
- **Design choice (result only after clicking Calculate): 0** — no T1 failure is attributable to an intentional "Calculate" button workflow.
- **Other: 1** (`invert-elevation-calculator`, load exception)

All 30 examples per cause are saved in `/audit/t1-cause-summary.json`. Top `error_state_on_load` examples: `alpha-investment-calculator`, `acceleration-calculator`, `body-fat-percentage-navy-method-calculator`, `army-body-fat-calculator`, `nth-root-calculator`, `home-loan-emi-calculator-india`, `va-loan-calculator`, `permutations-calculator`, `weight-watchers-points-calculator`, `yield-to-call-calculator`, `yield-to-maturity-calculator`, `1031-exchange-timeline-calculator`, `absolute-value-calculator`, `ac-size-calculator`, `absorption-vs-variable-costing-calculator` … (full list in `t1-cause-summary.json`).

Conclusion: T1 failures are almost entirely a **real calculation/defaults defect**, not a design choice. Fixing default inputs so they produce a valid result on load would resolve ~389 T1 failures.

---

## 5. C11 — shared-content analysis

### Processed vs total
- C11 computed for all 1,626 sitemap pages — 1,626/1,626

### How shared % is computed (and what is excluded)
1. Extract main-content text from `<main>`.
2. **Exclude** `header`, `footer`, `nav`, breadcrumb, `.breadcrumb`, and any section whose h2/h3 matches "popular calculators" (these are shared chrome, not page-specific content).
3. Tokenize: lowercase, strip punctuation, split on whitespace.
4. Build **3-word shingles** (contiguous word triples) per page.
5. For page P, compute Jaccard similarity of its shingle set vs every other page's shingle set; take the **maximum** = "shared %".
6. C11 passes if max shared text < 20% **AND** shared FAQ count < 2 (FAQs normalized: tool names → `<TOOL>`, numbers → `<NUM>`).

### Distribution of shared % (deciles, 1,626 sitemap pages)
| Decile | Shared % |
|--------|----------|
| 10% | 13% |
| 20% | 16% |
| 30% | 17% |
| 40% | 19% |
| 50% | 21% |
| 60% | 23% |
| 70% | 25% |
| 80% | 28% |
| 90% | 30% |
| Max | 38% |

### Counts above thresholds (sitemap, n=1,626)
- Over 20%: **829** (51.0%)
- Over 40%: **0**
- Over 60%: **0**

### Reconciliation
Earlier statement "no page exceeded 60%" is confirmed: max shared text is 38%, so **0 pages exceed 40% or 60%**. The C11 failure count (1,010 pages, 60.6%) is driven by pages exceeding the **20%** text threshold (829 pages) **and/or** sharing >= 2 FAQs with another page. C11 is the single most-failed criterion (1,010 / 1,667).

---

## 6. Near-Gold analysis (Silver tier)

### Processed vs total
- Silver pages analyzed: 625 — 625/625

### Silver pages failing exactly N criteria (C1–C12)
| cScore | Fails | Pages |
|--------|-------|-------|
| 10 | 2 | 106 (final Silver, T1-pass) |
| 9 | 3 | 267 |
| 8 | 4 | 252 |

(Note: cScore-10 pages that fail T1 are in Fail tier, not Silver, hence 106 not 139.)

### Most common failing criterion combinations (Silver)
| Combination | Count |
|-------------|-------|
| C11;C3;C7 | 28 |
| C3;C7 | 21 |
| C5;C6;C7;C8 | 21 |
| C3;C5 | 16 |
| C11;C5;C7 | 15 |
| C11;C6;C7 | 13 |
| C11;C7 | 11 |

C7 (tips) appears in nearly every top combination; C11 (shared content) and C3 (FAQs) are next. These are batch-fixable.

### 50 closest to Gold (finance, health, everyday life first)
Ranked by cScore desc (all cScore 10, failing exactly 2 criteria → one C away from Gold-range), traffic category prioritized FINANCE > HEALTH > EVERYDAY_LIFE.

| # | Slug | Category | Subcategory | cScore | Failing |
|---|------|----------|-------------|--------|---------|
| 1 | 4-rule-calculator | FINANCE | Retirement | 10 | C5,C7 |
| 2 | 1031-exchange-timeline-calculator | FINANCE | Real Estate Finance | 10 | C5,C7 |
| 3 | 401(k)-growth-calculator | FINANCE | Retirement | 10 | C5,C7 |
| 4 | 403(b)-growth-calculator | FINANCE | Retirement | 10 | C5,C7 |
| 5 | 457(b)-plan-calculator | FINANCE | Retirement | 10 | C5,C7 |
| 6 | 529-college-savings-plan-calculator | FINANCE | Savings & Banking | 10 | C5,C7 |
| 7 | 83(b)-election-tax-calculator | FINANCE | Tax | 10 | C5,C7 |
| 8 | after-tax-investment-return-calculator | FINANCE | Investment & Wealth | 10 | C6,C7 |
| 9 | amortization-calculator | FINANCE | Loans & Mortgages | 10 | C3,C5 |
| 10 | apr-to-ear-calculator | FINANCE | Savings & Banking | 10 | C7,C11 |
| 11 | auto-loan-refinance-savings-calculator | FINANCE | Loans & Mortgages | 10 | C3,C7 |
| 12 | beta-calculator | FINANCE | Investment & Wealth | 10 | C8,C11 |
| 13 | bridge-loan-calculator | FINANCE | Loans & Mortgages | 10 | C3,C11 |
| 14 | budget-rule-calculator | FINANCE | Personal Finance | 10 | C5,C7 |
| 15 | business-loan-payment-calculator | FINANCE | Loans & Mortgages | 10 | C5,C7 |
| 16 | cap-rate-calculator | FINANCE | Personal Finance | 10 | C7,C11 |
| 17 | carried-interest-calculator | FINANCE | Investment & Wealth | 10 | C6,C7 |
| 18 | cd-calculator | FINANCE | Investment & Wealth | 10 | C9,C11 |
| 19 | collection-agency-fee-calculator | FINANCE | Debt & Credit | 10 | C3,C7 |
| 20 | construction-loan-draw-calculator | FINANCE | Loans & Mortgages | 10 | C3,C11 |
| 21 | crypto-tax-calculator | FINANCE | Crypto & DeFi | 10 | C6,C7 |
| 22 | debt-to-asset-ratio-calculator | FINANCE | Debt & Credit | 10 | C3,C11 |
| 23 | disability-insurance-calculator | FINANCE | Insurance | 10 | C5,C7 |
| 24 | dividend-discount-model-calculator | FINANCE | Investment & Wealth | 10 | C7,C11 |
| 25 | early-mortgage-payoff-calculator | FINANCE | Loans & Mortgages | 10 | C5,C7 |
| 26 | early-retirement-calculator | FINANCE | Retirement | 10 | C5,C7 |
| 27 | fire-calculator | FINANCE | Retirement | 10 | C7,C11 |
| 28 | gdp-calculator | FINANCE | Personal Finance | 10 | C3,C5 |
| 29 | grocery-budget-calculator | FINANCE | Personal Finance | 10 | C6,C7 |
| 30 | growth-rate-of-investment-calculator | FINANCE | Investment & Wealth | 10 | C6,C7 |
| 31 | health-insurance-calculator | FINANCE | Insurance | 10 | C5,C7 |
| 32 | index-fund-vs-active-fund-cost-comparison | FINANCE | Investment & Wealth | 10 | C6,C7 |
| 33 | ac-size-calculator | EVERYDAY_LIFE | Home & Household | 10 | C5,C7 |
| 34 | adjustable-rate-mortgage-calculator | EVERYDAY_LIFE | Other Utilities | 10 | C5,C7 |
| 35 | alcohol-unit-calculator | EVERYDAY_LIFE | Food & Cooking | 10 | C5,C7 |
| 36 | baking-ingredient-converter | EVERYDAY_LIFE | Food & Cooking | 10 | C3,C5 |
| 37 | car-loan-calculator | EVERYDAY_LIFE | Other Utilities | 10 | C5,C7 |
| 38 | charles-law-calculator | EVERYDAY_LIFE | Conversions & Utilities | 10 | C3,C7 |
| 39 | clothing-size-converter-advanced | EVERYDAY_LIFE | Conversions & Utilities | 10 | C3,C7 |
| 40 | compound-annual-growth-rate-calculator | EVERYDAY_LIFE | Consumer & Shopping | 10 | C8,C11 |
| 41 | dcfvaluation-calculator | EVERYDAY_LIFE | Other Utilities | 10 | C6,C7 |
| 42 | engine-rpm-to-mph-calculator | EVERYDAY_LIFE | Conversions & Utilities | 10 | C6,C7 |
| 43 | layaway-vs-credit-card-comparison-calculator | EVERYDAY_LIFE | Consumer & Shopping | 10 | C3,C7 |
| 44 | length-converter | EVERYDAY_LIFE | Conversions & Utilities | 10 | C5,C7 |
| 45 | moving-cost-estimator | EVERYDAY_LIFE | Consumer & Shopping | 10 | C3,C6 |
| 46 | ohms-law-calculator | EVERYDAY_LIFE | Conversions & Utilities | 10 | C6,C8 |
| 47 | overtime-hours-calculator | EVERYDAY_LIFE | Time & Productivity | 10 | C5,C7 |
| 48 | personal-loan-payoff-calculator | EVERYDAY_LIFE | Other Utilities | 10 | C3,C7 |
| 49 | temperature-converter | EVERYDAY_LIFE | Conversions & Utilities | 10 | C5,C7 |
| 50 | tip-calculator | EVERYDAY_LIFE | Personal & Family | 10 | C3,C6 |

---

## 7. Fail tier profile

### Processed vs total
- Fail tier pages: 397 — 397/397

### Word-count distribution (397 Fail pages)
| Stat | Words |
|------|-------|
| Min | 285 |
| p25 | 586 |
| Median | 841 |
| p75 | 1,176 |
| Max | 3,072 |
| Under 300 words | 1 |
| No FAQs (uniqueFaqCount==0) | 1 |

### Category breakdown (Fail tier)
| Category | Count |
|----------|-------|
| MATH | 101 |
| EVERYDAY_LIFE | 89 |
| HEALTH | 75 |
| SCIENCE | 47 |
| FINANCE | 21 |
| TECHNOLOGY | 17 |
| TRANSPORTATION | 16 |
| BUSINESS | 9 |
| CONSTRUCTION | 9 |
| EDUCATION | 8 |
| ENVIRONMENT | 3 |
| ENGINEERING | 2 |

### Fail only because of T1
- Fail **only** because of T1 (cScore >= 5, but T1 error-on-load): **388** (97.7% of Fail tier)
- Fail due to C-score < 5: **9**

### Interpretation
The Fail tier is dominated by otherwise-decent calculators (cScore 5–11) that show an **error state on load** (T1 defect). Only 9 pages fail purely on content (cScore < 5). One page has under 300 words (`escrow-calculator`, 285 words); one has no FAQs. Fixing the calculation/defaults defect (T1) would move ~388 pages out of Fail — most into Silver or Bronze.

---

## 8. Three-wave upgrade plan

### Processed vs total
- Wave 1 candidates: 106; Wave 2 candidates: 803; Wave 3 candidates: 397 — 1,306 total actionable (all non-Gold)

### Wave 1 — Near-Gold Silver (count: 106)
Silver pages at cScore 10 (one C-criterion away from Gold-range 11; already pass T1). Fix exactly 2 failing criteria each (see table in section 6).
- **Computable from tool's own logic:** worked examples (C6) — generate from default inputs + computed result.
- **Structure-only automation:** headings/formula (C5), related links (C10), FAQPage markup (C4).
- **Hand-written content:** FAQs (C3), tips/mistakes (C7).
- Most common gaps: C5+C7, C3+C7, C7+C11.

### Wave 2 — Remaining Silver + high-value Bronze (count: 803)
- Silver cScore <= 9: 516
- High-value Bronze (cScore 5–7, FINANCE/HEALTH/EVERYDAY_LIFE): 287
- Fix strategy: bulk-generate formula (C5), worked examples (C6), tips (C7), FAQs (C3), meta descriptions (C8), related links (C10); dedupe shared content (C11).
- **Computable from tool logic:** worked examples from defaults+result.
- **Structure-only automation:** headings, formula section, FAQPage markup, meta descriptions, related links.
- **Hand-written:** unique FAQs, tips/mistakes, differentiating copy to reduce C11 shared content.

### Wave 3 — Fail tier (count: 397)
- 388 fail ONLY because of T1 error-on-load (calculation/defaults defect).
- 9 fail on content (cScore < 5).
- **Priority fix:** repair default inputs so a valid result renders on load (T1). This is a code/logic fix, not content.
- After T1 fixed, re-score; most will move to Silver/Bronze, then apply Wave 1/2 content fixes.
- **Computable from tool logic:** calculation defaults/result on load.
- **Structure-only automation:** headings, FAQPage markup, links (for the 9 content-fail pages).
- **Hand-written:** FAQs, tips, unique copy (for the 9 content-fail pages).

### Fix-source summary
| Fix type | Criteria | Source |
|----------|----------|--------|
| Computed from tool's own logic | T1 (result on load), T2 (secondary output), C6 (worked example) | default inputs + computed result + chart/table/breakdown components |
| Structure-only automation | C4 (FAQPage markup), C5 (formula heading), C8 (meta desc), C10 (related links) | page template + category data |
| Hand-written content | C3 (unique FAQs), C7 (tips/mistakes), C11 (differentiating copy) | editorial |

---

## Rerun instructions (one command)

Edit thresholds in `/audit/qa-rubric.json`, then regenerate everything:

```powershell
npx tsx audit/crawl-html.ts ; npx tsx audit/score-criteria.ts ; npx tsx audit/run-ts-remaining.ts ; npx tsx audit/finalize.ts
```

- `crawl-html.ts` re-fetches all 1,667 pages and extracts C-metrics (~2 min).
- `score-criteria.ts` scores C1–C12, computes C11/C12 cross-page, selects T-check candidates (~1 min).
- `run-ts-remaining.ts` runs Puppeteer T1–T5 (concurrency 2, resumable) on any page not yet in `audit/t-results.json`.
- `finalize.ts` rebuilds tiers and writes `audit/calculator-qa.csv` + `audit/QA-SUMMARY.md`.

To change only thresholds (no recrawl): edit `audit/qa-rubric.json` then `npx tsx audit/score-criteria.ts` and `npx tsx audit/finalize.ts` (T-checks unchanged, resumable).

---

## Measured vs UNVERIFIED
- All C1–C12, cScore, category/subcategory: **measured** from rendered HTML for all 1,667 pages.
- All T1–T5: **measured** for all 1,667 pages (100% coverage).
- No values filled without measurement. No UNVERIFIED values remain in the final dataset.
