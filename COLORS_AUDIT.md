# Colors Category Audit Report (`COLORS_AUDIT.md`)

**Date:** 2026-12-29  
**Branch:** `colors-fix` (Phase 1: Audit Only — no code modified)  
**Production Build:** `npm run build` passed (`exit code 0`, `audit-seo-quality: 0 gate failure(s)`)  
**Unit Tests:** `npx tsx --test src/domains/colors/lib/color.test.ts` — 4/4 passed  

---

## 1. Inventory & Allow-List Verification

- **Registry (`src/domains/colors/registry.ts`):** **258** unique color tool slugs.
- **Allow-list (`src/domains/colors/allowlist.ts`):** **120** live slugs (exact 1:1 match with `C:\Racira-recovered\keep-COLORS.txt`).
- **Hidden tools:** **138** slugs (258 − 120 = 138), documented in `HIDDEN_TOOLS.md`.
- **No-ad hold list (`src/domains/colors/hold.ts`):** **21** live slugs (`data-no-ads="true"`, AdSense suppressed).
- **Ads-eligible live tools:** **99** slugs.

---

## 2. Recovery Check (Lost Fixes & `hold.ts`)

Checked `src/domains/colors/`, `src/app/colors/`, `WRITING_PRECOMMIT_STATUS.txt`, and `C:\Racira-recovered\after-restore\` (read-only):

- **`src/domains/colors/hold.ts`:** **Present and wired** in the repo (21 slugs). Confirmed wired in `src/app/colors/[slug]/page.tsx` (`isColorHeld(tool.slug)` sets `data-no-ads="true"`) and `src/components/AdSenseVerification.tsx` (`isColorHeld`).
- **Four Colors tool fixes:** **All 4 are present in the repo** (and newer/larger than the `C:\Racira-recovered\after-restore` snapshots):
  1. **`WebcamColorPicker`** (`src/domains/colors/registry/impl/index.tsx`): `getUserMedia` stream management, `NotAllowedError`/`NotFoundError` handling, track cleanup on stop/unmount, snapshot capture. Verified with Chromium fake stream.
  2. **`IshiharaColorBlindnessTest`** (`src/domains/colors/registry/impl/index.tsx`): 6 procedurally generated `<canvas>` dot plates (`ISHIHARA_PLATES` / `drawIshiharaPlate`, no external plate images), scoring, and explicit *"not a medical diagnosis"* notice.
  3. **`RelativeLuminanceCalculator`** (`src/domains/colors/registry/impl/index.tsx`): linearized sRGB `getRelativeLuminance(c)` (`0.2126 * R_lin + 0.7152 * G_lin + 0.0722 * B_lin`) and contrast vs white/black.
  4. **`MaterialUiColorExporter`** (`src/domains/colors/registry/impl/extra2.tsx`): `getMaterialUiPalette(c)` generating MUI `createTheme()` with `main`, `light`, `dark`, and `contrastText`.

---

## 3. Hidden URLs, Sitemaps & Internal Links

- **138 Hidden URLs:** All **138** returned HTTP **404** on `next start -p 3098` (`non-404: 0`, `withAdCode: 0`). `COLORS_TEMP_REDIRECTS` is no longer active in `src/middleware.ts`.
- **Sitemaps:** 12 Colors sitemaps contain **120** URLs, **0** hidden slugs.
- **Landing page (`/colors`):** Renders **120** tool links, **0** hidden links.
- **Related tools (`related-tools.tsx`):** Curated map references hidden slugs in source, but runtime `isLiveTool(tool, "colors")` filters them out so **0** hidden tools render.
- **SEO prose (`seo/batch*.ts`):** **0** `/colors/<hidden>` links.

---

## 4. Site-Level Problems & AdSense Readiness

| Severity | Area | Finding |
| --- | --- | --- |
| **CRITICAL** | Consent / CMP | **No cookie consent banner / Google-certified CMP (TCF v2.2)** exists in `src/` for EEA/UK/Switzerland visitors. |
| **CRITICAL** | Privacy Policy | `/privacy-policy` Section 3 (`src/app/(home)/privacy-policy/page.tsx`) still states *"Racira currently runs no analytics, advertising trackers..."* — contradicts serving Google AdSense ads and must be updated before ads run. |
| **HIGH** | Hold List (Data) | **9 design-system reference tools** compute OKLCH approximations rather than official published hexes (e.g., Tailwind `slate-500` renders `#63738a` alongside prose). Currently on `hold.ts` (`data-no-ads="true"`). |
| **HIGH** | Hold List (Component) | **`rgb-cube-visualizer`** renders a 2D `InteractiveColorWheel` instead of a 3D RGB cube. Currently on `hold.ts` (`data-no-ads="true"`). |
| **MEDIUM** | Hold List (Duplicates) | **11 near-duplicate tools** share identical components with another kept tool. Currently on `hold.ts` (`data-no-ads="true"`). |
| **MEDIUM** | Duplicate `<footer>` | `ColorsLayout` renders `<footer><LegalLinks /></footer>`, while `HomeClient` and `[slug]/page.tsx` also render their own `<footer>` copyright bar (two `<footer>` elements per page). |
| **LOW** | AdSense SSR | `AdSenseVerification.tsx` injects `adsbygoogle.js` client-side via `useEffect`, so it is absent from raw SSR HTML (present in hydrated DOM when `NEXT_PUBLIC_ADSENSE_VERIFY=snippet`, suppressed on `hold.ts` and 404). |
| **INFO** | `ads.txt` & `robots.txt` | `/ads.txt` returns HTTP 200 (`google.com, pub-2583149493013973, DIRECT, f08c47fec0942fa0`). `/robots.txt` returns HTTP 200. |
| **INFO** | Network Privacy | **0** user files, images, or filenames sent over the network across all 120 tools. Only external request observed is the global Tabler icons CSS CDN. |

---

## 5. Fix Plan (Ordered by Severity)

1. **[CRITICAL — Shared/Site]** Add a Google-certified Consent Management Platform (CMP / TCF v2.2) for EEA/UK/Switzerland before enabling AdSense. *(Requires approval: shared code.)*
2. **[CRITICAL — Shared/Site]** Update `/privacy-policy` Section 3 to disclose Google AdSense cookies, personalized advertising, and opt-out links. *(Requires approval: shared code.)*
3. **[HIGH — Colors]** Decide whether to replace the 9 OKLCH-approximated design-system reference palettes with official published hex tables and build a real 3D RGB cube for `rgb-cube-visualizer`, or keep all 10 on `hold.ts`.
4. **[MEDIUM — Colors]** Clean up duplicate `<footer>` structure between `src/app/colors/layout.tsx`, `HomeClient`, and `src/app/colors/[slug]/page.tsx`.
5. **[LOW — Colors Content (Phase 3)]** Audit and enrich all 120 live tools' SEO content in batches of 10 to ensure every page has tool-specific how-to steps, formula/method, a worked example, limitations, and FAQs matching the actual code.

---

## 6. Per-Tool Audit Table (120 Live Tools)

Summary: **99 PASS**, **21 HOLD**, **0 FIX** (broken).

| # | Slug | Name | Category | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | `accessible-palette-generator` | Accessible Palette Generator | palettes | **PASS** | HTTP 200, H1="Accessible Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 2 | `analogous-palette-generator` | Analogous Palette Generator | palettes | **PASS** | HTTP 200, H1="Analogous Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=3 |
| 3 | `ant-design-color-reference` | Ant Design Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Ant Design hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 4 | `birth-month-color-generator` | Birth Month Color Generator | fun | **PASS** | HTTP 200, H1="Birth Month Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 5 | `bootstrap-color-reference` | Bootstrap Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Bootstrap hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 6 | `box-shadow-color-tool` | Box Shadow Color Tool | effects | **PASS** | HTTP 200, H1="Box Shadow Color Tool", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 7 | `brand-color-extractor` | Brand Color Extractor | analysis | **PASS** | HTTP 200, H1="Brand Color Extractor", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 8 | `brand-color-library` | Brand Color Library | fun | **PASS** | HTTP 200, H1="Brand Color Library", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 9 | `brand-palette-generator` | Brand Palette Generator | palettes | **PASS** | HTTP 200, H1="Brand Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=5 |
| 10 | `chakra-ui-color-reference` | Chakra UI Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Chakra UI hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 11 | `cmyk-channel-mixer` | CMYK Channel Mixer | manipulation | **PASS** | HTTP 200, H1="CMYK Channel Mixer", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 12 | `color-blindness-simulator` | Color Blindness Simulator | accessibility | **PASS** | HTTP 200, H1="Color Blindness Simulator", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=9 |
| 13 | `color-blindness-test-ishihara` | Color Blindness Test (Ishihara-style) | theory | **PASS** | PASS — 6 procedural canvas plates, non-diagnosis notice, scoring; 200, 0 err, 375px OK |
| 14 | `color-format-converter` | Color Format Converter | data | **PASS** | PASS — #FF0000->hsl(0, 100%, 50%), cmyk(0%, 100%, 100%, 0%), oklch(0.628 0.2577 29.2), invalid->role=alert; 200, 0 err, 375px OK |
| 15 | `color-from-text-mood-tool` | Color from Text/Mood Tool | theory | **PASS** | HTTP 200, H1="Color from Text/Mood Tool", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 16 | `color-histogram` | Color Histogram | analysis | **PASS** | HTTP 200, H1="Color Histogram", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 17 | `color-inverter` | Color Inverter | manipulation | **PASS** | HTTP 200, H1="Color Inverter", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 18 | `color-matching-game` | Color Matching Game | fun | **PASS** | HTTP 200, H1="Color Matching Game", 0 console/page err, 375px OK, canonical OK, buttons=13 |
| 19 | `color-memory-game` | Color Memory Game | fun | **PASS** | HTTP 200, H1="Color Memory Game", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 20 | `color-memory-test` | Color Memory Test | analysis | **PASS** | HTTP 200, H1="Color Memory Test", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 21 | `color-mixer-2` | Color Mixer (2 colors) | manipulation | **PASS** | HTTP 200, H1="Color Mixer (2 colors)", 0 console/page err, 375px OK, canonical OK, buttons=4 |
| 22 | `color-name-lookup` | Color Name Lookup | analysis | **PASS** | HTTP 200, H1="Color Name Lookup", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 23 | `color-naming-challenge` | Color Naming Challenge | analysis | **PASS** | HTTP 200, H1="Color Naming Challenge", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 24 | `color-of-the-year-browser` | Color of the Year Browser | fun | **PASS** | HTTP 200, H1="Color of the Year Browser", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 25 | `color-overlay-generator` | Color Overlay Generator | effects | **HOLD** | HOLD — near-duplicate of overlay-color-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 26 | `color-palette-extractor` | Color Palette Extractor | palettes | **PASS** | HTTP 200, H1="Color Palette Extractor", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 27 | `color-picker` | Color Picker | pickers | **PASS** | HTTP 200, H1="Color Picker", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 28 | `color-replacer` | Color Replacer | manipulation | **PASS** | HTTP 200, H1="Color Replacer", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 29 | `color-shades-generator` | Color Shades Generator | manipulation | **PASS** | HTTP 200, H1="Color Shades Generator", 0 console/page err, 375px OK, canonical OK, buttons=10 |
| 30 | `color-theory-reference-tool` | Color Theory Reference Tool | analysis | **PASS** | HTTP 200, H1="Color Theory Reference Tool", 0 console/page err, 375px OK, canonical OK, buttons=13 |
| 31 | `color-tints-generator` | Color Tints Generator | manipulation | **PASS** | HTTP 200, H1="Color Tints Generator", 0 console/page err, 375px OK, canonical OK, buttons=10 |
| 32 | `color-tones-generator` | Color Tones Generator | manipulation | **PASS** | HTTP 200, H1="Color Tones Generator", 0 console/page err, 375px OK, canonical OK, buttons=10 |
| 33 | `color-trend-analyzer` | Color Trend Analyzer | theory | **HOLD** | HOLD — near-duplicate of color-of-the-year-browser (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 34 | `color-wheel-interactive` | Color Wheel Interactive | analysis | **PASS** | HTTP 200, H1="Color Wheel Interactive", 0 console/page err, 375px OK, canonical OK, buttons=24 |
| 35 | `color-wheel-theory-guide` | Color Wheel Theory Guide | theory | **HOLD** | HOLD — near-duplicate of color-theory-reference-tool (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 36 | `complementary-palette-generator` | Complementary Palette Generator | palettes | **PASS** | HTTP 200, H1="Complementary Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 37 | `conic-gradient-generator` | Conic Gradient Generator | gradients | **PASS** | HTTP 200, H1="Conic Gradient Generator", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 38 | `contrast-checker` | Contrast Checker | accessibility | **PASS** | PASS — #000000/#FFFFFF->21:1, #777777/#FFFFFF->4.48:1; 200, 0 err, 375px OK |
| 39 | `cool-color-generator` | Cool Color Generator | fun | **PASS** | HTTP 200, H1="Cool Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 40 | `corporate-palette-generator` | Corporate Palette Generator | palettes | **PASS** | HTTP 200, H1="Corporate Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 41 | `css-backdrop-filter-generator` | CSS Backdrop Filter Generator | effects | **PASS** | HTTP 200, H1="CSS Backdrop Filter Generator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 42 | `css-color-variables-generator` | CSS Color Variables Generator | css | **PASS** | HTTP 200, H1="CSS Color Variables Generator", 0 console/page err, 375px OK, canonical OK, buttons=5 |
| 43 | `css-filter-generator` | CSS Filter Generator | effects | **PASS** | HTTP 200, H1="CSS Filter Generator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 44 | `css-gradient-animation-generator` | CSS Gradient Animation Generator | gradients | **PASS** | HTTP 200, H1="CSS Gradient Animation Generator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 45 | `css-named-colors-reference` | CSS Named Colors Reference | analysis | **PASS** | HTTP 200, H1="CSS Named Colors Reference", 0 console/page err, 375px OK, canonical OK, buttons=141 |
| 46 | `cultural-color-palettes` | Cultural Color Palettes | fun | **PASS** | HTTP 200, H1="Cultural Color Palettes", 0 console/page err, 375px OK, canonical OK, buttons=25 |
| 47 | `daily-color-generator` | Daily Color Generator | fun | **HOLD** | HOLD — near-duplicate of random-color-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 48 | `daily-color-palette-generator` | Daily Color Palette Generator | palettes | **HOLD** | HOLD — near-duplicate of random-palette-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 49 | `dark-mode-palette-generator` | Dark Mode Palette Generator | palettes | **PASS** | HTTP 200, H1="Dark Mode Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 50 | `dominant-color-finder` | Dominant Color Finder | analysis | **PASS** | HTTP 200, H1="Dominant Color Finder", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 51 | `duotone-generator` | Duotone Generator | effects | **PASS** | HTTP 200, H1="Duotone Generator", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 52 | `earth-tone-color-generator` | Earth Tone Color Generator | fun | **HOLD** | HOLD — near-duplicate of earth-tone-palette-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 53 | `earth-tone-palette-generator` | Earth Tone Palette Generator | palettes | **PASS** | HTTP 200, H1="Earth Tone Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 54 | `emotion-color-finder` | Emotion Color Finder | fun | **PASS** | HTTP 200, H1="Emotion Color Finder", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 55 | `eye-color-reference` | Eye Color Reference | fun | **PASS** | HTTP 200, H1="Eye Color Reference", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 56 | `eyedropper-tool` | Eyedropper Tool | pickers | **PASS** | HTTP 200, H1="Eyedropper Tool", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 57 | `flag-color-extractor` | Flag Color Extractor | fun | **PASS** | HTTP 200, H1="Flag Color Extractor", 0 console/page err, 375px OK, canonical OK, buttons=8 |
| 58 | `fluent-ui-color-reference` | Fluent UI Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Fluent UI hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 59 | `forest-nature-palette-generator` | Forest & Nature Palette Generator | palettes | **PASS** | HTTP 200, H1="Forest & Nature Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 60 | `glassmorphism-generator` | Glassmorphism Generator | effects | **PASS** | HTTP 200, H1="Glassmorphism Generator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 61 | `gradient-angle-calculator` | Gradient Angle Calculator | gradients | **PASS** | HTTP 200, H1="Gradient Angle Calculator", 0 console/page err, 375px OK, canonical OK, buttons=4 |
| 62 | `gradient-collection-browser` | Gradient Collection Browser | gradients | **PASS** | HTTP 200, H1="Gradient Collection Browser", 0 console/page err, 375px OK, canonical OK, buttons=12 |
| 63 | `gradient-from-image` | Gradient from Image | gradients | **PASS** | HTTP 200, H1="Gradient from Image", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=2 |
| 64 | `gradient-previewer` | Gradient Previewer | gradients | **PASS** | HTTP 200, H1="Gradient Previewer", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 65 | `gradient-reverser` | Gradient Reverser | gradients | **PASS** | HTTP 200, H1="Gradient Reverser", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 66 | `hair-color-reference` | Hair Color Reference | fun | **PASS** | HTTP 200, H1="Hair Color Reference", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 67 | `hsl-channel-adjuster` | HSL Channel Adjuster | manipulation | **PASS** | HTTP 200, H1="HSL Channel Adjuster", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 68 | `hue-circle-interactive` | Hue Circle Interactive | fun | **HOLD** | HOLD — near-duplicate of color-wheel-interactive (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 69 | `ibm-carbon-color-reference` | IBM Carbon Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Carbon hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 70 | `image-color-picker` | Image Color Picker | pickers | **PASS** | HTTP 200, H1="Image Color Picker", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=2 |
| 71 | `image-recolor-tool` | Image Recolor Tool | manipulation | **PASS** | HTTP 200, H1="Image Recolor Tool", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 72 | `image-theme-generator` | Image Theme Generator | gradients | **PASS** | HTTP 200, H1="Image Theme Generator", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=1 |
| 73 | `light-mode-palette-generator` | Light Mode Palette Generator | palettes | **PASS** | HTTP 200, H1="Light Mode Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 74 | `linear-gradient-generator` | Linear Gradient Generator | gradients | **PASS** | HTTP 200, H1="Linear Gradient Generator", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 75 | `lucky-color-generator` | Lucky Color Generator | fun | **PASS** | HTTP 200, H1="Lucky Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 76 | `lucky-number-color` | Lucky Number Color | fun | **PASS** | HTTP 200, H1="Lucky Number Color", 0 console/page err, 375px OK, canonical OK, buttons=5 |
| 77 | `material-design-color-reference` | Material Design Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Material hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 78 | `material-ui-color-exporter` | Material UI Color Exporter | css | **PASS** | PASS — #FF0000->createTheme() with main: "#FF0000", light/dark/contrastText; 200, 0 err, 375px OK |
| 79 | `mesh-gradient-generator` | Mesh Gradient Generator | gradients | **PASS** | HTTP 200, H1="Mesh Gradient Generator", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 80 | `minimum-contrast-auto-fixer` | Minimum Contrast Auto-Fixer | accessibility | **PASS** | HTTP 200, H1="Minimum Contrast Auto-Fixer", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 81 | `monochromatic-palette-generator` | Monochromatic Palette Generator | palettes | **PASS** | HTTP 200, H1="Monochromatic Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=5 |
| 82 | `muted-color-generator` | Muted Color Generator | fun | **PASS** | HTTP 200, H1="Muted Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 83 | `neon-color-generator` | Neon Color Generator | fun | **HOLD** | HOLD — near-duplicate of neon-palette-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 84 | `neon-palette-generator` | Neon Palette Generator | palettes | **PASS** | HTTP 200, H1="Neon Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 85 | `neumorphism-generator` | Neumorphism Generator | effects | **PASS** | HTTP 200, H1="Neumorphism Generator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 86 | `ocean-beach-palette-generator` | Ocean & Beach Palette Generator | palettes | **PASS** | HTTP 200, H1="Ocean & Beach Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 87 | `oklch-color-playground` | OKLCH Color Playground | theory | **PASS** | HTTP 200, H1="OKLCH Color Playground", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 88 | `opacity-calculator` | Opacity Calculator | manipulation | **PASS** | HTTP 200, H1="Opacity Calculator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 89 | `open-color-reference` | Open Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Open Color hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 90 | `overlay-color-generator` | Overlay Color Generator | effects | **PASS** | HTTP 200, H1="Overlay Color Generator", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=2 |
| 91 | `pastel-color-generator` | Pastel Color Generator | fun | **HOLD** | HOLD — near-duplicate of pastel-palette-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 92 | `pastel-palette-generator` | Pastel Palette Generator | palettes | **PASS** | HTTP 200, H1="Pastel Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 93 | `pixel-color-picker` | Pixel Color Picker | pickers | **PASS** | HTTP 200, H1="Pixel Color Picker", 0 console/page err, 375px OK, canonical OK, uploadedPng; buttons=2 |
| 94 | `primary-secondary-tertiary-colors` | Primary, Secondary & Tertiary Colors | theory | **PASS** | HTTP 200, H1="Primary, Secondary & Tertiary Colors", 0 console/page err, 375px OK, canonical OK, buttons=12 |
| 95 | `radial-gradient-generator` | Radial Gradient Generator | gradients | **PASS** | HTTP 200, H1="Radial Gradient Generator", 0 console/page err, 375px OK, canonical OK, buttons=2 |
| 96 | `radix-color-reference` | Radix Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Radix hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 97 | `random-color-generator` | Random Color Generator | fun | **PASS** | HTTP 200, H1="Random Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=11 |
| 98 | `random-palette-generator` | Random Palette Generator | palettes | **PASS** | HTTP 200, H1="Random Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 99 | `relative-luminance-calculator` | Relative Luminance Calculator | analysis | **PASS** | PASS — #FF0000->0.2126 (5.25:1 vs white), #FFFFFF->1.0000, #000000->0.0000, invalid->role=alert; 200, 0 err, 375px OK |
| 100 | `rgb-channel-adjuster` | RGB Channel Adjuster | manipulation | **PASS** | HTTP 200, H1="RGB Channel Adjuster", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 101 | `rgb-cube-visualizer` | RGB Cube Visualizer | fun | **HOLD** | HOLD — renders 2D InteractiveColorWheel instead of 3D RGB cube (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 102 | `screen-color-picker` | Screen Color Picker | pickers | **HOLD** | HOLD — near-duplicate of eyedropper-tool (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 103 | `seasonal-color-finder` | Seasonal Color Finder | analysis | **HOLD** | HOLD — near-duplicate of seasonal-palette-generator (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 104 | `seasonal-palette-generator` | Seasonal Palette Generator | palettes | **PASS** | HTTP 200, H1="Seasonal Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 105 | `shadcn-ui-color-exporter` | Shadcn/ui Color Exporter | css | **PASS** | HTTP 200, H1="Shadcn/ui Color Exporter", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 106 | `skin-tone-color-finder` | Skin Tone Color Finder | analysis | **PASS** | HTTP 200, H1="Skin Tone Color Finder", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 107 | `split-complementary-palette-generator` | Split-Complementary Palette Generator | palettes | **PASS** | HTTP 200, H1="Split-Complementary Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=3 |
| 108 | `sunset-palette-generator` | Sunset Palette Generator | palettes | **PASS** | HTTP 200, H1="Sunset Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 109 | `tailwind-color-reference` | Tailwind Color Reference | designsys | **HOLD** | HOLD — computes OKLCH ramps instead of official Tailwind hexes (data-no-ads=true); HTTP 200, 0 err, 375px OK |
| 110 | `tailwind-css-color-exporter` | Tailwind CSS Color Exporter | css | **PASS** | HTTP 200, H1="Tailwind CSS Color Exporter", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 111 | `tailwind-palette-generator` | Tailwind Palette Generator | palettes | **PASS** | HTTP 200, H1="Tailwind Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 112 | `tetradic-palette-generator` | Tetradic Palette Generator | palettes | **PASS** | HTTP 200, H1="Tetradic Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=4 |
| 113 | `text-gradient-generator` | Text Gradient Generator | gradients | **PASS** | HTTP 200, H1="Text Gradient Generator", 0 console/page err, 375px OK, canonical OK, buttons=1 |
| 114 | `triadic-palette-generator` | Triadic Palette Generator | palettes | **PASS** | HTTP 200, H1="Triadic Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=3 |
| 115 | `vintage-retro-palette-generator` | Vintage & Retro Palette Generator | palettes | **PASS** | HTTP 200, H1="Vintage & Retro Palette Generator", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 116 | `warm-color-generator` | Warm Color Generator | fun | **PASS** | HTTP 200, H1="Warm Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
| 117 | `webcam-color-picker` | Webcam Color Picker | pickers | **PASS** | PASS — fake stream started, snapshot button enabled, stopped cleanly; 200, 0 err, 375px OK |
| 118 | `web-safe-color-palette` | Web Safe Color Palette | designsys | **PASS** | HTTP 200, H1="Web Safe Color Palette", 0 console/page err, 375px OK, canonical OK, buttons=0 |
| 119 | `wes-anderson-style-palette` | Wes Anderson Style Palette | palettes | **PASS** | HTTP 200, H1="Wes Anderson Style Palette", 0 console/page err, 375px OK, canonical OK, buttons=7 |
| 120 | `zodiac-color-generator` | Zodiac Color Generator | fun | **PASS** | HTTP 200, H1="Zodiac Color Generator", 0 console/page err, 375px OK, canonical OK, buttons=6 |
