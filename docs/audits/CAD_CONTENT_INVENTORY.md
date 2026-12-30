# Racira CAD Content Inventory

**Audit Date:** 2026-12-30  
**Scope:** All 16 allowlisted live CAD tools (plus summary of the 51 hidden `status: "live"` tools and 52 `status: "soon"` tools).

---

## Live Allowlisted Tools (16)

| Tool Slug | Words | What It Does | How to Use | Worked Example | Common Mistakes | FAQs | Status |
|---|---:|---|---|---|---|---|---|
| `2d-cad-sketch-tool` | 709 | Present | Present | Present | Present | Present (4) | Complete |
| `scale-bar-tool` | 1364 | Present | Present | Present | Present | Present (3) | Complete |
| `scale-paper-tool` | 1082 | Present | Present | Present | Present | Present (3) | Complete |
| `scale-factor-calculator` | 845 | Present | Present | Present | Present | Present (4) | Complete |
| `cad-grid-planner` | 926 | Present | Present | Present | Present | Present (4) | Complete |
| `distance-calculator-2d` | 795 | Present | Present | Present | Present | Present (4) | Complete |
| `area-calculator-polygon` | 815 | Present | Present | Present | Present | Present (5) | Complete |
| `arc-length-calculator` | 911 | Present | Present | Present | Present | Present (4) | Complete |
| `cad-unit-converter` | 756 | Present | Present | Present | Present | Present (4) | Complete |
| `coordinate-input-tool` | 804 | Present | Present | Present | Present | Present (4) | Complete |
| `tolerance-stack-up-analyzer` | 803 | Present | Present | Present | Present | Present (4) | Complete |
| `true-position-calculator` | 905 | Present | Present | Present | Present | Present (4) | Complete |
| `hole-and-slot-dimensioner` | 870 | Present | Present | Present | Present | Present (4) | Complete |
| `chip-load-calculator` | 791 | Present | Present | Present | Present | Present (4) | Complete |
| `parts-list-bom-builder` | 722 | Present | Present | Present | Present | Present (4) | Complete |
| `drawing-title-block-generator` | 708 | Present | Present | Present | Present | Present (4) | Complete |

---

## Non-Allowlisted Registry Tools (103)

- **51 `status: "live"` tools hidden by `CAD_ALLOWLIST`:** Have SEO entries authored in `src/domains/cad/registry/seo/batch1.ts`–`batch7.ts`, but return HTTP `404` in production and are not publicly accessible.
- **52 `status: "soon"` tools:** Have no component and no SEO content; return HTTP `404` in production.
