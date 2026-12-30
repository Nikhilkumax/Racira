# Racira CAD Category Audit (`racira.com/cad`)

**Audit Date:** 2026-12-30  
**Scope:** Post-fix verification of all 16 allowlisted CAD tools, category/hub pages, exports, worked examples, AdSense 404 suppression, and Privacy Policy.  
**Environment:** Local production build (`npm run build` + `next start -p 3002`) and live production (`https://racira.com/cad`).

---

## A. Summary

- **Registry total (`src/domains/cad/registry.ts`):** 119 tools across 10 subcategories (`67` `status: "live"`, `52` `status: "soon"`).
- **Public / Allowlisted live tools (`src/domains/cad/allowlist.ts`):** **16** tools across **4** public subcategories (`2D Drafting`: 4, `Measurement & Geometry`: 8, `CNC & Fabrication`: 1, `CAD Utilities`: 3).
  - The remaining **51** `status: "live"` tools and **52** `status: "soon"` tools return **404** in production.
  - **6** subcategories have 0 allowlisted tools and return **404**.
- **Non-tool reference route:** `/cad/gdt` (GD&T Symbol Library) returns **200**.
- **Audit verdicts (16 allowlisted tools):**
  - **PASS:** **16 / 16**
  - **HIDE:** **0**
- **Remaining site-wide note:** No cookie/consent banner component exists in the app (ad scripts are disabled in production; `NEXT_PUBLIC_ADSENSE_VERIFY` is unset).

---

## B. Scorecard (16 Allowlisted Live Tools)

*Rule: Any `N` or `NT` = `HIDE`.*

| Tool Slug | Live 200 & Works | Unique Copy | SSR HTML | 375px OK | Zero Broken Links | Policy/Privacy Safe | No Duplicate | Verdict |
|---|---|---|---|---|---|---|---|---|
| `2d-cad-sketch-tool` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `scale-bar-tool` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `scale-paper-tool` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `scale-factor-calculator` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `cad-grid-planner` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `distance-calculator-2d` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `area-calculator-polygon` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `arc-length-calculator` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `cad-unit-converter` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `coordinate-input-tool` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `tolerance-stack-up-analyzer` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `true-position-calculator` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `hole-and-slot-dimensioner` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `chip-load-calculator` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `parts-list-bom-builder` | Y | Y | Y | Y | Y | Y | Y | **PASS** |
| `drawing-title-block-generator` | Y | Y | Y | Y | Y | Y | Y | **PASS** |

---

## C. Evidence: Exports, Worked Examples & Per-Tool Verification

### 1. Export Measurements (All 3 Tools with File Exports)

*(The other 13 allowlisted tools have no DXF/SVG/PNG/PDF export; `parts-list-bom-builder` and `drawing-title-block-generator` provide clipboard copy only.)*

| Tool | Format | Expected Size | Measured Size |
|---|---|---|---|
| `2d-cad-sketch-tool` | DXF | `100 × 50 mm` rect (from `200 × 100 px` drag) | `spanX = 100`, `spanY = 50` (`minX=50, maxX=150, minY=193, maxY=243`) |
| `2d-cad-sketch-tool` | SVG | `154mm × 104mm` (`150+4 × 100+4 mm` pad), matching `viewBox` | `width="154mm"`, `height="104mm"`, `viewBox="0 0 154 104"` |
| `2d-cad-sketch-tool` | PNG | `200 CSS px = 100 mm` (`2000 * dpr px/m`) | `pHYs` chunk verified at DPR=1 (`2000 px/m`, 50.8 DPI) and DPR=2 (`4000 px/m`, 101.6 DPI) → `100 mm` |
| `scale-bar-tool` | SVG | `104mm × 18.233mm` (`100+4 × 14.233+4 mm`), matching `viewBox` | `width="104mm"`, `height="18.233mm"`, `viewBox="0 0 104 18.233336"` |
| `scale-bar-tool` | PNG | `4×` raster of `104mm × 18.233mm` at `384 DPI` (`1572 × 276 px`) | `1572 × 276 px` with `pHYs` chunk `15118 px/m` (`384 DPI`, unit=`1`) → `104 mm` wide |
| `scale-bar-tool` | PDF | A4 landscape (`841.89 × 595.28 pt`), bar placed at `104 × 18.23 mm` | `MediaBox [0 0 841.89 595.28]`, image `294.80 × 51.69 pt` (`104 × 18.23 mm`) |
| `scale-bar-tool` | DXF | `100 mm` wide bar (`x=2..102`), bar `y=10..14.233 mm`, text `y=17.233 mm`, `h=2.5 mm` | `spanX = 100`, `y=10..19.73 mm` (earlier `62 mm` report was a line-by-line parser artifact reading label `"20"` as group code `20` before `72`); added `11/21` alignment points for justified `TEXT` |
| `scale-paper-tool` | SVG | `320 × 220` proportional comparison diagram | `width="320"`, `height="220"`, `viewBox="0 0 320 220"` |
| `scale-paper-tool` | PNG | `3×` raster of `320 × 220` (`960 × 660 px`) | `960 × 660 px`, no `pHYs` chunk (3× diagram export) |

### 2. Worked Examples Verification

| Tool | Inputs | Value Stated on Page | Actual Tool Output |
|---|---|---|---|
| `2d-cad-sketch-tool` | `200 × 100 px` rect (`100 × 50 mm`) | `W: 100.0 mm H: 50.0 mm`, `100 × 50 mm` DXF | `100.0 mm × 50.0 mm` readout; DXF `spanX = 100`, `spanY = 50` |
| `scale-paper-tool` | Baseline `A3`, Comparison `A4` (and `A4 → A3`) | `−29.3%` (`0.707×`) linear, `−50.0%` area; `+41.4%` (`1.414×`) reverse | `-29.3% · 0.707×` width/height/diagonal, `-50% · 0.5×` area; `+41.4% (1.414×)` |
| `cad-grid-planner` | `297 × 210 mm`, `10 mm` spacing, `4` sub-divisions | `2.5 mm` minor, `30 × 22` lines, `660` intersections, `29 × 21` cells, `119 × 85` minor | `2.5 mm`, `30`, `22`, `660`, `29 × 21`, `119 × 85` |
| `arc-length-calculator` | `r = 50 mm`, `angle = 60°` | `52.360 mm` arc, `50.000 mm` chord, `6.699 mm` sagitta, `1308.997 mm²` sector | `52.360 mm`, `50.000 mm`, `6.699 mm`, `1308.997 mm²` |
| `coordinate-input-tool` | Cart `(30, 40)` ↔ Polar `(50, 53.13°)` | `r = 50.000 mm`, `θ = 53.130°`, Quadrant `I` ↔ `X = 30.000 mm, Y = 40.000 mm` | `r = 50.000 mm`, `θ = 53.130°`, `I` ↔ `X = 30.000 mm, Y = 40.000 mm` |
| `true-position-calculator` | `ΔX = 0.1 mm`, `ΔY = 0.2 mm`, `tol = 0.5` / `0.4 mm` | `0.224 mm` radial, `Ø 0.447 mm` TP, `PASS ✓` at `0.5`, `FAIL ✗` at `0.4` | `0.224 mm`, `Ø 0.447 mm`, `PASS ✓` at `0.5`, `FAIL ✗` at `0.4` |
| `hole-and-slot-dimensioner` | Slot `1×`, `10 mm` wide, `30 mm` long | `1× 10.0 × 30.0 SLOT`, `R5.0`, `20.0 mm` straight, `278.54 mm²` area | `1× 10.0 × 30.0 SLOT`, `R5.0`, `20.0 mm`, `278.54 mm²` |

### 3. Per-Tool Functional, Input & SEO Summary (All 16 Tools)
- **`2d-cad-sketch-tool`:** Line/rect/circle/polyline/select/move/delete/undo/snap/grid/DXF/SVG/PNG all work; circle `maxY` fixed; 709-word SEO + 4 FAQs; removed from `holdback.json` (no `noindex`, in `/sitemaps/cad/2d-drafting/1`).
- **`scale-bar-tool`:** Default `1:200` (`5 mm` seg, `100 mm` total = `20 m`, `5` exponential steps) verified; SVG `width`/`height` in `mm`; Manual rows `<= 0`, `NaN`, or `> manualRangeMax` block all 4 exports.
- **`scale-paper-tool`:** `8R (8 × 10 in)` label fixed; all 6 historical paper pairs disambiguated by inch size; worked example added.
- **`scale-factor-calculator`:** `50 / 2500` → `0.02`, `1:50`, `2%`; rejects `0`/negative/empty cleanly.
- **`cad-grid-planner`:** `297 × 210` at `10 mm` / `4` → `2.5 mm`, `30 × 22`, `660`; SVG preview capped at `200` lines/axis with `grid-cap-note`.
- **`distance-calculator-2d`:** `(0,0)→(30,40)` → `50.000 mm`, `53.130°`; empty input → `—`.
- **`area-calculator-polygon`:** `(0,0),(30,0),(0,40)` → `600.000 mm²`, `120.000 mm`, `CCW`; collinear → `Degenerate`, `0.000 mm²`.
- **`arc-length-calculator`:** `r=50, 60°` → `52.360 mm`; `400°` or `r=0` → `—`; worked example + common mistakes added.
- **`cad-unit-converter`:** `1 in` → `25.4 mm`; empty → `—`.
- **`coordinate-input-tool`:** `(30,40)` ↔ `(50, 53.13°)`; negative polar radius rejected (`neg-r-error`, `—`); worked example + updated FAQ.
- **`tolerance-stack-up-analyzer`:** `50±0.3, 10±0.1, 25±0.2` → `85.000 ± 0.600` WC / `± 0.374` RSS; negative tol rejected (`neg-tol-error`); all-zero → `0.000 narrower (0%)`.
- **`true-position-calculator`:** `0.1, 0.2, 0.5` → `Ø 0.447 mm` `PASS ✓`; `tol <= 0` rejected (`tol-error`, `—`); worked example added.
- **`hole-and-slot-dimensioner`:** Hole/THRU/Slot work; `slotL < slotW` → `—`; worked example added.
- **`chip-load-calculator`:** `600 / (8000 × 2)` → `0.0375 mm/tooth`, `MRR 10800 mm³/min`; negative `ae` → `—`.
- **`parts-list-bom-builder`:** Default `3` lines / `18` qty; Copy CSV works; negative/invalid qty rejected (`neg-qty-error`, `—`); common mistakes added.
- **`drawing-title-block-generator`:** Live preview + Copy text block (`9` fields); common mistakes added.

---

## D. Grade per Tool

- **KEEP (16):** `2d-cad-sketch-tool`, `scale-bar-tool`, `scale-paper-tool`, `scale-factor-calculator`, `cad-grid-planner`, `distance-calculator-2d`, `area-calculator-polygon`, `arc-length-calculator`, `cad-unit-converter`, `coordinate-input-tool`, `tolerance-stack-up-analyzer`, `true-position-calculator`, `hole-and-slot-dimensioner`, `chip-load-calculator`, `parts-list-bom-builder`, `drawing-title-block-generator`.
- **HOLD (0):** None.
- **DELETE (0):** None.

---

## E. Category and Site-Wide Findings

### 1. Hub, GD&T Library, and Subcategory Pages
| Route | HTTP | Title | Canonical | OG & Twitter | H1 / H2 | Footers | Broken Links | 375px Overflow | Console Errors |
|---|---|---|---|---|---|---|---|---|---|
| `/cad` | 200 | `Free CAD Tools — Sketch, Draft & Measure \| Racira` | `https://racira.com/cad` | Match | 1 / 4 | 1 | 0 | No | 0 |
| `/cad/gdt` | 200 | `GD&T Symbol Library — Every Geometric Tolerancing Symbol \| Racira` | `https://racira.com/cad/gdt` | Match (own OG & Twitter tags) | 1 / 7 | 1 (with `<LegalLinks />`) | 0 | No | 0 |
| `/cad/2d-drafting` | 200 | `2D Drafting — Racira CAD` | `https://racira.com/cad/2d-drafting` | Match | 1 / 0 (150–250w SSR intro) | 1 | 0 | No | 0 |
| `/cad/measurement-and-geometry` | 200 | `Measurement & Geometry — Racira CAD` | `https://racira.com/cad/measurement-and-geometry` | Match | 1 / 0 (150–250w SSR intro) | 1 | 0 | No | 0 |
| `/cad/cnc-and-fabrication` | 200 | `CNC & Fabrication — Racira CAD` | `https://racira.com/cad/cnc-and-fabrication` | Match | 1 / 0 (150–250w SSR intro) | 1 | 0 | No | 0 |
| `/cad/cad-utilities` | 200 | `CAD Utilities — Racira CAD` | `https://racira.com/cad/cad-utilities` | Match | 1 / 0 (150–250w SSR intro) | 1 | 0 | No | 0 |

### 2. AdSense 404 & Holdback Verification (`NEXT_PUBLIC_ADSENSE_VERIFY=snippet`)
- Fixed `src/app/not-found.tsx` (`data-no-ads="true"`) and `src/components/AdSenseVerification.tsx` (check `[data-no-ads="true"]` on all routes, plus `holdback.cad`, `holdback.calculator`, and `isColorHeld`).
- Verified locally with `NEXT_PUBLIC_ADSENSE_VERIFY=snippet`: `/cad/scale-bar-tool` renders 1 verification tag, while `/cad/floor-plan-drawer` (soon 404), `/cad/line-weight-manager` (hidden 404), and `/this-route-does-not-exist-404` emit `0` AdSense tags and `0` requests to `googlesyndication` / `adsbygoogle`.

### 3. Privacy Policy, `ads.txt`, `robots.txt`, Sitemaps & Counts
- **Privacy Policy (`src/app/(home)/privacy-policy/page.tsx`):** Section `4. Advertising` explicitly covers Google AdSense, third-party vendor/Google advertising cookies, and opt-out links (`https://www.google.com/settings/ads`, `https://www.aboutads.info/choices`, and browser settings).
- **`ads.txt` & `robots.txt`:** Both return `200` on production; `robots.txt` allows `/` and `/ads.txt` for `Googlebot` and `Mediapartners-Google`.
- **Tool counts & sitemaps:** Hero search (`16`), `layout.tsx` metadata (`16`), `[slug]/page.tsx` footer (`16`), and the 4 CAD sitemaps (`16` tools including `2d-cad-sketch-tool`) all match `CAD_ALLOWLIST.length === 16`.
- **Build & Test Results:** `npx tsc --noEmit` exit 0; `npm run build` exit 0; CAD Playwright suites: **88 passed, 0 failed, 1 skipped** (`AdSenseVerification` test skips on the default non-verify build and passed separately on the `NEXT_PUBLIC_ADSENSE_VERIFY=snippet` build, confirming 0 AdSense tags/requests on `/cad/floor-plan-drawer`, `/cad/line-weight-manager`, `/this-route-does-not-exist-404`, and `/calculator/0-60-mph-acceleration-estimator`, and 1 tag on `/cad/scale-bar-tool`).

### 4. OPEN Items (for Owner Decision)
- **Cookie/consent banner:** No cookie/consent banner component exists in the app. Currently `NEXT_PUBLIC_ADSENSE_VERIFY` is unset in production (so no ad scripts or tracking cookies are served), but before enabling AdSense in EU/UK/EEA regions, decide whether to add a CMP / consent banner.
- **Deploy & re-verify on `https://racira.com`:** Local build and tests pass; production verification awaits deployment (`"deployed"`).
