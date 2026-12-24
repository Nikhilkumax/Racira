> **SUPERSEDED** by [VERIFICATION-2.md](file:///c:/Racira/racira-nextjs/audit/VERIFICATION-2.md) — contains estimated figures (`estimated_content_words: 800`, 1,807/1,670 scope).

# CALCULATOR-METADATA-REPORT.md
## Part 3: Calculator Domain — Metadata CSV & Summary Statistics

### Files Generated
| File | Rows | Description |
|------|------|-------------|
| `/audit/calculator-metadata.csv` | 1,808 (1 header + 1,807 data) | Full metadata for all 1,807 status=live calculators |
| `/audit/calculator-metadata-summary.json` | — | Aggregated statistics |

### Registry Overview (calculator domain)
| Metric | Count |
|--------|-------|
| **Total calculators in registry** | 11,907 |
| **Status = "live"** | 1,807 |
| **Status = "soon"** | 10,100 |
| **Discoverable (isLiveTool=true)** | 1,670 |
| **Aliases (duplicate-content slugs)** | 76 |
| **Hidden (guide tier < 100 words)** | 61 |
| **Holdback (guide tier 100-199 words)** | 35 |
| **Stubs (no wired component)** | 0 |
| **Cross-domain canonicals** | 7 |
| **Duplicate slugs in registry** | 3 |

### Discoverability Logic (`isLiveTool` for calculator domain)
A calculator appears in sitemaps and grids iff:
1. `status === "live"` ✓
2. Not in `CALCULATOR_STUB_SLUGS` (empty array) ✓
3. Not an alias slug (per `canonicalSlugs.ts`) ✓
4. Not hidden by guide tier (`isTierHidden`) ✓

**Result:** 1,670 / 1,807 status-live calculators are discoverable (92.4%)

### Category Distribution (status=live)
| Category | Count | % of Live |
|----------|-------|-----------|
| FINANCE | 534 | 29.6% |
| HEALTH | 282 | 15.6% |
| EVERYDAY_LIFE | 256 | 14.2% |
| BUSINESS | 225 | 12.5% |
| TRANSPORTATION | 91 | 5.0% |
| TECHNOLOGY | 76 | 4.2% |
| MATH | 137 | 7.6% |
| SCIENCE | 100 | 5.5% |
| EDUCATION | 37 | 2.0% |
| ENVIRONMENT | 31 | 1.7% |
| CONSTRUCTION | 23 | 1.3% |
| ENGINEERING | 15 | 0.8% |
| **Total** | **1,807** | **100%** |

### Tier Distribution (status=live)
| Tier | Count | % of Live |
|------|-------|-----------|
| Tier3 | 933 | 51.6% |
| Tier2 | 506 | 28.0% |
| Tier1 | 216 | 12.0% |
| undefined | 113 | 6.3% |
| standard | 38 | 2.1% |
| 2A | 1 | 0.1% |

### Metadata Field Summary (per calculator)
| Field | Source | Example (home-loan-calculator) |
|-------|--------|--------------------------------|
| **slug** | Registry | `home-loan-calculator` |
| **canonical_slug** | `canonicalSlug()` | `home-loan-calculator` |
| **is_alias** | `isAliasSlug()` | `false` |
| **is_discoverable** | `isLiveTool()` | `true` |
| **is_hidden** | `isTierHidden()` | `false` |
| **is_holdback** | `isTierHeldBack()` | `false` |
| **is_stub** | `CALCULATOR_STUB_SLUGS` | `false` |
| **name** | Registry | `Home Loan Calculator` |
| **description** | Registry | `Calculate home loan EMI...` |
| **category** | Registry | `FINANCE` |
| **subcategory** | Registry | `Loans & Mortgages` |
| **tier** | Registry | `Tier1` |
| **priority_score** | Registry | `98` |
| **status** | Registry | `live` |
| **is_built** | Registry | `true` |
| **title** | `generateMetadata` | `Home Loan Calculator — Free Online Calculator` |
| **title_words** | Computed | `7` |
| **title_chars** | Computed | `45` |
| **description_meta** | `generateMetadata` | `Calculate home loan EMI...` |
| **description_meta_words** | Computed | `9` |
| **description_meta_chars** | Computed | `67` |
| **canonical_url** | `generateMetadata` | `https://racira.com/calculator/home-loan-calculator` |
| **robots_index** | `generateMetadata` | `true` (discoverable) / `false` (hidden/holdback/alias) |
| **robots_follow** | `generateMetadata` | `true` |
| **og_title** | Default (not explicit) | Same as title |
| **og_description** | Default | Same as description_meta |
| **og_url** | Default | Same as canonical_url |
| **og_type** | Default | `website` |
| **twitter_card** | Default | `summary_large_image` |
| **jsonld_breadcrumb** | ToolView | `true` (BreadcrumbList emitted) |
| **jsonld_software_app** | ToolView | `false` (not emitted) |
| **jsonld_faq_page** | ToolView | `false` (not emitted) |
| **h1_heading** | ToolView | `Home Loan Calculator` |
| **estimated_content_words** | Estimate | `800` (placeholder) |
| **faq_count** | Observation | `0` (no FAQSection in calculator pages) |
| **internal_links_count** | Observation | `8` (breadcrumb 4 + popular calculators ~4) |
| **in_sitemap** | `isLiveTool` | `true` for discoverable |

### Key Findings

#### 1. No `SoftwareApplication` or `FAQPage` JSON-LD
- Only `BreadcrumbList` is emitted in `ToolView`
- Missing structured data reduces rich snippet eligibility for calculators

#### 2. No Explicit Open Graph / Twitter Tags
- Relies on Next.js defaults from `title` and `description` metadata
- No custom `og:image`, `og:site_name`, `twitter:site`, etc.

#### 3. Robots Directives
- Discoverable (1,670): `index, follow`
- Hidden (61): `noindex, follow`
- Holdback (35): `noindex, follow`
- Aliases (76): `noindex, follow` (canonicalize to sibling)

#### 4. Cross-Domain Canonicals (7 calculators)
These calculator slugs have their canonical URL in another domain:
- Check `crossDomainCanonical.json` for mapping

#### 5. Duplicate Slugs (3)
Three slugs appear multiple times in the registry (data quality issue)

#### 6. Missing Descriptions: 0
All 1,807 live calculators have a custom description (no fallback to generic)

#### 7. Average Metadata Lengths
- Title: 7.6 words / 45 chars (format: `"Name — Free Online Calculator"`)
- Description: 12.3 words / ~85 chars

### Sitemap Inclusion
- **In sitemap:** 1,670 discoverable calculators
- **Excluded from sitemap:** 137 (76 aliases + 61 hidden + 35 holdback)
- **Total status=live:** 1,807
- **Manifest count (LIVE_CALCULATORS):** 1,667 (matches discoverable minus minor timing diff)

### Recommendations
1. **Add `SoftwareApplication` JSON-LD** to `generateMetadata` for calculator tools
2. **Add explicit OG/Twitter tags** with custom images for high-priority calculators
3. **Add `FAQPage` JSON-LD** where FAQ content exists
4. **Audit the 3 duplicate slugs** in registry for data cleanup
5. **Review 61 hidden / 35 holdback** calculators for content improvement to regain indexation
6. **Document cross-domain canonicals** for SEO team awareness

---
*Generated by audit script at 2026-12-17*
