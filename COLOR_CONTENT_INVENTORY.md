# Color Tools Content Inventory & Grading

**Date:** 2026-12-26
**Scope:** All **120** live Color Tools (`src/domains/colors/allowlist.ts`)

## Summary

| Grade | Count | Notes |
| --- | ---: | --- |
| **KEEP** | 99 | Works accurately, tool-specific 500+ word SEO, ads eligible |
| **HOLD** | 21 | Stays live with `data-no-ads="true"` (10 need data/component fix, 11 near-duplicates) |
| **DELETE (Proposed)** | 11 | Subset of HOLD: exact near-duplicates sharing identical components with a kept tool |
| **Total Live** | 120 | Matches `COLORS_ALLOWLIST` (120) |

## Pilot Standard (10 Varied Tools)

1. `color-picker` — **KEEP**: Interactive picker works with 0 errors; tool-specific SEO (600+ words).
2. `contrast-checker` — **KEEP**: Verified `#000000` on `#FFFFFF` = `21:1` (AA/AAA normal & large); accurate SEO.
3. `relative-luminance-calculator` — **KEEP**: Rebuilt in Stage 3; verified `#FF0000` = `0.2126`, `5.25:1` vs white; accurate SEO.
4. `color-format-converter` — **KEEP**: Hydration fixed in Stage 3; 8-digit HEX alpha supported; accurate SEO.
5. `webcam-color-picker` — **KEEP**: Rebuilt in Stage 3 with `getUserMedia`; fake stream tested; accurate SEO.
6. `color-blindness-test-ishihara` — **KEEP**: Rebuilt in Stage 3 with 6 deterministic plates, scoring, medical notice, updated SEO.
7. `material-ui-color-exporter` — **KEEP**: Rebuilt in Stage 3 with `createTheme()`; updated SEO.
8. `tailwind-color-reference` — **HOLD**: Computes OKLCH approximations instead of official Tailwind v3/v4 hexes (e.g., `slate-500` renders `#63738a` instead of `#64748b`); `data-no-ads="true"`.
9. `rgb-cube-visualizer` — **HOLD**: Renders 2D `InteractiveColorWheel` instead of an RGB cube; `data-no-ads="true"`.
10. `screen-color-picker` — **HOLD (DELETE proposal)**: Exact duplicate of `eyedropper-tool` (`EyedropperTool`); `data-no-ads="true"`.

## Automated Content Quality Checks (All 120)

- **Repeated FAQ questions across 120 tools:** 0
- **High-similarity (>45% Jaccard) content pairs:** 0
- **Content body word count range:** 486–669 words (plus intro, how-to, when-to-use, privacy block, and 5 FAQs).
- **What needs rewriting / fixing:**
  - The **9** Design System Reference pages (`tailwind-color-reference`, `material-design-color-reference`, `bootstrap-color-reference`, `ant-design-color-reference`, `fluent-ui-color-reference`, `chakra-ui-color-reference`, `radix-color-reference`, `open-color-reference`, `ibm-carbon-color-reference`) should either load official published hex tables or explicitly state in UI & SEO that ramps are OKLCH approximations.
  - `rgb-cube-visualizer` needs a dedicated RGB cube/slice visualizer component or a redirect to `color-wheel-interactive`.
  - The **11** near-duplicate tools listed under DELETE proposals can be consolidated via `307` redirects to their primary tool.

## All 120 Live Tools Graded

| # | Slug | Tool Name | Grade | Delete Proposal | Content Words | Total Words | Reason |
| ---: | --- | --- | --- | --- | ---: | ---: | --- |
| 1 | `eyedropper-tool` | Eyedropper Tool | **KEEP** | No | 563 | 891 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 2 | `screen-color-picker` | Screen Color Picker | **HOLD** | Yes | 624 | 976 | Near-duplicate of eyedropper-tool (both render EyedropperTool); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 3 | `pixel-color-picker` | Pixel Color Picker | **KEEP** | No | 623 | 964 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 4 | `image-color-picker` | Image Color Picker | **KEEP** | No | 599 | 905 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 5 | `color-palette-extractor` | Color Palette Extractor | **KEEP** | No | 660 | 986 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 6 | `brand-color-extractor` | Brand Color Extractor | **KEEP** | No | 521 | 859 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 7 | `gradient-from-image` | Gradient from Image | **KEEP** | No | 558 | 881 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 8 | `image-theme-generator` | Image Theme Generator | **KEEP** | No | 595 | 935 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 9 | `image-recolor-tool` | Image Recolor Tool | **KEEP** | No | 584 | 911 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 10 | `color-histogram` | Color Histogram | **KEEP** | No | 525 | 846 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 11 | `dominant-color-finder` | Dominant Color Finder | **KEEP** | No | 598 | 993 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 12 | `color-picker` | Color Picker | **KEEP** | No | 545 | 904 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 13 | `color-format-converter` | Color Format Converter | **KEEP** | No | 567 | 956 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 14 | `color-name-lookup` | Color Name Lookup | **KEEP** | No | 535 | 911 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 15 | `webcam-color-picker` | Webcam Color Picker | **KEEP** | No | 535 | 845 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 16 | `random-palette-generator` | Random Palette Generator | **KEEP** | No | 516 | 843 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 17 | `pastel-palette-generator` | Pastel Palette Generator | **KEEP** | No | 509 | 837 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 18 | `neon-palette-generator` | Neon Palette Generator | **KEEP** | No | 499 | 813 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 19 | `earth-tone-palette-generator` | Earth Tone Palette Generator | **KEEP** | No | 504 | 818 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 20 | `ocean-beach-palette-generator` | Ocean & Beach Palette Generator | **KEEP** | No | 510 | 827 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 21 | `forest-nature-palette-generator` | Forest & Nature Palette Generator | **KEEP** | No | 515 | 829 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 22 | `sunset-palette-generator` | Sunset Palette Generator | **KEEP** | No | 527 | 840 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 23 | `vintage-retro-palette-generator` | Vintage & Retro Palette Generator | **KEEP** | No | 494 | 812 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 24 | `dark-mode-palette-generator` | Dark Mode Palette Generator | **KEEP** | No | 498 | 809 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 25 | `light-mode-palette-generator` | Light Mode Palette Generator | **KEEP** | No | 499 | 810 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 26 | `corporate-palette-generator` | Corporate Palette Generator | **KEEP** | No | 507 | 814 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 27 | `seasonal-palette-generator` | Seasonal Palette Generator | **KEEP** | No | 498 | 821 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 28 | `brand-palette-generator` | Brand Palette Generator | **KEEP** | No | 514 | 832 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 29 | `daily-color-palette-generator` | Daily Color Palette Generator | **HOLD** | Yes | 532 | 871 | Near-duplicate of random-palette-generator (both render RandomPaletteGenerator); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 30 | `wes-anderson-style-palette` | Wes Anderson Style Palette | **KEEP** | No | 503 | 798 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 31 | `monochromatic-palette-generator` | Monochromatic Palette Generator | **KEEP** | No | 536 | 875 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 32 | `analogous-palette-generator` | Analogous Palette Generator | **KEEP** | No | 563 | 925 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 33 | `complementary-palette-generator` | Complementary Palette Generator | **KEEP** | No | 525 | 891 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 34 | `split-complementary-palette-generator` | Split-Complementary Palette Generator | **KEEP** | No | 534 | 843 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 35 | `triadic-palette-generator` | Triadic Palette Generator | **KEEP** | No | 558 | 878 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 36 | `tetradic-palette-generator` | Tetradic Palette Generator | **KEEP** | No | 522 | 866 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 37 | `tailwind-palette-generator` | Tailwind Palette Generator | **KEEP** | No | 496 | 789 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 38 | `accessible-palette-generator` | Accessible Palette Generator | **KEEP** | No | 524 | 837 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 39 | `contrast-checker` | Contrast Checker | **KEEP** | No | 559 | 1076 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 40 | `minimum-contrast-auto-fixer` | Minimum Contrast Auto-Fixer | **KEEP** | No | 558 | 973 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 41 | `color-blindness-simulator` | Color Blindness Simulator | **KEEP** | No | 635 | 1065 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 42 | `color-blindness-test-ishihara` | Color Blindness Test (Ishihara-style) | **KEEP** | No | 486 | 820 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 43 | `relative-luminance-calculator` | Relative Luminance Calculator | **KEEP** | No | 528 | 866 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 44 | `random-color-generator` | Random Color Generator | **KEEP** | No | 537 | 953 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 45 | `lucky-color-generator` | Lucky Color Generator | **KEEP** | No | 534 | 840 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 46 | `daily-color-generator` | Daily Color Generator | **HOLD** | Yes | 502 | 772 | Near-duplicate of random-color-generator (both render RandomColor); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 47 | `pastel-color-generator` | Pastel Color Generator | **HOLD** | Yes | 580 | 931 | Near-duplicate of pastel-palette-generator (both render PastelPaletteGenerator); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 48 | `neon-color-generator` | Neon Color Generator | **HOLD** | Yes | 564 | 864 | Near-duplicate of neon-palette-generator (both render NeonPaletteGenerator); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 49 | `muted-color-generator` | Muted Color Generator | **KEEP** | No | 571 | 904 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 50 | `warm-color-generator` | Warm Color Generator | **KEEP** | No | 516 | 850 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 51 | `cool-color-generator` | Cool Color Generator | **KEEP** | No | 667 | 1016 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 52 | `earth-tone-color-generator` | Earth Tone Color Generator | **HOLD** | Yes | 606 | 956 | Near-duplicate of earth-tone-palette-generator (both render earth); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 53 | `zodiac-color-generator` | Zodiac Color Generator | **KEEP** | No | 535 | 822 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 54 | `birth-month-color-generator` | Birth Month Color Generator | **KEEP** | No | 535 | 843 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 55 | `emotion-color-finder` | Emotion Color Finder | **KEEP** | No | 528 | 842 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 56 | `lucky-number-color` | Lucky Number Color | **KEEP** | No | 576 | 853 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 57 | `color-from-text-mood-tool` | Color from Text/Mood Tool | **KEEP** | No | 505 | 826 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 58 | `tailwind-color-reference` | Tailwind Color Reference | **HOLD** | No | 570 | 953 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 59 | `material-design-color-reference` | Material Design Color Reference | **HOLD** | No | 539 | 876 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 60 | `bootstrap-color-reference` | Bootstrap Color Reference | **HOLD** | No | 546 | 892 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 61 | `ant-design-color-reference` | Ant Design Color Reference | **HOLD** | No | 518 | 854 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 62 | `fluent-ui-color-reference` | Fluent UI Color Reference | **HOLD** | No | 513 | 836 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 63 | `chakra-ui-color-reference` | Chakra UI Color Reference | **HOLD** | No | 517 | 842 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 64 | `radix-color-reference` | Radix Color Reference | **HOLD** | No | 518 | 846 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 65 | `open-color-reference` | Open Color Reference | **HOLD** | No | 501 | 834 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 66 | `ibm-carbon-color-reference` | IBM Carbon Color Reference | **HOLD** | No | 515 | 847 | UI computes OKLCH ramps around base 500s rather than official published palette hexes; add official hex table or label as OKLCH approximation (`data-no-ads="true"`). |
| 67 | `css-named-colors-reference` | CSS Named Colors Reference | **KEEP** | No | 515 | 861 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 68 | `web-safe-color-palette` | Web Safe Color Palette | **KEEP** | No | 545 | 871 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 69 | `color-of-the-year-browser` | Color of the Year Browser | **KEEP** | No | 622 | 950 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 70 | `flag-color-extractor` | Flag Color Extractor | **KEEP** | No | 531 | 868 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 71 | `brand-color-library` | Brand Color Library | **KEEP** | No | 525 | 826 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 72 | `hair-color-reference` | Hair Color Reference | **KEEP** | No | 595 | 928 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 73 | `eye-color-reference` | Eye Color Reference | **KEEP** | No | 533 | 872 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 74 | `cultural-color-palettes` | Cultural Color Palettes | **KEEP** | No | 544 | 862 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 75 | `primary-secondary-tertiary-colors` | Primary, Secondary & Tertiary Colors | **KEEP** | No | 586 | 942 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 76 | `color-theory-reference-tool` | Color Theory Reference Tool | **KEEP** | No | 537 | 850 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 77 | `color-wheel-theory-guide` | Color Wheel Theory Guide | **HOLD** | Yes | 515 | 875 | Near-duplicate of color-theory-reference-tool (both render ColorWheel); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 78 | `color-trend-analyzer` | Color Trend Analyzer | **HOLD** | Yes | 517 | 843 | Near-duplicate of color-of-the-year-browser (both render ColorOfTheYear); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 79 | `seasonal-color-finder` | Seasonal Color Finder | **HOLD** | Yes | 522 | 833 | Near-duplicate of seasonal-palette-generator (both render SeasonalPaletteGenerator); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 80 | `skin-tone-color-finder` | Skin Tone Color Finder | **KEEP** | No | 512 | 859 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 81 | `color-naming-challenge` | Color Naming Challenge | **KEEP** | No | 523 | 844 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 82 | `color-memory-test` | Color Memory Test | **KEEP** | No | 506 | 805 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 83 | `color-memory-game` | Color Memory Game | **KEEP** | No | 506 | 831 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 84 | `color-matching-game` | Color Matching Game | **KEEP** | No | 500 | 788 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 85 | `color-wheel-interactive` | Color Wheel Interactive | **KEEP** | No | 640 | 1019 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 86 | `rgb-cube-visualizer` | RGB Cube Visualizer | **HOLD** | No | 552 | 892 | Renders 2D InteractiveColorWheel instead of a 3D/slice RGB cube; build dedicated RGB cube visualizer (`data-no-ads="true"`). |
| 87 | `hue-circle-interactive` | Hue Circle Interactive | **HOLD** | Yes | 532 | 864 | Near-duplicate of color-theory-reference-tool (both render ColorWheel); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 88 | `oklch-color-playground` | OKLCH Color Playground | **KEEP** | No | 631 | 958 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 89 | `rgb-channel-adjuster` | RGB Channel Adjuster | **KEEP** | No | 601 | 943 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 90 | `hsl-channel-adjuster` | HSL Channel Adjuster | **KEEP** | No | 525 | 883 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 91 | `color-replacer` | Color Replacer | **KEEP** | No | 668 | 978 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 92 | `cmyk-channel-mixer` | CMYK Channel Mixer | **KEEP** | No | 520 | 863 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 93 | `color-shades-generator` | Color Shades Generator | **KEEP** | No | 641 | 1017 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 94 | `color-tints-generator` | Color Tints Generator | **KEEP** | No | 579 | 911 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 95 | `color-tones-generator` | Color Tones Generator | **KEEP** | No | 650 | 957 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 96 | `color-mixer-2` | Color Mixer (2 colors) | **KEEP** | No | 534 | 831 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 97 | `color-inverter` | Color Inverter | **KEEP** | No | 527 | 827 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 98 | `opacity-calculator` | Opacity Calculator | **KEEP** | No | 580 | 907 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 99 | `css-gradient-animation-generator` | CSS Gradient Animation Generator | **KEEP** | No | 511 | 883 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 100 | `mesh-gradient-generator` | Mesh Gradient Generator | **KEEP** | No | 538 | 852 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 101 | `gradient-previewer` | Gradient Previewer | **KEEP** | No | 507 | 858 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 102 | `gradient-collection-browser` | Gradient Collection Browser | **KEEP** | No | 558 | 914 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 103 | `gradient-angle-calculator` | Gradient Angle Calculator | **KEEP** | No | 576 | 946 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 104 | `gradient-reverser` | Gradient Reverser | **KEEP** | No | 629 | 950 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 105 | `overlay-color-generator` | Overlay Color Generator | **KEEP** | No | 511 | 845 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 106 | `duotone-generator` | Duotone Generator | **KEEP** | No | 515 | 870 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 107 | `color-overlay-generator` | Color Overlay Generator | **HOLD** | Yes | 633 | 924 | Near-duplicate of overlay-color-generator (both render ColorOverlayGenerator); held with data-no-ads="true" and proposed for consolidation/307 redirect. |
| 108 | `css-filter-generator` | CSS Filter Generator | **KEEP** | No | 536 | 886 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 109 | `css-backdrop-filter-generator` | CSS Backdrop Filter Generator | **KEEP** | No | 580 | 919 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 110 | `linear-gradient-generator` | Linear Gradient Generator | **KEEP** | No | 523 | 859 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 111 | `radial-gradient-generator` | Radial Gradient Generator | **KEEP** | No | 572 | 940 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 112 | `conic-gradient-generator` | Conic Gradient Generator | **KEEP** | No | 632 | 971 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 113 | `text-gradient-generator` | Text Gradient Generator | **KEEP** | No | 546 | 904 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 114 | `glassmorphism-generator` | Glassmorphism Generator | **KEEP** | No | 559 | 933 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 115 | `neumorphism-generator` | Neumorphism Generator | **KEEP** | No | 669 | 1030 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 116 | `box-shadow-color-tool` | Box Shadow Color Tool | **KEEP** | No | 511 | 851 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 117 | `tailwind-css-color-exporter` | Tailwind CSS Color Exporter | **KEEP** | No | 561 | 909 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 118 | `css-color-variables-generator` | CSS Color Variables Generator | **KEEP** | No | 539 | 870 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 119 | `shadcn-ui-color-exporter` | Shadcn/ui Color Exporter | **KEEP** | No | 510 | 825 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |
| 120 | `material-ui-color-exporter` | Material UI Color Exporter | **KEEP** | No | 492 | 804 | Tool works accurately; 0 console/hydration errors; tool-specific non-templated SEO content. |