# Color Tools Audit & Cleanup Report (`racira-nextjs`)

**Date:** 2026-12-26
**Scope:** `src/domains/colors/`, `src/app/colors/`, `src/middleware.ts`, `src/domains/colors/allowlist.ts`, `src/domains/colors/hold.ts`
**Build & Verification:** `npm run build` (`NEXT_PUBLIC_ADSENSE_VERIFY=snippet`, `NEXT_PUBLIC_SHOW_HIDDEN_TOOLS` off) + Playwright production audit against `next start -p 3099`.

## A. Summary

| Metric | Count |
| --- | ---: |
| Total tools registered (`src/domains/colors/registry.ts`) | 258 |
| Live / public tools (`COLORS_ALLOWLIST`) | 120 |
| Hidden tools (allowlist-gated: 126 return `404`, 12 return `307`) | 138 |
| **KEEP** (live, accurate, ads-eligible) | 99 |
| **HOLD** (live, `data-no-ads="true"`, 10 data/component + 11 near-duplicates) | 21 |
| **DELETE (Proposed)** (subset of HOLD: near-duplicates) | 11 |
| Console / page / hydration errors across all 120 live tools | 0 |
| Soft 404s / 375px mobile overflow across all 120 live tools | 0 |

## B. Stage 3 Verification (Production Build)

- **12 Temporary `307` Redirects:** All 12 entries in `COLORS_TEMP_REDIRECTS` (`src/middleware.ts`) returned `307` to their live target (`all12RedirectsOk: true`).
- **Linear-RGB CVD Simulation (`src/domains/colors/lib/color.ts`):** `simulateCVD` and `applyCVDToImageData` convert sRGB → linear RGB, apply the matrix (including Machado 2009 `protanomaly` and `deuteranomaly`), and gamma-encode back to sRGB.
- **`ColorField` & Hydration (`color-field.tsx`, `color-format-converter`):** Zero hydration errors; `ColorField` renders `role="alert"` for empty/invalid inputs and supports 8-digit HEX (`allowAlpha`) only where alpha is calculated.
- **`relative-luminance-calculator` & `material-ui-color-exporter`:** Known-answer verified (`#FF0000` → `L=0.2126`, `5.25:1` vs white; MUI `createTheme()` with `main: "#FF0000"`).
- **`webcam-color-picker` (Fake Stream):** Started Chromium fake camera, captured snapshot, picked `#4AFF16`, and stopped cleanly (`camErrors: []`).
- **`color-blindness-test-ishihara`:** Confusion-line tuned 6-plate canvas test, scoring (`6 / 6`), and explicit `"not a medical diagnosis"` notice.
- **`registry-meta.ts` Sync:** All 32 missing tools synced (258 total in `registry-meta.ts`).

## C. Stage 4 Audit (All 120 Live Tools)

- **HTTP 200 & SSR H1/SEO:** 120 / 120 passed (`non200: 0`, `soft404: 0`, `missingSsrH1OrSeo: 0`).
- **Console / Page / Hydration Errors:** 0 / 120.
- **375px Mobile Overflow:** 0 / 120.
- **Notable Known-Answer Findings:**
  - `tailwind-color-reference`, `material-design-color-reference`, `bootstrap-color-reference` (and the other 6 design-system references) compute OKLCH ramps around base colors rather than exact published palette hexes (e.g., Tailwind `slate-500` renders `#63738a` instead of `#64748b`). Graded **HOLD** with `data-no-ads="true"`.
  - `rgb-cube-visualizer` renders 2D `InteractiveColorWheel` instead of an RGB cube. Graded **HOLD** with `data-no-ads="true"`.

## D. Stage 6 Release Check

- **`npm run build`:** Passed (`exit code 0`, `audit-seo-quality: 0 gate failure(s)`).
- **`npx tsc --noEmit`:** 0 errors in `src/domains/colors/` and `src/app/colors/`; **3 pre-existing errors** outside colors in `src/lib/developers/tools/promise-ast.ts` (lines 313–314: `AstNode` cast to `{ name: string }`).
- **AdSense Verification (`NEXT_PUBLIC_ADSENSE_VERIFY=snippet`):**
  - **Important finding:** `src/components/AdSenseVerification.tsx` is a `"use client"` component that injects `<script src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2583149493013973">` via `useEffect`, so it is **not present in raw SSR HTML** (`rawKeepHtmlHasScript: false`).
  - In the hydrated browser DOM: **present** on `KEEP` (`/colors/color-picker`: `true`), **absent** on `HOLD` (`/colors/tailwind-color-reference`: `false`, `data-no-ads="true"`), **absent** on `/privacy-policy` after client-side navigation (`false`), and **absent** on `404` (`false`).
- **Sitemap & Crawl:** Colors sitemap has **120** URLs across **12** files. Crawled all **960** unique URLs across all 97 sitemaps: **undefined** links to hidden color slugs.
- **Trust Pages, `robots.txt`, `ads.txt`:** All trust pages (`/privacy-policy`, `/terms-of-service`, `/about`, `/contact`) return HTTP 200. `/ads.txt` returns HTTP 200 with `google.com, pub-2583149493013973, DIRECT, f08c47fec0942fa0` (Publisher ID: **`pub-2583149493013973`**). `/robots.txt` allows `/` and `/ads.txt`.
- **Privacy Policy & Consent Setup Needed Before Ads Run:**
  - Update `/privacy-policy` Section 3 (currently states no advertising trackers run) to disclose Google AdSense cookies/personalized advertising and third-party vendor opt-out links.
  - Add a Google-certified Consent Management Platform (CMP) / cookie consent banner (TCF v2.2) before serving personalized AdSense ads in EEA/UK/Switzerland.

## E. Live Tools (120) & Hidden Tools (138)

See [COLOR_CONTENT_INVENTORY.md](file:///c:/Racira/racira-nextjs/COLOR_CONTENT_INVENTORY.md) for the full 120-row graded table (`99 KEEP`, `21 HOLD`, `11 DELETE` proposals).

- **Live tools:** 99 KEEP + 21 HOLD = **120**
- **Hidden tools (allowlist-gated):** **138** (12 `307` redirects + 126 `404`)
- **Total registered:** 120 + 138 = **258**