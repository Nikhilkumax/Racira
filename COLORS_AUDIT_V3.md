# Colors Category Re-Audit Report V3 (`COLORS_AUDIT_V3.md`)

**Date:** 2026-12-29  
**Branch:** `colors-fix` (AUDIT ONLY — zero code/config/package changes)  
**Single Source of Truth:** `audit-tmp/colors-v2/v3_data.json` (summary counts, verdict lists, and the 120-row table below are all generated from this single file).  

---

## 1. Manual Browser Retest of 14 Tools (with Screenshots)

Screenshots saved in `audit-tmp/colors-v2/screenshots/<slug>.png`.

| # | Slug | Expected vs Actual | Classification |
| --- | --- | --- | --- |
| 1 | `color-picker` | Expected: ColorField + preview + Recent swatches. Actual: `#00FF00` updated preview and added to Recent (3 swatches, 0 Copy buttons, 0 errors). | **Test script bug** (v2 looked for RGB text & Copy button that `ColorPicker` intentionally omits). |
| 2 | `rgb-channel-adjuster` | Expected: 3 RGB sliders adjust hex. Actual: 3 Radix `[role="slider"]` controls; 10x `ArrowRight` shifted `#3B82F6` → `#4582F6`. | **Test script bug** (v2 queried `input[type='range']` instead of Radix `[role='slider']`). |
| 3 | `hsl-channel-adjuster` | Expected: 3 HSL sliders adjust hex. Actual: 3 Radix `[role="slider"]` controls; 10x `ArrowRight` shifted `#3C83F6` → `#3C64F6`. | **Test script bug** (v2 queried `input[type='range']` instead of Radix `[role='slider']`). |
| 4 | `opacity-calculator` | Expected: 50% `#FFFFFF` over `#FF0000` = `#FF8080`, CSS `#FFFFFF80`. Actual: `Effective solid color #FF8080`, `Copy CSS: background: #FFFFFF80;`. | **Test script bug** (v2 looked for `rgba(` instead of 8-digit hex `#FFFFFF80`). |
| 5 | `color-naming-challenge` | Expected: 4 name choices + Skip + Score/Streak. Actual: renders `Copy` + 4 choices + `Skip`; auto-advances without explicit Reset button. | **Test script bug** (v2 clicked `button.first()` = `Copy` instead of choices); **intended behaviour** (no explicit reset). |
| 6 | `color-matching-game` | Expected: clicking 2 tiles flips & increments Flips. Actual: 12 tiles + Reshuffle; clicking 2 tiles updated `Flips 0` → `Flips 1`. | **Test script bug** (v2 clicked 1st tile only without checking pair/flip counter). |
| 7 | `overlay-color-generator` | Expected: image upload + color/opacity/blend overlay. Actual: uploading `split-red-blue.png` rendered image with `Opacity: 40%`, `Blend mode multiply`, `Replace image`. | **Test script bug** (v2 didn't upload an image first). |
| 8 | `web-safe-color-palette` | Expected: 216 web-safe color swatches. Actual: rendered **216** swatches with 0 errors. | **Intended behaviour** (v2 tried typing into a non-existent search box). |
| 9 | `oklch-color-playground` | Expected: L/C/H sliders update resulting color. Actual: 3 sliders; `ArrowRight` changed `L: 60%` → `61%` (`#2E79F5` → `#317CF8`). Omits `oklch(...)` CSS string. | **Intended behaviour** (works as coded; minor UX gap omitting `oklch()` string). |
| 10 | `color-replacer` | Expected: replace `#FF0000` → `#00FF00` on canvas + check download. Actual: canvas pixel updated to `[0,255,0,255]`; only `Replace image` button exists (no Download). | **Intended behaviour** (no Download button in `ColorReplacer`). |
| 11 | `duotone-generator` | Expected: render duotone canvas + check download. Actual: canvas rendered; only `Replace image` button exists (no Download). | **Intended behaviour** (no Download button in `DuotoneGenerator`). |
| 12 | `seasonal-palette-generator` | Expected: season selector updates 5-color palette. Actual: Radix `[role="combobox"]` switched Spring → Summer, palette changed `[#9B6500...]` → `[#008892...]`. | **Test script bug** (v2 looked for Generate button instead of `[role="combobox"]`). |
| 13 | `brand-palette-generator` | Expected: brand name hashes to 5-color palette. Actual: `acme` → `[#B63887...]`, `racira` → `[#6E7C00...]`. | **Test script bug** (v2 typed a hex string expecting it to stay `#FF0000`). |
| 14 | `color-histogram` | Expected: RGB channel histogram after upload. Actual: `R CHANNEL / G CHANNEL / B CHANNEL` bars rendered (3 channels) for `split-red-blue.png`. | **Test script bug** (v2 looked for `#FF0000` text instead of RGB channel bars). |

---

## 2. Palette Tools: Color Space & Page Disclosure

Why does `#FF0000` give a complement of `#00A9DB` instead of `#00FFFF`?  
`makeHarmony()` calls `shiftHue(c, 180)` in `src/domains/colors/lib/color.ts`, which converts `#FF0000` to **OKLCH** (`oklch(0.628 0.2577 29.2)`), adds `180°` (`209.2°`), and converts back to sRGB via `culori` (`#00A9DB` after gamut mapping), whereas HSL/RGB rotation gives `#00FFFF`.

| Slug | Color Space in Code | Page States Color Space? |
| --- | --- | --- |
| `monochromatic-palette-generator` | OKLCH (shiftHue/lighten/darken in OKLCH; #FF0000 +180° -> #00A9DB) | **YES** (oklch=true, hsl=false, rgb=false) |
| `analogous-palette-generator` | OKLCH (shiftHue/lighten/darken in OKLCH; #FF0000 +180° -> #00A9DB) | **YES** (oklch=true, hsl=false, rgb=false) |
| `complementary-palette-generator` | OKLCH (shiftHue/lighten/darken in OKLCH; #FF0000 +180° -> #00A9DB) | **YES** (oklch=true, hsl=true, rgb=true) |
| `split-complementary-palette-generator` | OKLCH (shiftHue/lighten/darken in OKLCH; #FF0000 +180° -> #00A9DB) | **YES** (oklch=true, hsl=false, rgb=false) |
| `triadic-palette-generator` | OKLCH (shiftHue/lighten/darken in OKLCH; #FF0000 +180° -> #00A9DB) | **YES** (oklch=true, hsl=false, rgb=true) |
| `tetradic-palette-generator` | OKLCH (shiftHue/lighten/darken in OKLCH; #FF0000 +180° -> #00A9DB) | **YES** (oklch=true, hsl=false, rgb=false) |
| `random-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `pastel-palette-generator` | HSL (hslToHex / random hue in HSL) | **YES** (oklch=true, hsl=true, rgb=false) |
| `neon-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=true, hsl=false, rgb=false) |
| `earth-tone-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `ocean-beach-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `forest-nature-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `sunset-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `vintage-retro-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `dark-mode-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `light-mode-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `corporate-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `seasonal-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `tailwind-palette-generator` | OKLCH | **NO** (oklch=false, hsl=false, rgb=false) |
| `brand-palette-generator` | OKLCH | **NO** (oklch=false, hsl=false, rgb=false) |
| `accessible-palette-generator` | OKLCH | **NO** (oklch=false, hsl=false, rgb=false) |
| `color-palette-extractor` | sRGB pixel quantization | **NO** (oklch=false, hsl=false, rgb=false) |
| `daily-color-palette-generator` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |
| `wes-anderson-style-palette` | HSL (hslToHex / random hue in HSL) | **NO** (oklch=false, hsl=false, rgb=false) |

---

## 3. Verdict Totals (Generated from `v3_data.json`, Add to 120)

### Function Verdicts
- **PASS:** **74**
- **FIX:** **11**
- **REMOVE:** **11**
- **NOT VERIFIED:** **24**
- **Total:** **120**

**Function Lists:**
- **PASS (74):** `color-picker`, `eyedropper-tool`, `pixel-color-picker`, `image-color-picker`, `webcam-color-picker`, `monochromatic-palette-generator`, `analogous-palette-generator`, `complementary-palette-generator`, `split-complementary-palette-generator`, `triadic-palette-generator`, `tetradic-palette-generator`, `random-palette-generator`, `pastel-palette-generator`, `neon-palette-generator`, `earth-tone-palette-generator`, `ocean-beach-palette-generator`, `forest-nature-palette-generator`, `sunset-palette-generator`, `vintage-retro-palette-generator`, `dark-mode-palette-generator`, `light-mode-palette-generator`, `corporate-palette-generator`, `seasonal-palette-generator`, `wes-anderson-style-palette`, `tailwind-palette-generator`, `brand-palette-generator`, `accessible-palette-generator`, `color-palette-extractor`, `contrast-checker`, `minimum-contrast-auto-fixer`, `color-blindness-simulator`, `color-name-lookup`, `relative-luminance-calculator`, `brand-color-extractor`, `color-shades-generator`, `color-tints-generator`, `color-tones-generator`, `color-mixer-2`, `rgb-channel-adjuster`, `hsl-channel-adjuster`, `opacity-calculator`, `color-inverter`, `color-replacer`, `linear-gradient-generator`, `radial-gradient-generator`, `conic-gradient-generator`, `css-gradient-animation-generator`, `gradient-from-image`, `image-theme-generator`, `glassmorphism-generator`, `neumorphism-generator`, `box-shadow-color-tool`, `overlay-color-generator`, `duotone-generator`, `css-color-variables-generator`, `tailwind-css-color-exporter`, `material-ui-color-exporter`, `shadcn-ui-color-exporter`, `random-color-generator`, `color-matching-game`, `muted-color-generator`, `warm-color-generator`, `cool-color-generator`, `color-blindness-test-ishihara`, `css-named-colors-reference`, `web-safe-color-palette`, `image-recolor-tool`, `color-histogram`, `dominant-color-finder`, `text-gradient-generator`, `gradient-reverser`, `css-filter-generator`, `css-backdrop-filter-generator`, `oklch-color-playground`
- **FIX (11):** `tailwind-color-reference`, `material-design-color-reference`, `bootstrap-color-reference`, `ant-design-color-reference`, `fluent-ui-color-reference`, `chakra-ui-color-reference`, `radix-color-reference`, `open-color-reference`, `ibm-carbon-color-reference`, `color-format-converter`, `rgb-cube-visualizer`
- **REMOVE (11):** `screen-color-picker`, `daily-color-palette-generator`, `seasonal-color-finder`, `color-overlay-generator`, `daily-color-generator`, `hue-circle-interactive`, `pastel-color-generator`, `neon-color-generator`, `earth-tone-color-generator`, `color-wheel-theory-guide`, `color-trend-analyzer`
- **NOT VERIFIED (24):** `skin-tone-color-finder`, `color-wheel-interactive`, `color-theory-reference-tool`, `color-naming-challenge`, `color-memory-test`, `mesh-gradient-generator`, `gradient-previewer`, `gradient-collection-browser`, `gradient-angle-calculator`, `lucky-color-generator`, `color-of-the-year-browser`, `flag-color-extractor`, `brand-color-library`, `hair-color-reference`, `eye-color-reference`, `cultural-color-palettes`, `color-memory-game`, `color-from-text-mood-tool`, `cmyk-channel-mixer`, `primary-secondary-tertiary-colors`, `zodiac-color-generator`, `birth-month-color-generator`, `emotion-color-finder`, `lucky-number-color`

### Content Verdicts
- **PASS:** **18**
- **FIX:** **91**
- **REMOVE:** **11**
- **NOT VERIFIED:** **0**
- **Total:** **120**

---

## 4. Per-Tool Table: Separate FUNCTION & CONTENT Verdicts (120 Tools)

| # | Slug | FUNCTION Verdict | Function Evidence | CONTENT Verdict | Content Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | `color-picker` | **PASS** | Retested with screenshot: test script bug (v2 script looked for RGB text & Copy button, but ColorPicker intentionally only renders ColorField, preview box, and Recent swatches) | **FIX** | Missing concrete worked example in batch-08a-pickers.json. |
| 2 | `eyedropper-tool` | **PASS** | Verified in browser: {"mockPickedHex":true,"clipboard":"#12ab34","unsupportedNotice":true} | **PASS** | 500+ words (891w), 4 steps, 5 FAQs, worked example & limitations present. |
| 3 | `screen-color-picker` | **REMOVE** | Duplicate component (EyedropperTool) shared with eyedropper-tool. | **REMOVE** | Duplicate of eyedropper-tool. |
| 4 | `pixel-color-picker` | **PASS** | Verified in browser: {"hasFileInp":true,"hasCanvas":true,"leftPickedRed":true,"rightPickedBlue":true} | **PASS** | 500+ words (964w), 3 steps, 5 FAQs, worked example & limitations present. |
| 5 | `image-color-picker` | **PASS** | Verified in browser: {"hasFileInp":true,"hasCanvas":true,"leftPickedRed":true,"rightPickedBlue":true} | **FIX** | Missing concrete worked example in batch-08a-pickers.json. |
| 6 | `webcam-color-picker` | **PASS** | Verified in browser: {"fakeCamSnapEnabled":true,"denyHandled":true,"unsupportedHandled":true} | **FIX** | Missing concrete worked example in batch-08a-pickers.json. |
| 7 | `monochromatic-palette-generator` | **PASS** | Verified in browser: {"rule":"mono","hexes":["#8E0000","#C60000","#FF0000","#FF5B48","#FF937B"],"hueDiffsFromRedDeg":[0,0,0,1,4],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-01-single-rule-finders.json. |
| 8 | `analogous-palette-generator` | **PASS** | Verified in browser: {"rule":"anal","hexes":["#F50084","#FF0000","#F04600"],"hueDiffsFromRedDeg":[30,0,7],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-01-single-rule-finders.json. |
| 9 | `complementary-palette-generator` | **PASS** | Verified in browser: {"rule":"comp","hexes":["#FF0000","#00A9DB"],"hueDiffsFromRedDeg":[0,161],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-01-single-rule-finders.json. |
| 10 | `split-complementary-palette-generator` | **PASS** | Verified in browser: {"rule":"split","hexes":["#FF0000","#00B48C","#0090FF"],"hueDiffsFromRedDeg":[0,140,137],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-01-single-rule-finders.json. |
| 11 | `triadic-palette-generator` | **PASS** | Verified in browser: {"rule":"tri","hexes":["#FF0000","#00AE00","#4E70FF"],"hueDiffsFromRedDeg":[0,113,120],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-01-single-rule-finders.json. |
| 12 | `tetradic-palette-generator` | **PASS** | Verified in browser: {"rule":"tet","hexes":["#FF0000","#7B9900","#00A9DB","#A34FFF"],"hueDiffsFromRedDeg":[0,93,161,88],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-01-single-rule-finders.json. |
| 13 | `random-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":55,"avgS":53} | **FIX** | Missing concrete worked example in batch-05-palette-generators.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 14 | `pastel-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":83,"avgS":86} | **FIX** | Missing concrete worked example in batch-06a-register-palettes.json. |
| 15 | `neon-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":53,"avgS":100} | **FIX** | Missing concrete worked example in batch-06a-register-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 16 | `earth-tone-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":39,"avgS":53} | **FIX** | Missing concrete worked example in batch-06a-register-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 17 | `ocean-beach-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":52,"avgS":86} | **FIX** | Missing concrete worked example in batch-06a-register-palettes.json. Missing explicit limitations in batch-06a-register-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 18 | `forest-nature-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":28,"avgS":72} | **FIX** | Missing concrete worked example in batch-06a-register-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 19 | `sunset-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":58,"avgS":78} | **FIX** | Missing concrete worked example in batch-06a-register-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 20 | `vintage-retro-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniquePalettesOver20Runs":20,"sampleCount":5,"avgL":41,"avgS":70} | **FIX** | Missing concrete worked example in batch-06b-mode-and-theme-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 21 | `dark-mode-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniqueOver20":20,"sampleCount":5,"avgL":17} | **FIX** | Missing concrete worked example in batch-06b-mode-and-theme-palettes.json. Missing explicit limitations in batch-06b-mode-and-theme-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 22 | `light-mode-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniqueOver20":20,"sampleCount":5,"avgL":86} | **FIX** | Missing concrete worked example in batch-06b-mode-and-theme-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 23 | `corporate-palette-generator` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniqueOver20":20,"sampleCount":5,"avgL":37} | **FIX** | Missing concrete worked example in batch-06b-mode-and-theme-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 24 | `seasonal-palette-generator` | **PASS** | Retested with screenshot: test script bug (uses Radix Select [role='combobox'] for Spring/Summer/Autumn/Winter instead of a Generate button) | **FIX** | Missing concrete worked example in batch-06b-mode-and-theme-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 25 | `daily-color-palette-generator` | **REMOVE** | Duplicate component (RandomPaletteGenerator) shared with random-palette-generator. | **REMOVE** | Duplicate of random-palette-generator. |
| 26 | `wes-anderson-style-palette` | **PASS** | Verified in browser: {"hasGenBtn":true,"uniqueOver20":20,"sampleCount":5,"avgL":52} | **FIX** | Missing concrete worked example in batch-06b-mode-and-theme-palettes.json. Does not state color space (HSL (hslToHex / random hue in HSL)) on page. |
| 27 | `tailwind-palette-generator` | **PASS** | Verified in browser: {"hexCount":11,"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-07-system-brand-and-utilities.json. Does not state color space (OKLCH) on page. |
| 28 | `brand-palette-generator` | **PASS** | Retested with screenshot: test script bug (takes a brand name string like 'acme'/'racira' and hashes it to an OKLCH seed, not a hex color) | **FIX** | Missing concrete worked example in batch-07-system-brand-and-utilities.json. Does not state color space (OKLCH) on page. |
| 29 | `accessible-palette-generator` | **PASS** | Verified in browser: {"hexCount":2,"hasContrast45":true} | **FIX** | Does not state color space (OKLCH) on page. |
| 30 | `color-palette-extractor` | **PASS** | Verified in browser: {"splitHexes":["#0000FF","#FF0000"],"foundRedOrBlue":true} | **FIX** | Missing concrete worked example in batch-08b-data.json. Does not state color space (sRGB pixel quantization) on page. |
| 31 | `contrast-checker` | **PASS** | Verified in browser: {"bw21":true,"gray448":true,"red400":true,"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-02a-contrast-thresholds.json. |
| 32 | `minimum-contrast-auto-fixer` | **PASS** | Verified in browser: {"hexCount":6,"has45Pair":true} | **PASS** | 500+ words (973w), 4 steps, 5 FAQs, worked example & limitations present. |
| 33 | `color-blindness-simulator` | **PASS** | Verified in browser: {"simulatedHexes":["#FF0000","#C6C500","#CFDA00","#F90000","#B45600","#C37600","#959595"],"count":7} | **FIX** | Missing concrete worked example in batch-02c-color-vision.json. |
| 34 | `color-name-lookup` | **PASS** | Verified in browser: {"redMatched":true,"tomatoMatched":true} | **PASS** | 500+ words (911w), 4 steps, 5 FAQs, worked example & limitations present. |
| 35 | `seasonal-color-finder` | **REMOVE** | Duplicate component (SeasonalPaletteGenerator) shared with seasonal-palette-generator. | **REMOVE** | Duplicate of seasonal-palette-generator. |
| 36 | `skin-tone-color-finder` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-09a-analysis.json. |
| 37 | `relative-luminance-calculator` | **PASS** | Verified in browser: {"redLum02126":true,"redVsWhite400":true,"redVsBlack525":true,"white1":true,"black0":true,"invalidAlert":true} | **FIX** | False claim of a side-by-side HEX/RGB/HSL/OKLCH/LAB conversion panel. Missing concrete worked example in batch-09a-analysis.json. |
| 38 | `color-wheel-interactive` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 39 | `color-theory-reference-tool` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 40 | `brand-color-extractor` | **PASS** | Verified in browser: {"splitHexes":["#0000FF","#FF0000"],"foundRedOrBlue":true} | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 41 | `color-naming-challenge` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 42 | `color-memory-test` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 43 | `color-shades-generator` | **PASS** | Verified in browser: {"mode":"shades","hexCount":10,"lums":[0.173,0.14,0.111,0.084,0.063,0.045,0.03,0.019,0.01,0.004],"sats":[100,100,100,100,100,100,100,100,100,100],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-10a-manipulation.json. |
| 44 | `color-tints-generator` | **PASS** | Verified in browser: {"mode":"tints","hexCount":10,"lums":[0.226,0.242,0.26,0.282,0.307,0.336,0.366,0.403,0.442,0.485],"sats":[100,100,100,100,100,100,100,100,100,100],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-10a-manipulation.json. |
| 45 | `color-tones-generator` | **PASS** | Verified in browser: {"mode":"tones","hexCount":10,"lums":[0.216,0.22,0.223,0.227,0.23,0.232,0.235,0.24,0.241,0.245],"sats":[92.2,83.9,74.5,65.9,56.7,47,37.6,28.3,18.9,9.5],"invalidAlert":true} | **FIX** | Missing concrete worked example in batch-10a-manipulation.json. |
| 46 | `color-mixer-2` | **PASS** | Verified in browser: {"hexes":["#800080","#BF0040","#4000BF"],"hasMidpoint":true} | **FIX** | Missing concrete worked example in batch-10a-manipulation.json. |
| 47 | `rgb-channel-adjuster` | **PASS** | Retested with screenshot: test script bug (uses Radix [role='slider'], not <input type='range'>; keyboard ArrowRight works) | **FIX** | Missing concrete worked example in batch-10b-manipulation.json. |
| 48 | `hsl-channel-adjuster` | **PASS** | Retested with screenshot: test script bug (uses Radix [role='slider'], not <input type='range'>; keyboard ArrowRight works) | **FIX** | Missing concrete worked example in batch-10b-manipulation.json. |
| 49 | `opacity-calculator` | **PASS** | Retested with screenshot: test script bug (outputs 8-digit HEX #FF000080 and blended HEX #FF8080, not rgba(...)) | **FIX** | Missing concrete worked example in batch-10b-manipulation.json. |
| 50 | `color-inverter` | **PASS** | Verified in browser: {"redToCyan":true,"inv123456":true,"roundTrip123456":true} | **FIX** | Missing concrete worked example in batch-10b-manipulation.json. Missing explicit limitations in batch-10b-manipulation.json. |
| 51 | `color-replacer` | **PASS** | Retested with screenshot: intended behaviour (no download button exists in ColorReplacer; canvas preview only) | **FIX** | Missing concrete worked example in batch-10b-manipulation.json. |
| 52 | `linear-gradient-generator` | **PASS** | Verified in browser: {"hasExpectedCss":true,"clipboardHasCss":true} | **FIX** | Missing concrete worked example in batch-11a-gradients.json. |
| 53 | `radial-gradient-generator` | **PASS** | Verified in browser: {"hasExpectedCss":true,"clipboardHasCss":true} | **FIX** | Missing concrete worked example in batch-11a-gradients.json. |
| 54 | `conic-gradient-generator` | **PASS** | Verified in browser: {"hasExpectedCss":true,"clipboardHasCss":true} | **FIX** | Missing concrete worked example in batch-11a-gradients.json. |
| 55 | `css-gradient-animation-generator` | **PASS** | Verified in browser: {"hasExpectedCss":true,"clipboardHasCss":true} | **FIX** | Missing concrete worked example in batch-11a-gradients.json. |
| 56 | `mesh-gradient-generator` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-11a-gradients.json. |
| 57 | `gradient-previewer` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-11a-gradients.json. |
| 58 | `gradient-collection-browser` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-11b-gradients.json. |
| 59 | `gradient-angle-calculator` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-11b-gradients.json. |
| 60 | `gradient-from-image` | **PASS** | Verified in browser: {"hasGrad":true} | **FIX** | Missing concrete worked example in batch-11b-gradients.json. |
| 61 | `image-theme-generator` | **PASS** | Verified in browser: {"hexCount":2,"hexes":["#FF0000","#0000FF"]} | **FIX** | Missing concrete worked example in batch-11b-gradients.json. |
| 62 | `glassmorphism-generator` | **PASS** | Verified in browser: {"hasCss":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-11c-effects.json. |
| 63 | `neumorphism-generator` | **PASS** | Verified in browser: {"hasCss":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-11c-effects.json. |
| 64 | `box-shadow-color-tool` | **PASS** | Verified in browser: {"hasCss":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-11c-effects.json. Missing explicit limitations in batch-11c-effects.json. |
| 65 | `overlay-color-generator` | **PASS** | Retested with screenshot: test script bug (requires image upload first; applies CSS overlay with opacity & mix-blend-mode) | **FIX** | Missing concrete worked example in batch-11c-effects.json. |
| 66 | `color-overlay-generator` | **REMOVE** | Duplicate component (ColorOverlayGenerator) shared with overlay-color-generator. | **REMOVE** | Duplicate of overlay-color-generator. |
| 67 | `duotone-generator` | **PASS** | Retested with screenshot: intended behaviour (no download button exists in DuotoneGenerator; canvas preview only) | **FIX** | Missing concrete worked example in batch-11c-effects.json. |
| 68 | `css-color-variables-generator` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-12a-css.json. |
| 69 | `tailwind-css-color-exporter` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-12b-css.json. |
| 70 | `material-ui-color-exporter` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **PASS** | 500+ words (763w), 4 steps, 5 FAQs, worked example & limitations present. |
| 71 | `shadcn-ui-color-exporter` | **PASS** | Verified in browser: {"hasRootOrCssVars":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-12b-css.json. |
| 72 | `tailwind-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #64748b: missing). | **PASS** | 500+ words (953w), 3 steps, 5 FAQs, worked example & limitations present. |
| 73 | `material-design-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #f44336: missing). | **PASS** | 500+ words (876w), 3 steps, 5 FAQs, worked example & limitations present. |
| 74 | `bootstrap-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #0d6efd: missing). | **PASS** | 500+ words (892w), 3 steps, 5 FAQs, worked example & limitations present. |
| 75 | `ant-design-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #1677ff: missing). | **PASS** | 500+ words (854w), 3 steps, 5 FAQs, worked example & limitations present. |
| 76 | `fluent-ui-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #0078d4: missing). | **PASS** | 500+ words (836w), 3 steps, 5 FAQs, worked example & limitations present. |
| 77 | `chakra-ui-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #3182ce: missing). | **PASS** | 500+ words (842w), 3 steps, 5 FAQs, worked example & limitations present. |
| 78 | `radix-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #0090ff: missing). | **PASS** | 500+ words (846w), 3 steps, 5 FAQs, worked example & limitations present. |
| 79 | `open-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #339af0: missing). | **PASS** | 500+ words (834w), 3 steps, 5 FAQs, worked example & limitations present. |
| 80 | `ibm-carbon-color-reference` | **FIX** | Computes OKLCH approximations instead of official hexes (tested #0f62fe: missing). | **PASS** | 500+ words (847w), 3 steps, 5 FAQs, worked example & limitations present. |
| 81 | `color-format-converter` | **FIX** | ColorField rejects non-hex inputs (hsl(240, 100%, 50%) failed round-trip). | **PASS** | 500+ words (956w), 4 steps, 5 FAQs, worked example & limitations present. |
| 82 | `random-color-generator` | **PASS** | Verified in browser: {"hasBtn":true,"uniqueOver20":20} | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 83 | `daily-color-generator` | **REMOVE** | Duplicate component (RandomColor) shared with random-color-generator. | **REMOVE** | Duplicate of random-color-generator. |
| 84 | `lucky-color-generator` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 85 | `color-of-the-year-browser` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 86 | `flag-color-extractor` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 87 | `brand-color-library` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. Missing explicit limitations in batch-13a-fun.json. |
| 88 | `hair-color-reference` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 89 | `eye-color-reference` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 90 | `cultural-color-palettes` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 91 | `rgb-cube-visualizer` | **FIX** | Renders 2D InteractiveColorWheel instead of a 3D RGB cube. | **FIX** | Missing concrete worked example in batch-13a-fun.json. |
| 92 | `hue-circle-interactive` | **REMOVE** | Duplicate component (ColorWheel) shared with color-theory-reference-tool, color-wheel-theory-guide. | **REMOVE** | Duplicate of color-theory-reference-tool, color-wheel-theory-guide. |
| 93 | `color-memory-game` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 94 | `color-matching-game` | **PASS** | Retested with screenshot: test script bug (first click alone didn't change text or needed 2nd tile; pair click changes Moves/score) | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 95 | `pastel-color-generator` | **REMOVE** | Duplicate component (PastelPaletteGenerator) shared with pastel-palette-generator. | **REMOVE** | Duplicate of pastel-palette-generator. |
| 96 | `neon-color-generator` | **REMOVE** | Duplicate component (NeonPaletteGenerator) shared with neon-palette-generator. | **REMOVE** | Duplicate of neon-palette-generator. |
| 97 | `muted-color-generator` | **PASS** | Verified in browser: {"hasBtn":true,"uniqueOver20":20,"avgL":43,"avgS":21} | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 98 | `warm-color-generator` | **PASS** | Verified in browser: {"hasBtn":true,"uniqueOver20":20,"avgL":53,"avgS":80} | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 99 | `cool-color-generator` | **PASS** | Verified in browser: {"hasBtn":true,"uniqueOver20":20,"avgL":39,"avgS":89} | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 100 | `earth-tone-color-generator` | **REMOVE** | Duplicate component (earth) shared with earth-tone-palette-generator. | **REMOVE** | Duplicate of earth-tone-palette-generator. |
| 101 | `color-wheel-theory-guide` | **REMOVE** | Duplicate component (ColorWheel) shared with color-theory-reference-tool, hue-circle-interactive. | **REMOVE** | Duplicate of color-theory-reference-tool, hue-circle-interactive. |
| 102 | `color-trend-analyzer` | **REMOVE** | Duplicate component (ColorOfTheYear) shared with color-of-the-year-browser. | **REMOVE** | Duplicate of color-of-the-year-browser. |
| 103 | `color-from-text-mood-tool` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13c-theory.json. |
| 104 | `color-blindness-test-ishihara` | **PASS** | Verified in browser: {"hasNotice":true,"scored":true,"resetOk":true} | **PASS** | 500+ words (810w), 4 steps, 5 FAQs, worked example & limitations present. |
| 105 | `css-named-colors-reference` | **PASS** | Verified in browser: {"hexCount":1,"hasTomatoHex":true} | **PASS** | 500+ words (861w), 4 steps, 5 FAQs, worked example & limitations present. |
| 106 | `web-safe-color-palette` | **PASS** | Retested with screenshot: intended behaviour (renders 216 web-safe swatches) | **FIX** | Missing concrete worked example in batch-12c-designsys.json. |
| 107 | `image-recolor-tool` | **PASS** | Verified in browser: {"hasOutput":true,"hasRed":true} | **FIX** | Missing concrete worked example in batch-10c-manipulation.json. |
| 108 | `color-histogram` | **PASS** | Retested with screenshot: test script bug (renders RGB channel histogram bars/canvas, not hex strings like #FF0000) | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 109 | `dominant-color-finder` | **PASS** | Verified in browser: {"hasOutput":true,"hasRed":true} | **FIX** | Missing concrete worked example in batch-09b-analysis.json. |
| 110 | `cmyk-channel-mixer` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-10c-manipulation.json. |
| 111 | `text-gradient-generator` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-11b-gradients.json. |
| 112 | `gradient-reverser` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-11b-gradients.json. |
| 113 | `css-filter-generator` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **PASS** | 500+ words (886w), 3 steps, 5 FAQs, worked example & limitations present. |
| 114 | `css-backdrop-filter-generator` | **PASS** | Verified in browser: {"hasToken":true,"clipOk":true} | **FIX** | Missing concrete worked example in batch-11c-effects.json. |
| 115 | `primary-secondary-tertiary-colors` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13c-theory.json. |
| 116 | `oklch-color-playground` | **PASS** | Retested with screenshot: intended behaviour (sliders adjust L/C/H and show resulting HEX Swatch, though it omits displaying the oklch(...) CSS string) | **FIX** | Missing concrete worked example in batch-13c-theory.json. |
| 117 | `zodiac-color-generator` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 118 | `birth-month-color-generator` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13b-fun.json. Missing explicit limitations in batch-13b-fun.json. |
| 119 | `emotion-color-finder` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
| 120 | `lucky-number-color` | **NOT VERIFIED** | Only initial render / basic DOM / partial control check run; full known-answer, score/restart, or edge-case testing not completed. | **FIX** | Missing concrete worked example in batch-13b-fun.json. |
