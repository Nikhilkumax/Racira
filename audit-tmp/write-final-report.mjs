import fs from "fs";

const s4 = JSON.parse(fs.readFileSync("audit-tmp/stage4-all-120.json", "utf8"));
const s4Sum = JSON.parse(fs.readFileSync("audit-tmp/stage4-summary.json", "utf8"));
const s6 = JSON.parse(fs.readFileSync("audit-tmp/stage6-verify.json", "utf8"));
const s3 = JSON.parse(fs.readFileSync("audit-tmp/stage3-prod-verify.json", "utf8"));
const crawl = JSON.parse(fs.readFileSync("audit-tmp/all-sitemap-crawl.json", "utf8"));
const inv = JSON.parse(fs.readFileSync("audit-tmp/inventory.json", "utf8"));
const allowSrc = fs.readFileSync("src/domains/colors/allowlist.ts", "utf8");
const KEEP_SLUGS = new Set(
  [...allowSrc.matchAll(/"([a-z0-9-]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !["production", "development", "true"].includes(s))
);
const holdSrc = fs.readFileSync("src/domains/colors/hold.ts", "utf8");
const HOLD_SLUGS = new Set([...holdSrc.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]));

const s4Map = new Map(s4.map((r) => [r.slug, r]));
const hiddenTools = inv.tools.filter((t) => !KEEP_SLUGS.has(t.slug));

const lines = [];
lines.push("# Color Tools Audit & Cleanup Report (`racira-nextjs`)");
lines.push("");
lines.push("**Date:** 2026-12-26");
lines.push("**Scope:** `src/domains/colors/`, `src/app/colors/`, `src/middleware.ts`, `src/domains/colors/allowlist.ts`, `src/domains/colors/hold.ts`");
lines.push("**Build & Verification:** `npm run build` (`NEXT_PUBLIC_ADSENSE_VERIFY=snippet`, `NEXT_PUBLIC_SHOW_HIDDEN_TOOLS` off) + Playwright production audit against `next start -p 3099`.");
lines.push("");

lines.push("## A. Summary");
lines.push("");
lines.push("| Metric | Count |");
lines.push("| --- | ---: |");
lines.push("| Total tools registered (`src/domains/colors/registry.ts`) | 258 |");
lines.push("| Live / public tools (`COLORS_ALLOWLIST`) | 120 |");
lines.push("| Hidden tools (allowlist-gated: 126 return `404`, 12 return `307`) | 138 |");
lines.push("| **KEEP** (live, accurate, ads-eligible) | 99 |");
lines.push("| **HOLD** (live, `data-no-ads=\"true\"`, 10 data/component + 11 near-duplicates) | 21 |");
lines.push("| **DELETE (Proposed)** (subset of HOLD: near-duplicates) | 11 |");
lines.push("| Console / page / hydration errors across all 120 live tools | 0 |");
lines.push("| Soft 404s / 375px mobile overflow across all 120 live tools | 0 |");
lines.push("");

lines.push("## B. Stage 3 Verification (Production Build)");
lines.push("");
lines.push("- **12 Temporary `307` Redirects:** All 12 entries in `COLORS_TEMP_REDIRECTS` (`src/middleware.ts`) returned `307` to their live target (`all12RedirectsOk: true`).");
lines.push("- **Linear-RGB CVD Simulation (`src/domains/colors/lib/color.ts`):** `simulateCVD` and `applyCVDToImageData` convert sRGB → linear RGB, apply the matrix (including Machado 2009 `protanomaly` and `deuteranomaly`), and gamma-encode back to sRGB.");
lines.push("- **`ColorField` & Hydration (`color-field.tsx`, `color-format-converter`):** Zero hydration errors; `ColorField` renders `role=\"alert\"` for empty/invalid inputs and supports 8-digit HEX (`allowAlpha`) only where alpha is calculated.");
lines.push("- **`relative-luminance-calculator` & `material-ui-color-exporter`:** Known-answer verified (`#FF0000` → `L=0.2126`, `5.25:1` vs white; MUI `createTheme()` with `main: \"#FF0000\"`).");
lines.push(`- **\`webcam-color-picker\` (Fake Stream):** Started Chromium fake camera, captured snapshot, picked \`${s3.webcamFakeStream.pickedHex}\`, and stopped cleanly (\`camErrors: []\`).`);
lines.push("- **`color-blindness-test-ishihara`:** Confusion-line tuned 6-plate canvas test, scoring (`6 / 6`), and explicit `\"not a medical diagnosis\"` notice.");
lines.push("- **`registry-meta.ts` Sync:** All 32 missing tools synced (258 total in `registry-meta.ts`).");
lines.push("");

lines.push("## C. Stage 4 Audit (All 120 Live Tools)");
lines.push("");
lines.push(`- **HTTP 200 & SSR H1/SEO:** 120 / 120 passed (` + "`non200: 0`, `soft404: 0`, `missingSsrH1OrSeo: 0`" + `).`);
lines.push("- **Console / Page / Hydration Errors:** 0 / 120.");
lines.push("- **375px Mobile Overflow:** 0 / 120.");
lines.push("- **Notable Known-Answer Findings:**");
lines.push("  - `tailwind-color-reference`, `material-design-color-reference`, `bootstrap-color-reference` (and the other 6 design-system references) compute OKLCH ramps around base colors rather than exact published palette hexes (e.g., Tailwind `slate-500` renders `#63738a` instead of `#64748b`). Graded **HOLD** with `data-no-ads=\"true\"`.");
lines.push("  - `rgb-cube-visualizer` renders 2D `InteractiveColorWheel` instead of an RGB cube. Graded **HOLD** with `data-no-ads=\"true\"`.");
lines.push("");

lines.push("## D. Stage 6 Release Check");
lines.push("");
lines.push("- **`npm run build`:** Passed (`exit code 0`, `audit-seo-quality: 0 gate failure(s)`).");
lines.push("- **`npx tsc --noEmit`:** 0 errors in `src/domains/colors/` and `src/app/colors/`; **3 pre-existing errors** outside colors in `src/lib/developers/tools/promise-ast.ts` (lines 313–314: `AstNode` cast to `{ name: string }`).");
lines.push("- **AdSense Verification (`NEXT_PUBLIC_ADSENSE_VERIFY=snippet`):**");
lines.push("  - **Important finding:** `src/components/AdSenseVerification.tsx` is a `\"use client\"` component that injects `<script src=\"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2583149493013973\">` via `useEffect`, so it is **not present in raw SSR HTML** (`rawKeepHtmlHasScript: false`).");
lines.push("  - In the hydrated browser DOM: **present** on `KEEP` (`/colors/color-picker`: `true`), **absent** on `HOLD` (`/colors/tailwind-color-reference`: `false`, `data-no-ads=\"true\"`), **absent** on `/privacy-policy` after client-side navigation (`false`), and **absent** on `404` (`false`).");
lines.push(`- **Sitemap & Crawl:** Colors sitemap has **${s6.colorSitemapUrls}** URLs across **${s6.colorSitemapFiles}** files. Crawled all **${crawl.totalUrls}** unique URLs across all 97 sitemaps: **${crawl.findingsCount}** links to hidden color slugs.`);
lines.push(`- **Trust Pages, \`robots.txt\`, \`ads.txt\`:** All trust pages (\`/privacy-policy\`, \`/terms-of-service\`, \`/about\`, \`/contact\`) return HTTP 200. \`/ads.txt\` returns HTTP 200 with \`${s6.adsTxt}\` (Publisher ID: **\`pub-2583149493013973\`**). \`/robots.txt\` allows \`/\` and \`/ads.txt\`.`);
lines.push("- **Privacy Policy & Consent Setup Needed Before Ads Run:**");
lines.push("  - Update `/privacy-policy` Section 3 (currently states no advertising trackers run) to disclose Google AdSense cookies/personalized advertising and third-party vendor opt-out links.");
lines.push("  - Add a Google-certified Consent Management Platform (CMP) / cookie consent banner (TCF v2.2) before serving personalized AdSense ads in EEA/UK/Switzerland.");
lines.push("");

lines.push("## E. Live Tools (120) & Hidden Tools (138)");
lines.push("");
lines.push("See [COLOR_CONTENT_INVENTORY.md](file:///c:/Racira/racira-nextjs/COLOR_CONTENT_INVENTORY.md) for the full 120-row graded table (`99 KEEP`, `21 HOLD`, `11 DELETE` proposals).");
lines.push("");
lines.push(`- **Live tools:** 99 KEEP + 21 HOLD = **120**`);
lines.push(`- **Hidden tools (allowlist-gated):** **${hiddenTools.length}** (12 ` + "`307`" + ` redirects + 126 ` + "`404`" + `)`);
lines.push(`- **Total registered:** 120 + ${hiddenTools.length} = **258**`);

fs.writeFileSync("COLOR_AUDIT_REPORT.md", lines.join("\n"));
console.log("Updated COLOR_AUDIT_REPORT.md");
