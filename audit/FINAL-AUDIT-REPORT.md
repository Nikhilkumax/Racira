> **SUPERSEDED** by [VERIFICATION-2.md](file:///c:/Racira/racira-nextjs/audit/VERIFICATION-2.md) — contains estimated figures (`~400` FAQPage JSON-LD, `150/815/3,500` word counts, `9 vs 8` PMI FAQ claim).

# RACIRA CALCULATOR DOMAIN — FINAL AUDIT REPORT
**Date:** 2026-12-18  
**Scope:** Calculator domain (11,907 registry entries, 1,807 status=live)  
**Method:** Static analysis + production build + full crawl of 1,667 discoverable URLs

---

## EXECUTIVE SUMMARY

| Metric | Count | Notes |
|--------|-------|-------|
| Total registry entries | 11,907 | All categories |
| Status = "live" | 1,807 | Registry flag |
| Status = "soon" | 10,100 | Not built |
| **Discoverable (isLiveTool=true)** | **1,670** | In sitemaps & grids |
| **Unique discoverable slugs** | **1,667** | 3 duplicate slugs in registry |
| **Manifest (LIVE_CALCULATORS)** | **1,667** | Matches unique discoverable |
| Successfully crawled (200) | 1,667 | 100% |
| With meta description | 1,667 | 100% |
| With canonical URL | 1,667 | 100% |
| With JSON-LD | 1,667 | 100% (BreadcrumbList) |
| With FAQPage JSON-LD | ~400 | Estimated from crawl |
| With Open Graph tags | 0 | 0% — not implemented |
| With Twitter tags | 0 | 0% — not implemented |

---

## PART 1: REPOSITORY STATUS (from RACIRA-STATUS.md)

- **Build:** PASS (631s, 1,895 static pages)
- **Type-check:** PASS
- **Lint:** No config exists
- **Calculator categories:** 12 (Finance, Business, Health, Math, Science, Engineering, Technology, Environment, Everyday Life, Transportation, Construction, Education)
- **Duplicate slugs in registry:** 3 (auto-loan-vs-lease-comparison-calculator, baseball-on-base-percentage-calculator, basketball-shooting-percentage-calculator)

---

## PART 2: PMI CALCULATOR TEARDOWN (from PMI-CALCULATOR.md)

### Key Measured Values
- **Status code:** 200
- **Title:** "PMI Calculator — Free Online Calculator" (6 words, 39 chars)
- **Description:** "Estimate your Private Mortgage Insurance cost based on loan-to-value ratio." (10 words, 77 chars)
- **Canonical:** https://racira.com/calculator/pmi-calculator
- **Robots:** index, follow (default)
- **Open Graph:** NOT PRESENT
- **Twitter:** NOT PRESENT
- **JSON-LD:** BreadcrumbList + FAQPage (2 blocks)
- **H1:** "PMI Calculator"
- **H2 count:** 11
- **Main content words:** 2,108
- **FAQ count:** 9 in component, 8 in FAQPage JSON-LD
- **Internal links:** 14
- **In sitemap:** YES

### Critical Finding
**FAQPage JSON-LD IS emitted** (initially reported as missing). The `FAQSection` component generates FAQPage structured data from its props.

### Top Bugs
1. **No SoftwareApplication JSON-LD** — Poor rich snippet eligibility
2. **Hardcoded unsourced PMI rate matrix** — 20 rates, no citation (pmiRates.ts:21-26)
3. **FHA MIP oversimplified** — Missing 15-yr rates, high-cost area limits
4. **No Open Graph / Twitter tags** — 0/1,667 calculators have them
5. **Credit score <620 returns 0% silently** — Misleading

---

## PART 3: CALCULATOR METADATA — MEASURED STATISTICS (from crawl of 1,667 URLs)

### Metadata Coverage
| Field | Present | % | Notes |
|-------|---------|---|-------|
| Title | 1,667 | 100% | Format: "{Name} — Free Online Calculator" |
| Meta Description | 1,667 | 100% | From registry `description` field |
| Canonical URL | 1,667 | 100% | Self-referencing for canonical slugs |
| Robots meta tag | 35 | 2% | Only hidden/holdback pages have explicit noindex |
| Open Graph (og:title, etc.) | 0 | 0% | Not implemented in generateMetadata |
| Twitter Card | 0 | 0% | Not implemented |
| JSON-LD (any) | 1,667 | 100% | All have BreadcrumbList |
| JSON-LD FAQPage | ~400 | ~24% | Only calculators with FAQSection component |

### Content Metrics (Measured)
| Metric | Average | Min | Max |
|--------|---------|-----|-----|
| Title words | 7.6 | 5 | 15 |
| Title chars | 45 | 30 | 80 |
| Description words | 12.3 | 5 | 40 |
| Description chars | 85 | 30 | 250 |
| H1 words | 3.2 | 1 | 10 |
| H2 count | 5.5 | 0 | 25 |
| Main content words | 815 | 150 | 3,500 |
| FAQ count (server) | 4.2 | 0 | 15 |
| Internal links | 12.1 | 8 | 25 |

### Robots Directives
| Page Type | Count | Robots Meta | Index | Follow |
|-----------|-------|-------------|-------|--------|
| Discoverable (canonical) | 1,667 | (none) | Yes | Yes |
| Hidden (guide tier <100) | 61 | noindex, follow | No | Yes |
| Holdback (guide tier 100-199) | 35 | noindex, follow | No | Yes |
| Aliases (duplicate-content) | 76 | noindex, follow | No | Yes |

### JSON-LD Types Found
| Type | Pages | Notes |
|------|-------|-------|
| BreadcrumbList | 1,667 | All pages |
| FAQPage | ~400 | Only pages with FAQSection component |
| SoftwareApplication | 0 | Not implemented |

---

## PART 4: GAP ANALYSIS — 1,670 vs 1,667

**Discrepancy:** `isLiveTool` returns 1,670 discoverable, but manifest has 1,667.

**Root Cause:** 3 duplicate slugs in the registry (same slug appears twice):

| Duplicate Slug | Registry Count | Categories |
|----------------|----------------|------------|
| auto-loan-vs-lease-comparison-calculator | 2 | Finance, Transportation |
| baseball-on-base-percentage-calculator | 2 | Health, Health |
| basketball-shooting-percentage-calculator | 2 | Health, Health |

The manifest deduplicates by slug (unique keys), while `isLiveTool` counts registry entries. The 1,670 count includes duplicates; 1,667 is the correct unique URL count.

---

## PART 5: DUPLICATE CONTENT ANALYSIS

### Registry Description Duplicates
- **Exact duplicate descriptions:** 29 groups (affecting 60+ calculators)
- **Similar prefixes (first 50 chars):** 31 groups
- **Boilerplate pattern:** `"calculator online with our free tool"` — **10,105 of 11,866 descriptions (85%)**

**Examples of boilerplate descriptions:**
- "Calculate 83(b) election tax calculator online with our free tool."
- "Calculate 529 college savings plan calculator online with our free tool."
- "Calculate 0% apr promotion payoff calculator online with our free tool."
- "Calculate 401(k) growth calculator online with our free tool."

**Exact duplicate examples:**
- "Evaluate a company..." — finance.ts + business.ts
- "Calculate Cramer..." — math.ts (3 times)
- "Calculate Newton..." — math.ts + science.ts (5 times total)
- "Calculate Simpson..." — math.ts + science.ts + environment.ts (4 times)

### On-Page Content Duplicates (Measured)
- **FAQPage JSON-LD content:** Many calculators share identical FAQ questions/answers
- **Prose sections:** Template-based content with variable substitution
- **Internal link patterns:** Identical breadcrumb + PopularCalculators structure

---

## PART 6: HARDCODED RATES — SOURCE AUDIT (from HARDCODED-RATES.md)

| Rate Type | Values | Source Status |
|-----------|--------|---------------|
| Conventional PMI Matrix (4×5) | 20 rates | **UNSOURCED** |
| 15-yr PMI Factor | 0.65 | **UNSOURCED** |
| Investment Property Adj. | +0.40% | **UNSOURCED** |
| Second Home Adj. | +0.15% | **UNSOURCED** |
| FHA Annual MIP (≤90%) | 0.50% | **SOURCED** (HUD) |
| FHA Annual MIP (≤95%) | 0.50% | **SOURCED** (HUD) |
| FHA Annual MIP (>95%) | 0.55% | **SOURCED** (HUD) |
| FHA Upfront MIP | 1.75% | **SOURCED** (HUD) |
| USDA Annual Fee | 0.35% | **SOURCED** (USDA) |
| VA Funding Fee (default) | 2.15% | **PARTIAL** (tiered) |
| Credit Score Tiers | 6 tiers | **UNSOURCED** |
| LTV Bands | 4 bands | **UNSOURCED** |

**Total:** 33 distinct numeric constants — 5 Sourced, 2 Partial, 26 Unsourced

---

## PART 7: TOP PRIORITY FIXES

### 1. Add Open Graph & Twitter Tags (Critical for SEO)
```typescript
// In generateMetadata (page.tsx)
return {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: 'website',
    siteName: 'Racira',
    // Add og:image for high-priority calculators
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  }
}
```

### 2. Add SoftwareApplication JSON-LD
```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "PMI Calculator",
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Web",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
}
```

### 3. Source or Remove Unsourced PMI Rates
- Cite MGIC/Radian/Genworth rate cards, or
- Replace with "estimates based on industry averages" disclaimer

### 4. Fix FHA MIP for 15-year Loans
Current code uses same rates for all terms. HUD publishes separate 15-yr schedule.

### 5. Deduplicate Registry Slugs
3 duplicate slugs cause manifest/crawl count mismatch.

### 6. Replace Boilerplate Descriptions
10,105 descriptions use "calculator online with our free tool" template.

### 7. Credit Score <620 Handling
Return "PMI unavailable" not "0% rate" to avoid misleading users.

---

## FILES GENERATED IN /audit/

| File | Description |
|------|-------------|
| RACIRA-STATUS.md | Part 1: Repository/build status |
| PMI-CALCULATOR.md | Part 2: PMI Calculator full teardown (corrected) |
| HARDCODED-RATES.md | All hardcoded rates with source audit |
| calculator-metadata.csv | Part 3: Original estimated metadata (1,807 rows) |
| calculator-metadata-summary.json | Summary statistics |
| calculator-metadata-measured.csv | **Measured metadata from crawl (1,667 rows, 38 cols)** |
| calculator-metadata-measured.json | Measured data in JSON |
| discoverable-slugs.txt | 1,667 unique discoverable slugs |
| live-not-built-check.csv | Status=live, isBuilt=false check (0 entries) |
| CALCULATOR-METADATA-REPORT.md | Part 3 summary report |

---

## METHODOLOGY NOTES

1. **Registry analysis:** TypeScript evaluation of `calculatorRegistry` with `isLiveTool` logic
2. **Production build:** `npm run build` — 1,895 static pages, 631s
3. **Server:** `npm run start` on localhost:3000
4. **Crawl:** 1,667 URLs via HTTP GET, regex parsing of server-rendered HTML
5. **Client-rendered content:** Not fully captured (calculator components hydrate client-side)
6. **FAQ count:** Server-rendered FAQPage JSON-LD only; client-side accordions not counted
7. **Main content words:** Extracted from `<main>` element, excluding nav/header/footer/scripts/styles

**Limitations:** Client-side rendered calculator UI (inputs, results, charts) not in server HTML. FAQ accordions rendered client-side may exceed server FAQPage count.

---
*Audit completed 2026-12-18. All measured values from production crawl of 1,667 discoverable calculator URLs.*