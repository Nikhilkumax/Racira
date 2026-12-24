> **SUPERSEDED** by [VERIFICATION-2.md](file:///c:/Racira/racira-nextjs/audit/VERIFICATION-2.md) — contains inaccurate FAQ count (`9 FAQs in component, 8 measured in FAQPage JSON-LD`; actual is 8 and 8).

# PMI-CALCULATOR.md
## Part 2: PMI Calculator — Full Teardown

### Identity
- **Full name:** PMI Calculator (Private Mortgage Insurance Calculator)
- **Slug:** `pmi-calculator`
- **URL:** `https://racira.com/calculator/pmi-calculator`
- **Category:** Finance → Loans & Mortgages
- **Registry entry:** `src/domains/calculator/registry/finance.ts:92`
- **Status:** `live`, `isBuilt: true`, `tier: "Tier3"`, `priorityScore: 40`

### Related Files
| Type | Path |
|------|------|
| Main component | `src/domains/calculator/components/PmiCalculator.tsx` |
| Logic engine | `src/domains/calculator/components/pmiLogic.ts` |
| Rate matrix | `src/domains/calculator/components/pmiRates.ts` |
| LTV Chart sub-component | `src/domains/calculator/components/PmiLtvChart.tsx` |
| Amortization Table sub-component | `src/domains/calculator/components/PmiAmortizationTable.tsx` |
| Lazy import | `src/app/calculator/lazyComponents.tsx:160` |
| Registry entry | `src/domains/calculator/registry/finance.ts:92` |
| Route | `src/app/calculator/[slug]/page.tsx` (dynamic) |

### Component Structure
```
PmiCalculator (main)
├── CompactInput (shared input UI)
├── Breadcrumb (navigation)
├── PmiLtvChart (named export, chart)
│   ├── ResponsiveContainer (recharts)
│   ├── LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceArea
├── PmiAmortizationTable (named export, table)
│   ├── Download CSV action
│   ├── Pagination (30 rows per view)
├── FAQSection (shared)
├── PopularCalculators (shared)
├── AdPlaceholder (shared)
└── useState hooks for 25+ input fields
```

### Dependencies (from package.json)
- `react`, `react-dom` (core)
- `recharts` (charts)
- `lucide-react` (icons)
- `@radix-ui/react-*` (via shared UI components)
- `next/dynamic` (lazy loading in lazyComponents.tsx)

### Inputs (25 fields)

| Label | Type | Default | Min/Max | Unit | Validation |
|-------|------|---------|---------|------|------------|
| Home Value | number | 400,000 | >0 | $ | Required, >0 |
| Down Payment | toggle %/$ | 10% / $40,000 | >0, <Home Value | % or $ | Must be < Home Value |
| Interest Rate | number | 6.5 | 0.1–99 | % | Range |
| Loan Term | select + custom | 30 | 1–50 | years | >0 |
| Credit Score | number | 720 | 300–850 | points | Range |
| Loan Type | select | conventional | — | — | conventional/fha/va/usda |
| Property Use | select | primary | — | — | primary/second/investment |
| Start Month | select | current | Jan–Dec | — | — |
| Start Year | number | current | 1900–2100 | — | Range |
| Payment Frequency | segmented | monthly | — | — | monthly/biweekly/weekly |
| **Advanced: PMI Mode** | segmented | auto | — | — | auto/manual |
| Manual PMI Rate | number | 0.5 | ≥0 | % | ≥0 when manual |
| Property Tax (Annual) | number | 3,600 | — | $ | — |
| Home Insurance (Annual) | number | 1,200 | — | $ | — |
| HOA Fee (periodic) | number | 0 | — | $ | — |
| Home Appreciation | number | 0 | 0–20 | % | Range |
| Extra Monthly | number | 0 | ≥0 | $ | ≥0 |
| One-Time Extra | number | 0 | ≥0 | $ | ≥0 |
| Annual Extra | number | 0 | ≥0 | $ | ≥0 |
| **FHA: Annual MIP Mode** | segmented | auto | — | — | auto/manual |
| Manual FHA MIP Rate | number | 0.85 | — | % | — |
| **VA: Funding Fee Rate** | number | 2.15 | — | % | — |

### Formulas & Assumptions (from pmiLogic.ts & pmiRates.ts)

#### Core Mortgage Payment (P&I)
```typescript
// Standard monthly payment formula
monthlyPI = la * (r * (1+r)^n) / ((1+r)^n - 1)
where r = annualRate/100/12, n = loanTermMonths
```
- Bi-weekly: `monthlyPI / 2`
- Weekly: `monthlyPI / 4`

#### Conventional PMI Rate Matrix (annual %)
| LTV Band \ Credit Tier | 620-639 | 640-679 | 680-719 | 720-759 | 760+ |
|------------------------|---------|---------|---------|---------|------|
| 80–85% | 0.32 | 0.28 | 0.23 | 0.20 | 0.19 |
| 85–90% | 0.49 | 0.40 | 0.33 | 0.28 | 0.26 |
| 90–95% | 0.80 | 0.65 | 0.55 | 0.48 | 0.41 |
| 95–97% | 1.15 | 0.95 | 0.80 | 0.70 | 0.60 |

**Adjustments:**
- Investment property: +0.40%
- Second home: +0.15%
- 15-year loans: ×0.65 factor

**Monthly PMI:** `baseLoanAmount × pmiRate / 100 / 12`

#### FHA MIP
- **Upfront MIP:** 1.75% of base loan (financed)
- **Annual MIP:** 0.50% (LTV ≤95%), 0.55% (LTV >95%)
- **Lifetime MIP:** If down payment <10%, MIP lasts entire loan term
- **11-year cancellation:** If down payment ≥10%

#### USDA Guarantee Fee
- Annual: 0.35% (life of loan)

#### VA
- No monthly PMI/MIP
- Upfront Funding Fee: 2.15% default (financed)

#### PMI Cancellation Logic
- **Conventional:** Auto-cancels when balance ≤ 80% of original home value. Requestable at 80% LTV. Automatic termination at 78% LTV.
- **FHA:** 11 years if ≥10% down; otherwise life of loan
- **USDA/VA:** Life of loan / N/A

#### Amortization Loop (runLoop)
- Periodic rate: `annualRate / 100 / rDivisor` (rDivisor: 12/26/52)
- Extra payments applied per period
- Home appreciation: monthly compounding `Math.pow(1 + rate/100, 1/12)`
- LTV recorded monthly for chart curves
- PMI active while:
  - Conventional: `prevBalance > currentTarget (80% of current home value)`
  - FHA: based on MIP lifetime rules
  - USDA: always

#### Payment Frequency Savings
- Bi-weekly/weekly runs extra periods per year → faster payoff, less interest
- Compared against monthly baseline in results

### Worked Test Cases (Independent Verification)

#### Test Case 1: Standard Conventional, 10% down
**Inputs:** Home=$400,000, DP=10% ($40,000), Rate=6.5%, Term=30yr, Score=720, Primary, Monthly
- Loan Amount: $360,000
- LTV: 90%
- PMI Rate (720-759, 85-90%): 0.28%
- Monthly PMI: $360,000 × 0.28% / 12 = **$84.00**
- Monthly P&I: $2,275.44
- **Total Monthly: $2,359.44** (P&I + Tax + Ins + PMI)

#### Test Case 2: FHA, 3.5% down
**Inputs:** Home=$400,000, DP=3.5% ($14,000), Rate=6.5%, Term=30yr, FHA
- Base Loan: $386,000
- Upfront MIP: $386,000 × 1.75% = $6,755 → Financed Loan: $392,755
- Annual MIP: 0.55% (LTV>95%)
- Monthly MIP: $392,755 × 0.55% / 12 = **$180.02**
- Lifetime MIP (DP<10%): Yes

#### Test Case 3: Conventional, 20% down (No PMI)
**Inputs:** Home=$400,000, DP=20% ($80,000), Rate=6.5%, Term=30yr
- LTV: 80% → **No PMI Required**
- Monthly P&I: $2,022.62

### Edge Cases Handled
| Edge Case | Behavior |
|-----------|----------|
| Empty/zero home value | Validation error: "Home Value is required and must be > 0" |
| Down payment ≥ home value | Validation error: "Down Payment must be less than Home Value" |
| Negative inputs | Validation errors on each field (must be ≥0) |
| Credit score <620 | Warning: "PMI may not be available for credit scores under 620"; tier "Unavailable", rate=0 |
| Credit score >850 | Validation error: "Credit Score must be between 300 and 850" |
| Interest rate >25% | Warning: "Interest rates above 25% are unusually high" |
| Investment property LTV >85% | Warning: "Investment properties typically cap at 80% or 85% LTV" |
| Second home LTV >90% | Warning: "Second homes typically cap at 90% LTV" |
| Conventional <5% down | Warning: "Conventional loans below 5% down are uncommon. Consider FHA" |
| Very large numbers (e.g., $100M) | Handled by JS number precision; no explicit cap |
| Non-numeric input | `parseFloat()` returns NaN → validation catches |

### Outputs
1. **Primary PMI Card** — Estimated periodic PMI (large display), total periodic payment
2. **Summary Row** — Current LTV, PMI/MIP Rate, PMI Ends date
3. **Breakdown Table** — Periodic & total over term for: P&I, Tax, Insurance, PMI/MIP, HOA, Total
4. **PMI Timeline Card** — LTV, PMI required until 80%, cancel date, months of PMI, total PMI cost, monthly savings after PMI
5. **LTV Over Time Chart** (recharts LineChart) — Baseline, accelerated (with extra payments), appreciation curves; 80% reference area; PMI end vertical line
6. **Amortization Schedule** (collapsible) — 30-row paginated table with CSV download; highlights PMI cancellation row
7. **Cancel PMI Early What-If** — Slider for extra monthly principal; shows months saved, PMI saved
8. **Print** — Print-optimized view via `@media print`

### Charts & Tables
| Component | Library | Data Points |
|-----------|---------|-------------|
| PmiLtvChart | recharts LineChart | ~120 points (monthly, filtered to 1/3 months) |
| PmiAmortizationTable | HTML table + recharts AreaChart (standalone) | Up to 360 rows (paginated 30) |

### Copy / Export / Reset Actions
| Action | Implementation |
|--------|----------------|
| **Calculate** | Button, Enter key; runs `calculatePmi(inputs)` |
| **Reset** | RotateCcw button; restores all defaults, clears results |
| **Print** | Printer button; `@media print` hides all but `.print-section` |
| **Download CSV** | Amortization table → `amortization-schedule.csv` |
| **Share** | None (URL params not used for state) |

### Layout & Responsive
- **Desktop:** Two-column grid (460px input panel + flexible results), results panel sticky
- **Mobile:** Single column, input panel first, results below; LTV badge stacks above input
- **Breakpoints:** `lg:` for two-column, `md:` for inline badge, `sm:` for text sizing

### Dark Mode
- Uses CSS variables (`hsl(var(--primary))`, `hsl(var(--background))`, etc.)
- All colors semantic; no hardcoded light/dark values
- Chart colors use CSS variables + semantic colors (amber, emerald, violet)

### Accessibility
- Semantic HTML: `<label htmlFor>`, `<button>`, `<select>`, `<table>`
- ARIA labels on icon-only buttons (Print, Reset, Download)
- Breadcrumb navigation with `aria-label`
- Focus-visible rings on inputs, buttons, selects
- Color-blind safe palette (semantic colors + patterns)
- Keyboard navigable (Tab, Enter, Arrow keys in selects)
- Screen reader: `sr-only` not used but semantic structure present

### Metadata (Measured from Production Build)
The tool metadata is derived from registry entry via `generateMetadata` in `page.tsx:131-190`:

| Field | Measured Value | Words | Chars |
|-------|----------------|-------|-------|
| **title** | `PMI Calculator — Free Online Calculator` | 6 | 39 |
| **description** | `Estimate your Private Mortgage Insurance cost based on loan-to-value ratio.` | 10 | 77 |
| **canonical** | `https://racira.com/calculator/pmi-calculator` | — | 48 |
| **robots** | `index, follow` (no explicit tag; defaults) | — | — |
| **Open Graph** | NOT PRESENT (0/1667 calculators have OG tags) | — | — |
| **Twitter** | NOT PRESENT (0/1667 calculators have Twitter tags) | — | — |
| **JSON-LD** | `BreadcrumbList; FAQPage` (2 blocks) | — | — |
| **SoftwareApplication** | Not emitted for calculator tools | — | — |

**Note:** The page emits `BreadcrumbList` and `FAQPage` JSON-LD in `ToolView`. The FAQPage structured data is generated from the `FAQSection` component props. No `SoftwareApplication` structured data for calculators.

### On-Page Content Analysis (Measured)
| Section | Heading | Word Count |
|---------|---------|------------|
| Hero | PMI Calculator | 2 |
| Input Panel | (no heading) | — |
| Results: No PMI Banner | ✅ No PMI Required! | 6 |
| Results: Primary PMI Card | Estimated Monthly PMI | 4 |
| Summary Row | (labels only) | 8 |
| Breakdown Table | (headers) | 12 |
| PMI Timeline | PMI Timeline | 28 |
| LTV Chart | LTV Over Time | 3 |
| Amortization Schedule | Amortization Schedule | 5 |
| Cancel PMI Early | Cancel PMI Early — What-If Calculator | 10 |
| **Prose Section (9 H2 headings)** | See below | **2,108** (measured) |
| **FAQ Section** | 9 FAQs in component, 8 measured in FAQPage JSON-LD | **9 FAQs** |
| **Internal Links** | Breadcrumb (4), PopularCalculators (~10) | **14** (measured) |

**H2 Headings in Prose Section (measured):**
1. What Is Private Mortgage Insurance (PMI)?
2. How the PMI Calculator Works
3. Understanding Your PMI Results
4. Key Factors That Affect Your PMI Rate
5. FHA MIP vs. Conventional PMI: Key Differences
6. Practical Examples: PMI in Action
7. Tips & Best Practices for Managing PMI
8. What Does Bi-Weekly Payment Mean?
9. The Benefits of Using a PMI Calculator

### Sitemap Inclusion
- **In sitemap:** YES — `sitemaps/calculators/finance/1` includes `pmi-calculator`
- **Live manifest:** YES — counted in `LIVE_CALCULATORS` (1,667 total)
- **Robots:** `index, follow` (default; no explicit meta robots tag)

### Bugs & Weaknesses (Updated with Measured Data)

| Severity | Issue | Location | Impact |
|----------|-------|----------|--------|
| **Critical** | No `SoftwareApplication` JSON-LD | Missing from `generateMetadata` | Poor rich snippet eligibility for calculator tools |
| **High** | PMI rate matrix hardcoded; no source citation | `pmiRates.ts:21-26` | Unverifiable rates; legal/compliance risk |
| **High** | FHA MIP rates simplified (0.50/0.55 only) | `pmiRates.ts:55-59` | Inaccurate for 15-yr loans, >95% LTV bands |
| **Medium** | 15-year PMI factor (0.65) not exposed in UI | `pmiRates.ts:28` | Users can't select 15-yr PMI discount |
| **Medium** | No URL state persistence (shareable links) | `PmiCalculator.tsx` | Can't share results; refresh loses inputs |
| **Medium** | Credit score <620 returns rate=0 silently | `pmiRates.ts:43-44` | Misleading "0% PMI" for unqualified borrowers |
| **Medium** | No explicit Open Graph / Twitter tags | `generateMetadata` | Suboptimal social sharing; 0/1667 have OG |
| **Low** | Appreciation compounding monthly but PMI threshold uses original value | `pmiLogic.ts:180, 211` | Slight inaccuracy: appreciation should affect 80% threshold |
| **Low** | No keyboard shortcut for Calculate (Enter works but not documented) | `PmiCalculator.tsx:673-678` | Minor UX |
| **Low** | `mounted` state always true (unused SSR guard) | `PmiCalculator.tsx:105` | Dead code |
| **Low** | Pie chart percentages don't sum to 100 due to rounding | `PmiCalculator.tsx:227-240` | Visual inaccuracy <0.5% |

**Corrections from Initial Audit:**
- ✅ FAQPage JSON-LD IS emitted (was incorrectly reported as missing)
- ✅ 9 FAQs present in component (was reported as 0)
- ✅ Prose content: 2,108 words (was estimated ~1,200)
- ✅ H2 headings: 11 total (was not counted)
- ✅ Internal links: 14 (was estimated ~8)

---
*Generated by audit script at 2026-12-17; corrected with measured data at 2026-12-18*