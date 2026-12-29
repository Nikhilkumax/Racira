# Racira Font Tools (`/typography`) — Demotion Audit Report

**Audit Date:** 2026-12-28  
**Scope:** Audit only (no source files modified, moved, or deleted; no commits or deployments).  
**Traffic Data:** No Google Search Console export was provided; **grades in this report do not use traffic data**.

---

## 0. Initial `git status`

Run at the start of the audit on branch `recovery`:

- **Modified (pre-existing, unrelated to this audit):** `HIDDEN_TOOLS.md`, `next.config.mjs`, `scripts/generate-live-manifest.ts`, `src/app/(home)/privacy-policy/page.tsx`, `src/app/pdf/[slug]/page.tsx`, `src/app/pdf/page.tsx`, `src/app/pdf/sitemap.ts`, `src/data/tools.ts`, `src/domains/pdf/*`, `src/generated/live-manifest.json`, `src/lib/pdf/pdf-tools.ts`, `src/lib/sitemap/sitemapSources.ts`, `src/middleware.ts`.
- **Untracked (pre-existing):** `.next-fonts-audit/`, `FONTS_AUDIT_REPORT.md` (overwritten by this report), `PDF_AUDIT_REPORT.md`, `PDF_TOOL_INVENTORY.md`, `WRITING_PRECOMMIT_STATUS.txt`, `audit-tmp/`, `src/domains/pdf/allowlist.ts`, `src/lib/pdf/remove-metadata.ts`.

---

## 1. Inventory

### 1.1 Registry Summary (`src/domains/typography/registry.ts`)

| Metric | Count | Notes |
| --- | ---: | --- |
| Subcategories | 9 | All 9 currently have ≥ 7 live tools |
| Total tools in registry | 108 | 104 `live`, 4 `soon` |
| Marked `live` but never built | 0 | All 104 `live` tools are wired in `TOOL_COMPONENTS` (`src/domains/typography/components/tools/registry.ts`) |
| Wired but marked `soon` | 0 | None of the 4 `soon` tools have components |
| Duplicate slugs in registry | 0 | All 108 slugs are unique |
| Orphaned files in `components/tools/` | 0 | All 76 `easy/*.tsx` and 27 `medium/*.tsx` + `impl/FontPreviewer.tsx` are wired |

### 1.2 Orphaned / Stale / Cross-Domain Files

1. **Stale registry — `src/data/typography/tools.ts`:** Lists the same 108 tools, but marks only `font-previewer` as `live` and 107 as `soon`. It has **0 imports** across `src/` and is completely bypassed by `/typography` (which reads `src/domains/typography/registry.ts`).
2. **Orphaned duplicate component — `src/components/typography/font-previewer.tsx`:** A 227-line duplicate of `src/domains/typography/components/impl/FontPreviewer.tsx` with **0 imports** in `src/`.
3. **Cross-domain font tool — `src/domains/calculator/components/FontSizeConverter.tsx`:** Lives under `/calculator/font-size-converter` (Calculator domain), not `/typography`.

### 1.3 Complete Tool Inventory (108 Tools)

#### Font Preview & Testing (22 tools: 22 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `font-previewer` | Font Previewer | `/typography/font-previewer` | live | `impl/FontPreviewer.tsx` (212L) |
| `web-font-tester` | Web Font Tester | `/typography/web-font-tester` | live | `easy` (117L) |
| `custom-text-font-preview` | Custom Text Font Preview | `/typography/custom-text-font-preview` | live | `easy` (82L) |
| `waterfall-font-preview` | Waterfall Font Preview | `/typography/waterfall-font-preview` | live | `easy` (89L) |
| `pangram-font-tester` | Pangram Font Tester | `/typography/pangram-font-tester` | live | `easy` (82L) |
| `font-specimen-sheet` | Font Specimen Sheet | `/typography/font-specimen-sheet` | live | `easy` (99L) |
| `multi-font-comparison` | Multi-Font Comparison | `/typography/multi-font-comparison` | live | `medium` (100L) |
| `font-size-preview` | Font Size Preview | `/typography/font-size-preview` | live | `easy` (92L) |
| `font-line-height-tester` | Font Line Height Tester | `/typography/font-line-height-tester` | live | `easy` (97L) |
| `font-letter-spacing-tester` | Font Letter Spacing Tester | `/typography/font-letter-spacing-tester` | live | `easy` (95L) |
| `variable-font-sliders` | Variable Font Sliders | `/typography/variable-font-sliders` | live | `medium` (155L) |
| `font-rendering-preview` | Font Rendering Preview | `/typography/font-rendering-preview` | live | `easy` (143L) |
| `font-pairing-suggester` | Font Pairing Suggester | `/typography/font-pairing-suggester` | live | `medium` (165L) |
| `serif-sans-pairing-tool` | Serif + Sans Pairing Tool | `/typography/serif-sans-pairing-tool` | live | `easy` (135L) |
| `display-body-pairing-tool` | Display + Body Pairing Tool | `/typography/display-body-pairing-tool` | live | `easy` (100L) |
| `heading-caption-pairing` | Heading + Caption Pairing | `/typography/heading-caption-pairing` | live | `easy` (93L) |
| `contrast-pairing-checker` | Contrast Pairing Checker | `/typography/contrast-pairing-checker` | live | `medium` (138L) |
| `font-harmony-visualizer` | Font Harmony Visualizer | `/typography/font-harmony-visualizer` | live | `medium` (128L) |
| `brand-font-stack-builder` | Brand Font Stack Builder | `/typography/brand-font-stack-builder` | live | `easy` (101L) |
| `monospace-pairing-tool` | Monospace Pairing Tool | `/typography/monospace-pairing-tool` | live | `easy` (118L) |
| `google-fonts-pairing-picker` | Google Fonts Pairing Picker | `/typography/google-fonts-pairing-picker` | live | `medium` (139L) |
| `font-style-contrast-analyzer` | Font Style Contrast Analyzer | `/typography/font-style-contrast-analyzer` | live | `medium` (123L) |

#### Type Scale & Spacing (12 tools: 12 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `type-scale-generator` | Type Scale Generator | `/typography/type-scale-generator` | live | `easy` (109L) |
| `modular-scale-calculator` | Modular Scale Calculator | `/typography/modular-scale-calculator` | live | `easy` (85L) |
| `fluid-type-scale-builder` | Fluid Type Scale Builder | `/typography/fluid-type-scale-builder` | live | `easy` (122L) |
| `baseline-grid-calculator` | Baseline Grid Calculator | `/typography/baseline-grid-calculator` | live | `easy` (103L) |
| `line-height-optimizer` | Line Height Optimizer | `/typography/line-height-optimizer` | live | `easy` (117L) |
| `letter-spacing-calculator` | Letter Spacing Calculator | `/typography/letter-spacing-calculator` | live | `easy` (102L) |
| `paragraph-width-optimizer` | Paragraph Width Optimizer | `/typography/paragraph-width-optimizer` | live | `medium` (121L) |
| `vertical-rhythm-builder` | Vertical Rhythm Builder | `/typography/vertical-rhythm-builder` | live | `easy` (117L) |
| `type-hierarchy-planner` | Type Hierarchy Planner | `/typography/type-hierarchy-planner` | live | `easy` (117L) |
| `heading-scale-visualizer` | Heading Scale Visualizer | `/typography/heading-scale-visualizer` | live | `easy` (99L) |
| `caption-and-footnote-scale` | Caption & Footnote Scale | `/typography/caption-and-footnote-scale` | live | `easy` (101L) |
| `css-typography-token-generator` | CSS Typography Token Generator | `/typography/css-typography-token-generator` | live | `easy` (101L) |

#### Font Conversion & Export (10 tools: 7 live, 3 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `font-format-converter` | Font Format Converter | `/typography/font-format-converter` | soon | None |
| `web-font-subsetter` | Web Font Subsetter | `/typography/web-font-subsetter` | soon | None |
| `font-character-extractor` | Font Character Extractor | `/typography/font-character-extractor` | live | `medium` (103L) |
| `font-base64-encoder` | Font Base64 Encoder | `/typography/font-base64-encoder` | live | `easy` (122L) |
| `font-css-generator` | Font CSS Generator | `/typography/font-css-generator` | live | `easy` (155L) |
| `font-face-declaration-builder` | Font Face Declaration Builder | `/typography/font-face-declaration-builder` | live | `easy` (135L) |
| `variable-font-axis-exporter` | Variable Font Axis Exporter | `/typography/variable-font-axis-exporter` | live | `medium` (159L) |
| `font-glyph-png-exporter` | Font Glyph PNG Exporter | `/typography/font-glyph-png-exporter` | live | `medium` (145L) |
| `font-metadata-editor` | Font Metadata Editor | `/typography/font-metadata-editor` | soon | None |
| `font-license-inspector` | Font License Inspector | `/typography/font-license-inspector` | live | `medium` (214L) |

#### Glyph & Character Tools (12 tools: 11 live, 1 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `glyph-browser` | Glyph Browser | `/typography/glyph-browser` | live | `medium` (138L) |
| `unicode-character-explorer` | Unicode Character Explorer | `/typography/unicode-character-explorer` | live | `easy` (113L) |
| `special-character-picker` | Special Character Picker | `/typography/special-character-picker` | live | `easy` (146L) |
| `dingbat-and-symbol-explorer` | Dingbat & Symbol Explorer | `/typography/dingbat-and-symbol-explorer` | live | `easy` (141L) |
| `ligature-finder` | Ligature Finder | `/typography/ligature-finder` | soon | None |
| `kerning-pair-inspector` | Kerning Pair Inspector | `/typography/kerning-pair-inspector` | live | `medium` (127L) |
| `opentype-feature-explorer` | OpenType Feature Explorer | `/typography/opentype-feature-explorer` | live | `medium` (156L) |
| `glyph-comparison-tool` | Glyph Comparison Tool | `/typography/glyph-comparison-tool` | live | `easy` (136L) |
| `missing-glyph-detector` | Missing Glyph Detector | `/typography/missing-glyph-detector` | live | `medium` (138L) |
| `character-code-converter` | Character Code Converter | `/typography/character-code-converter` | live | `easy` (118L) |
| `unicode-block-explorer` | Unicode Block Explorer | `/typography/unicode-block-explorer` | live | `easy` (112L) |
| `emoji-unicode-mapper` | Emoji Unicode Mapper | `/typography/emoji-unicode-mapper` | live | `easy` (135L) |

#### Text Rendering & Layout (10 tools: 10 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `text-column-layout-builder` | Text Column Layout Builder | `/typography/text-column-layout-builder` | live | `easy` (146L) |
| `text-justification-previewer` | Text Justification Previewer | `/typography/text-justification-previewer` | live | `easy` (133L) |
| `hyphenation-tester` | Hyphenation Tester | `/typography/hyphenation-tester` | live | `easy` (166L) |
| `widow-and-orphan-detector` | Widow & Orphan Detector | `/typography/widow-and-orphan-detector` | live | `medium` (164L) |
| `drop-cap-generator` | Drop Cap Generator | `/typography/drop-cap-generator` | live | `easy` (138L) |
| `pull-quote-designer` | Pull Quote Designer | `/typography/pull-quote-designer` | live | `easy` (157L) |
| `initial-cap-styler` | Initial Cap Styler | `/typography/initial-cap-styler` | live | `easy` (132L) |
| `running-head-previewer` | Running Head Previewer | `/typography/running-head-previewer` | live | `easy` (111L) |
| `text-box-shape-wrapper` | Text Box Shape Wrapper | `/typography/text-box-shape-wrapper` | live | `easy` (137L) |
| `optical-margin-alignment-preview` | Optical Margin Alignment Preview | `/typography/optical-margin-alignment-preview` | live | `easy` (161L) |

#### Accessibility & Readability (10 tools: 10 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `readability-score-calculator` | Readability Score Calculator | `/typography/readability-score-calculator` | live | `easy` (121L) |
| `contrast-text-checker` | Contrast Text Checker | `/typography/contrast-text-checker` | live | `easy` (129L) |
| `dyslexia-font-simulator` | Dyslexia Font Simulator | `/typography/dyslexia-font-simulator` | live | `easy` (103L) |
| `wcag-font-size-checker` | WCAG Font Size Checker | `/typography/wcag-font-size-checker` | live | `easy` (104L) |
| `font-accessibility-evaluator` | Font Accessibility Evaluator | `/typography/font-accessibility-evaluator` | live | `medium` (190L) |
| `body-text-legibility-grader` | Body Text Legibility Grader | `/typography/body-text-legibility-grader` | live | `medium` (120L) |
| `color-on-color-text-checker` | Color on Color Text Checker | `/typography/color-on-color-text-checker` | live | `easy` (157L) |
| `font-for-elderly-simulator` | Font for Elderly Simulator | `/typography/font-for-elderly-simulator` | live | `easy` (114L) |
| `low-vision-font-tester` | Low Vision Font Tester | `/typography/low-vision-font-tester` | live | `easy` (111L) |
| `mobile-font-size-checker` | Mobile Font Size Checker | `/typography/mobile-font-size-checker` | live | `easy` (145L) |

#### CSS & Web Typography (12 tools: 12 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `css-font-stack-builder` | CSS Font Stack Builder | `/typography/css-font-stack-builder` | live | `easy` (96L) |
| `font-face-generator` | @font-face Generator | `/typography/font-face-generator` | live | `easy` (113L) |
| `css-variable-font-builder` | CSS Variable Font Builder | `/typography/css-variable-font-builder` | live | `medium` (120L) |
| `google-fonts-css-generator` | Google Fonts CSS Generator | `/typography/google-fonts-css-generator` | live | `easy` (127L) |
| `system-font-stack-generator` | System Font Stack Generator | `/typography/system-font-stack-generator` | live | `easy` (100L) |
| `font-loading-strategy-builder` | Font Loading Strategy Builder | `/typography/font-loading-strategy-builder` | live | `medium` (133L) |
| `css-fluid-typography-builder` | CSS Fluid Typography Builder | `/typography/css-fluid-typography-builder` | live | `easy` (116L) |
| `css-clamp-calculator` | CSS Clamp Calculator | `/typography/css-clamp-calculator` | live | `easy` (97L) |
| `text-shadow-builder` | Text Shadow Builder | `/typography/text-shadow-builder` | live | `easy` (149L) |
| `text-gradient-maker` | Text Gradient Maker | `/typography/text-gradient-maker` | live | `easy` (149L) |
| `css-letter-spacing-tool` | CSS Letter Spacing Tool | `/typography/css-letter-spacing-tool` | live | `easy` (96L) |
| `css-line-height-tool` | CSS Line Height Tool | `/typography/css-line-height-tool` | live | `easy` (110L) |

#### Print & Editorial Typography (10 tools: 10 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `print-type-specification-sheet` | Print Type Specification Sheet | `/typography/print-type-specification-sheet` | live | `easy` (96L) |
| `editorial-style-guide-generator` | Editorial Style Guide Generator | `/typography/editorial-style-guide-generator` | live | `medium` (112L) |
| `magazine-column-setter` | Magazine Column Setter | `/typography/magazine-column-setter` | live | `easy` (138L) |
| `newspaper-typography-previewer` | Newspaper Typography Previewer | `/typography/newspaper-typography-previewer` | live | `easy` (149L) |
| `book-interior-layout-preview` | Book Interior Layout Preview | `/typography/book-interior-layout-preview` | live | `medium` (144L) |
| `footnote-and-endnote-formatter` | Footnote & Endnote Formatter | `/typography/footnote-and-endnote-formatter` | live | `easy` (143L) |
| `running-head-planner` | Running Head Planner | `/typography/running-head-planner` | live | `easy` (118L) |
| `chapter-header-designer` | Chapter Header Designer | `/typography/chapter-header-designer` | live | `easy` (142L) |
| `table-of-contents-typesetter` | Table of Contents Typesetter | `/typography/table-of-contents-typesetter` | live | `easy` (188L) |
| `index-page-layout-preview` | Index Page Layout Preview | `/typography/index-page-layout-preview` | live | `medium` (132L) |

#### Decorative & Specialty Type (10 tools: 10 live, 0 soon)
| Slug | Name | URL | Status | Impl |
| --- | --- | --- | --- | --- |
| `lettering-style-previewer` | Lettering Style Previewer | `/typography/lettering-style-previewer` | live | `easy` (140L) |
| `outlined-text-generator` | Outlined Text Generator | `/typography/outlined-text-generator` | live | `easy` (97L) |
| `shadow-text-generator` | Shadow Text Generator | `/typography/shadow-text-generator` | live | `easy` (140L) |
| `3d-text-effect-preview` | 3D Text Effect Preview | `/typography/3d-text-effect-preview` | live | `easy` (112L) |
| `neon-text-previewer` | Neon Text Previewer | `/typography/neon-text-previewer` | live | `easy` (101L) |
| `retro-type-style-maker` | Retro Type Style Maker | `/typography/retro-type-style-maker` | live | `easy` (152L) |
| `hand-lettering-guide-sheet` | Hand-Lettering Guide Sheet | `/typography/hand-lettering-guide-sheet` | live | `medium` (125L) |
| `calligraphy-guideline-generator` | Calligraphy Guideline Generator | `/typography/calligraphy-guideline-generator` | live | `medium` (124L) |
| `monogram-letter-designer` | Monogram Letter Designer | `/typography/monogram-letter-designer` | live | `medium` (186L) |
| `logo-type-tester` | Logo Type Tester | `/typography/logo-type-tester` | live | `easy` (163L) |

### 1.4 Where Font Tools Are Linked, Listed, or Counted

- **Homepage & Category Card:** `src/data/tools.ts` (`slug: "typography"`, `title: "Font Tools"`), gated by `PUBLIC_CATEGORY_SLUGS` in `src/lib/tools/publicCategories.ts` and rendered by `src/components/Categories.tsx`.
- **Menus / Footer:** `src/components/Header.tsx` does **not** include `/typography` in its top-level `nav` array (only Calculator, PDF, Voice, Developers, Finance, All Categories), while `src/components/Footer.tsx` lists `"Fonts"` (`href="/typography"`) via `PUBLIC_CATEGORY_SLUGS`.
- **Category & Subcategory Pages:**
  - `src/app/typography/page.tsx`: Lists all `LIVE_CATEGORIES` and counts `LIVE_TYPO_COUNT` (104) in the search placeholder.
  - `src/app/typography/[slug]/page.tsx`: Renders the 9 subcategory pages and 104 tool pages; `generateStaticParams()` pre-renders all 9 subcategories + 104 live tools.
  - `src/app/typography/layout.tsx`: Counts `TOTAL_FONT_TOOLS` (108, including 4 `soon` tools!) in the default meta description.
- **Search:** `SEARCH_REGISTRY` in `src/domains/typography/registry.ts` feeds `CategorySearch` on `/typography` (includes all 108 tools, with `isBuilt: tool.status === "live"`).
- **Related-Tool Widgets:** `src/domains/typography/components/related-tools.tsx` (`CURATED_RELATED` + fallback) and inline `{{slug|label}}` links inside `SeoContent` (`src/components/shared/SeoContent.tsx`).
- **Sitemaps:**
  - `src/app/sitemap-pages.xml/route.ts` includes `/typography` via `PUBLIC_CATEGORY_SLUGS`.
  - `src/lib/sitemap/sitemapSources.ts` (`key: "typography"`) calls `TYPOGRAPHY_CATS.map(c => toSlug(c.name))` (does not filter empty subcategories) and `isLiveTool(t)` without passing `"typography"`.
  - `src/generated/live-manifest.json` lists 104 tools and 9 categories under `"typography"`.
- **Canonicals & Structured Data:**
  - `/typography` has `canonical: "/typography"`.
  - `/typography/[slug]` sets `alternates.canonical` to `/typography/${slug}` for both categories and tools.
  - `SeoContent.tsx` emits `FAQPage` and `HowTo` JSON-LD on all 104 live tool pages.
- **Blog Posts / Redirects / Middleware:**
  - Zero blog posts reference `/typography` (only `src/app/finance/blog/` exists).
  - Zero redirects in `next.config.mjs` for `/typography`.
  - `src/middleware.ts` matches `/typography/:path*` and returns **HTTP 410 Gone** (`create410Response()`) for any slug not in `live-manifest.json` (which currently affects the 4 `soon` tools).

---

## 2. Live Browser Testing (Production Build on `http://localhost:3099`)

Tested using `.next-fonts-audit` production build in headless Chromium (Playwright) across `/typography`, all 9 subcategories, all 4 `soon` tools, and all **104 live tools**:

### 2.1 Overall Pass / Fail Summary

- **Landing page (`/typography`):** HTTP 200, 0 console errors, 0 mobile overflow (375px).
- **9 Subcategory pages:** All 9 return HTTP 200, 0 console errors, 0 mobile overflow (375px).
- **4 `soon` tools:** All 4 return **HTTP 410** (`X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, no AdSense) via `src/middleware.ts`.
- **104 Live tools:**
  - **HTTP & SSR:** 104/104 return HTTP 200 with server-rendered `<title>`, `<h1>`, and full editorial text.
  - **375px Mobile Layout:** 0/104 have horizontal overflow (`scrollWidth <= innerWidth + 1`).
  - **Empty / Invalid (`<script>alert(1)</script> 🔥 Ångström`) / Large (2000-char) Input & Page Refresh:** 0/104 crashed or leaked typed text into the URL.
  - **CRITICAL — 6 Live Tools Throw React Hydration Errors (`#425` and `#422`) on Load:**
    1. `multi-font-comparison`
    2. `paragraph-width-optimizer`
    3. `glyph-browser`
    4. `kerning-pair-inspector`
    5. `missing-glyph-detector`
    6. `widow-and-orphan-detector`
    *(Root cause: they call `document.createElement("canvas")` or `document.fonts.check()` during initial render, causing SSR output to mismatch client hydration.)*

### 2.2 Known-Answer & Output Verification

- **Font Previews (`font-previewer`):** Verified `document.fonts.ready` and computed widths on selected families: `Inter` (1382.20px, `loaded: true`), `Fraunces` (1235.09px), `JetBrains Mono` (1513.06px), `Bebas Neue` (954.19px, `loaded: true`). Previews genuinely render distinct loaded webfonts rather than a silent system fallback.
- **Type Scale (`type-scale-generator`, `modular-scale-calculator`):** Base `16px`, ratio `1.25` outputs `20px`, `25px`, and `31.25px` (and `39.063px`, `48.828px`).
- **Unit Conversion (`modular-scale-calculator`):** Base `24px` at `16px` root outputs `1.5 rem`.
- **CRITICAL MATH BUG — `css-fluid-typography-builder`:** Line 49 divides `slopeVw` by `16` (`const preferredVw = slopeVw / 16`), making the `vw` slope **16× too small** (e.g., `clamp(1rem, 0.9167rem + 0.0231vw, 1.25rem)` instead of `~0.3694vw`). At 1440px viewport, the preferred term evaluates to `15.00px`, so the font stays pinned at `16px` (`1rem`) and never scales to `20px`. (`css-clamp-calculator` and `fluid-type-scale-builder` do not have this bug.)
- **File Exports:**
  - `font-base64-encoder`: Uploading `LiberationSans-Regular.ttf` produces a valid `data:font/ttf;charset=utf-8;base64,...` URI (186,051 chars) whose decoded header is `00010000` (valid TrueType SFNT signature). However, the "Usage" CSS box truncates the URL with `…`, so copying the Usage box produces broken CSS.
  - `font-glyph-png-exporter`: Clicking `Download PNG` produces `fraunces-glyphs.png` (46,032 bytes) with valid PNG signature `89504e470d0a1a0a`.
- **Generated CSS in Blank HTML Page:** Copied CSS from `type-scale-generator`, `css-clamp-calculator`, `font-css-generator`, `text-shadow-builder`, and `text-gradient-maker` into blank HTML pages in Playwright; all parsed cleanly (`cssRules.length >= 1`) and applied computed styles (`48.828px` on `type-scale-generator`, `21.1117px` at 1280px on `css-clamp-calculator`).

---

## 3. Privacy and Claims

- **Network Requests Recorded:** Every `/typography/*` page loads static assets from `https://fonts.googleapis.com`, `https://fonts.gstatic.com` (via `src/app/typography/layout.tsx` `FONT_STYLESHEET`), and `https://cdn.jsdelivr.net` (site icon CSS). Zero typed text or uploaded font files left the browser or appeared in URLs/analytics.
- **Third-Party Font Disclosure Gap:** `src/app/typography/layout.tsx` loads 13 Google Fonts families from `fonts.googleapis.com` / `fonts.gstatic.com` on **every** `/typography/*` page. While `src/app/(home)/privacy-policy/page.tsx` discloses this globally, `SeoContent.tsx` renders `PRIVACY_SECURITY_TEXT` (*"This tool runs entirely in your browser — no data ever leaves your device..."*) on every tool page without disclosing that preview webfonts are fetched from Google Fonts.
- **Misleading Titles, Descriptions, or Claims:**
  1. `font-character-extractor`: Registry description promises *"Extract characters from a font"*, but the component has **no font file input**—it only extracts unique characters from pasted plain text.
  2. `font-license-inspector`: Registry description promises *"Inspect bundled font licenses"*, but the component does not inspect any font binary or bundled font—it is a static reference table of 6 licenses + an 8-item checklist.
  3. `font-base64-encoder`: "Usage" CSS snippet truncates the data URI with `…`.
- **Bundled / Downloadable Font Licenses:** `/typography` bundles no local font files (all preview fonts come from Google Fonts). The local fonts in `public/pdfjs-viewer/standard_fonts/` (`AlexBrush.ttf`, `Allura.ttf`, `Handlee.ttf`, `Kalam.ttf`, `Sacramento.ttf`, Liberation, Foxit) belong to the PDF viewer, not `/typography`.

---

## 4. Content Audit

- **Word Counts (104 live tools):** Min **758** words (`font-character-extractor`), Max **1,019** words (`fluid-type-scale-builder`), Average **892** words.
- **Uniqueness:** 0 repeated FAQ questions across all 104 tools (520 unique FAQs). Each live tool has unique, tool-specific `intro`, `content`, `howTo`, `whenToUse`, and 5 `faqs`. The only repeated text is the shared `PRIVACY_SECURITY_TEXT` block rendered by `SeoContent.tsx`.
- **Soon Tools:** The 4 `soon` tools have 0 locked SEO words.

---

## 5. Tool Grades (108 Tools)

*Note: Grades do not use traffic data (no Search Console export provided).*

- **KEEP (58 tools):** Work cleanly with 0 hydration/console errors, honest copy, accurate math/CSS/exports, and 758–1,019 words of unique content.
- **HOLD (1 tool):** Works, but needs a minor fix before full confidence (`font-base64-encoder` — works for Base64 encoding, but "Usage" CSS box truncates with `…`). *(Note: tools using Google Fonts also need an on-page third-party font notice in `/typography/layout.tsx` or `SeoContent`.)*
- **DEMOTE (49 tools):**
  - **4 unbuilt `soon` tools:** `font-format-converter`, `web-font-subsetter`, `font-metadata-editor`, `ligature-finder`.
  - **6 tools with React hydration errors (`#425`/`#422`):** `multi-font-comparison`, `paragraph-width-optimizer`, `glyph-browser`, `kerning-pair-inspector`, `missing-glyph-detector`, `widow-and-orphan-detector`.
  - **1 tool with broken math:** `css-fluid-typography-builder` (`slopeVw / 16` bug).
  - **2 tools with misleading claims:** `font-character-extractor`, `font-license-inspector`.
  - **36 thin / redundant / overlapping tools** (near-duplicate previewers, redundant `@font-face` / scale / spacing / pairing / decorative / print mockups with low standalone utility):
    - *Preview & Pairing duplicates (13):* `custom-text-font-preview`, `pangram-font-tester`, `font-size-preview`, `font-line-height-tester`, `font-letter-spacing-tester`, `font-rendering-preview`, `serif-sans-pairing-tool`, `display-body-pairing-tool`, `heading-caption-pairing`, `contrast-pairing-checker`, `font-harmony-visualizer`, `brand-font-stack-builder`, `font-style-contrast-analyzer`.
    - *Type Scale & Spacing duplicates (5):* `line-height-optimizer`, `letter-spacing-calculator`, `vertical-rhythm-builder`, `heading-scale-visualizer`, `caption-and-footnote-scale`.
    - *CSS & Web Typography duplicates (3):* `font-face-declaration-builder`, `css-letter-spacing-tool`, `css-line-height-tool`.
    - *Print & Editorial mockups (8):* `print-type-specification-sheet`, `editorial-style-guide-generator`, `magazine-column-setter`, `newspaper-typography-previewer`, `book-interior-layout-preview`, `running-head-planner`, `chapter-header-designer`, `index-page-layout-preview`.
    - *Decorative & Specialty mockups (7):* `lettering-style-previewer`, `outlined-text-generator`, `shadow-text-generator`, `3d-text-effect-preview`, `neon-text-previewer`, `retro-type-style-maker`, `logo-type-tester`.

---

## 6. Proposed Demotion Plan (Propose Only — Not Executed)

1. **Create `src/domains/typography/allowlist.ts`** (`TYPOGRAPHY_ALLOWLIST`) containing the **59** kept/held slugs (**58 KEEP + 1 HOLD**; or 58 if `font-base64-encoder` is fixed before launch).
   - **Keep List (59 slugs):**
     - *Font Preview & Testing (8):* `font-previewer`, `web-font-tester`, `waterfall-font-preview`, `font-specimen-sheet`, `variable-font-sliders`, `font-pairing-suggester`, `monospace-pairing-tool`, `google-fonts-pairing-picker`
     - *Type Scale & Spacing (6):* `type-scale-generator`, `modular-scale-calculator`, `fluid-type-scale-builder`, `baseline-grid-calculator`, `type-hierarchy-planner`, `css-typography-token-generator`
     - *Font Conversion & Export (4):* `font-base64-encoder` (HOLD), `font-css-generator`, `variable-font-axis-exporter`, `font-glyph-png-exporter`
     - *Glyph & Character Tools (8):* `unicode-character-explorer`, `special-character-picker`, `dingbat-and-symbol-explorer`, `opentype-feature-explorer`, `glyph-comparison-tool`, `character-code-converter`, `unicode-block-explorer`, `emoji-unicode-mapper`
     - *Text Rendering & Layout (9):* `text-column-layout-builder`, `text-justification-previewer`, `hyphenation-tester`, `drop-cap-generator`, `pull-quote-designer`, `initial-cap-styler`, `running-head-previewer`, `text-box-shape-wrapper`, `optical-margin-alignment-preview`
     - *Accessibility & Readability (10):* `readability-score-calculator`, `contrast-text-checker`, `dyslexia-font-simulator`, `wcag-font-size-checker`, `font-accessibility-evaluator`, `body-text-legibility-grader`, `color-on-color-text-checker`, `font-for-elderly-simulator`, `low-vision-font-tester`, `mobile-font-size-checker`
     - *CSS & Web Typography (9):* `css-font-stack-builder`, `font-face-generator`, `css-variable-font-builder`, `google-fonts-css-generator`, `system-font-stack-generator`, `font-loading-strategy-builder`, `css-clamp-calculator`, `text-shadow-builder`, `text-gradient-maker`
     - *Print & Editorial Typography (2):* `footnote-and-endnote-formatter`, `table-of-contents-typesetter`
     - *Decorative & Specialty Type (3):* `hand-lettering-guide-sheet`, `calligraphy-guideline-generator`, `monogram-letter-designer`
   - **Demote List (49 slugs = 45 live + 4 soon):**
     `font-format-converter`, `web-font-subsetter`, `font-metadata-editor`, `ligature-finder`, `multi-font-comparison`, `paragraph-width-optimizer`, `glyph-browser`, `kerning-pair-inspector`, `missing-glyph-detector`, `widow-and-orphan-detector`, `css-fluid-typography-builder`, `font-character-extractor`, `font-license-inspector`, `custom-text-font-preview`, `pangram-font-tester`, `font-size-preview`, `font-line-height-tester`, `font-letter-spacing-tester`, `font-rendering-preview`, `serif-sans-pairing-tool`, `display-body-pairing-tool`, `heading-caption-pairing`, `contrast-pairing-checker`, `font-harmony-visualizer`, `brand-font-stack-builder`, `font-style-contrast-analyzer`, `line-height-optimizer`, `letter-spacing-calculator`, `vertical-rhythm-builder`, `heading-scale-visualizer`, `caption-and-footnote-scale`, `font-face-declaration-builder`, `css-letter-spacing-tool`, `css-line-height-tool`, `print-type-specification-sheet`, `editorial-style-guide-generator`, `magazine-column-setter`, `newspaper-typography-previewer`, `book-interior-layout-preview`, `running-head-planner`, `chapter-header-designer`, `index-page-layout-preview`, `lettering-style-previewer`, `outlined-text-generator`, `shadow-text-generator`, `3d-text-effect-preview`, `neon-text-previewer`, `retro-type-style-maker`, `logo-type-tester`.

2. **Wire `isTypographyAllowed` into:**
   - `src/lib/tools/liveToolFilters.ts` (`if (domain === "typography" && !isTypographyAllowed(tool.slug)) return false;`)
   - `src/domains/typography/registry.ts` (`SEARCH_REGISTRY` filtered by `isLiveTool(..., "typography")`)
   - `src/domains/typography/components/related-tools.tsx` (filter `CURATED_RELATED` and fallback against `isLiveTool(..., "typography")`)
   - `src/components/shared/SeoContent.tsx` (`linkableToolSlugs` passed from `/typography/[slug]/page.tsx` so `{{slug|label}}` links to demoted tools degrade to plain text)
   - `src/lib/sitemap/sitemapSources.ts` (pass `"typography"` to `isLiveTool(t, "typography")` and filter `getCategorySlugs` to categories with ≥ 1 allowed live tool)
   - `scripts/generate-live-manifest.ts` (regenerate `src/generated/live-manifest.json` with only allowed tools/categories)

3. **Real HTTP 404 for Demoted URLs & Empty Subcategories:**
   - Update `src/middleware.ts` so non-manifest `/typography/<slug>` routes pass through to Next.js `notFound()` (returning a real **HTTP 404**, not 410, noindex, redirect, or Coming Soon page, with no ad code).
   - Remove `"typography"` from `DOMAINS_WITH_COMING_SOON` in `src/lib/tools/comingSoonPage.ts` so demoted/soon slugs hit `notFound()` in `src/app/typography/[slug]/page.tsx`.
   - Hide any subcategory with 0 allowed tools from `/typography`, sitemaps, and `generateStaticParams()`, so its URL returns HTTP 404.

4. **Preserve Code & Document in `HIDDEN_TOOLS.md`:**
   - Keep all components, registry entries, and SEO JSON/TS batches intact in the repo.
   - Add a `# Hidden Font Tools` section to `HIDDEN_TOOLS.md` documenting `src/domains/typography/allowlist.ts`, local preview instructions, and restoration steps.

---

## 7. What Could Not Be Tested

- **Google Search Console traffic/impressions/clicks:** No GSC export was provided.
- **Real variable font binary upload in `variable-font-sliders` / `variable-font-axis-exporter`:** Neither tool accepts local font file uploads (they use the hardcoded Google Fonts catalog).
- **Clipboard copy on all 104 tools individually:** Tested clipboard copy end-to-end on `type-scale-generator`, `css-clamp-calculator`, `font-css-generator`, `text-shadow-builder`, and `text-gradient-maker`; remaining `CodeOut` tools share the same `CopyBtn` component in `src/domains/typography/components/tools/ui.tsx`.
