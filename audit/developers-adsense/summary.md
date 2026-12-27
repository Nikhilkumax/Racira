# Racira Developer Tools (`/developers/*`) — AdSense Readiness Audit Summary

**Registry Inventory:** 316 tools across 18 categories (`312` live, `4` soon: `jwt-rs256-verifier`, `barcode-generator`, `barcode-decoder`, `npm-package-size-checker`).
**Audited so far:** 10 / 316 (Batch 1 — Initial 10-tool sample across 10 categories).

## Verdict Counts (Batch 1: 10 tools)
- **KEEP:** 2 (`jwt-decoder`, `regex-tester`)
- **HOLD:** 8 (`json-formatter`, `base64-encoder-decoder`, `utm-builder`, `readme-generator`, `sql-formatter`, `unix-timestamp-converter`, `markdown-to-html`, `box-shadow-generator`)
- **DELETE:** 0

## Top Recurring Problems Observed in Batch 1
1. **Boilerplate thin content (8/10 tools):** Tools in `Web / SEO Dev`, `Git & Dev Productivity`, `Database`, `Markdown`, `JSON & Data`, and `Encoding` use generic "How to Use" ("Click Transform...") and generic 3-question FAQs ("How does X handle my data?", "What input formats are accepted?", "Is there a usage limit?"), lacking worked examples and limitations.
2. **Code-to-content contradictions (3/10 tools):**
   - `json-formatter` claims a "streaming JSON parser to handle documents of any size" but uses `JSON.parse()` / `JSON.stringify()`.
   - `sql-formatter` claims "consistent keyword capitalization (SELECT, FROM, WHERE)" but outputs lowercase keywords (`select`, `from`, `where`) by default.
   - `box-shadow-generator` claims "sliders" and "real-time" updates, but uses `<input type="number">` and `ToolShell` only runs `generator` tools on mount (requiring a click on `Regenerate` after changing options).
3. **High cross-tool duplication (5/10 tools):** Across all 316 tools, 6,761 pairs share >= 0.45 5-gram Jaccard similarity (excluding the Privacy & Security block) due to identical boilerplate How-to-Use and FAQ templates.

## Site-Level Findings (Verified on `http://127.0.0.1:3099` and source)
- **`/robots.txt`:** HTTP 200. Allows `/`, `/ads.txt`, `Googlebot`, `Mediapartners-Google`; disallows `/finance/admin`; references `https://racira.com/sitemap.xml`.
- **`/ads.txt`:** HTTP 200. Contains `google.com, pub-2583149493013973, DIRECT, f08c47fec0942fa0`.
- **AdSense script & exclusion:** `AdSenseVerification` in `src/app/layout.tsx` renders `adsbygoogle.js` (`ca-pub-2583149493013973`) globally in `<head>` when `NEXT_PUBLIC_ADSENSE_VERIFY="snippet"`. Currently unset in this build/env (0 ad scripts / 0 ad slots rendered). **Risk:** Because it lives in root `layout.tsx` with no route filtering, enabling `snippet` mode will load AdSense on HOLD, 404/410, and legal pages unless gated. (`isAdEligible` exists in `src/lib/tools/indexability.ts` for future ad components, but no ad slot components are rendered yet.)
- **Ad spacing from controls:** N/A (0 `ins.adsbygoogle` / ad slot elements rendered).
- **Footer links:** Present on `/developers/*` via `LegalLinks` (`About` `/about`, `Contact` `/contact`, `Privacy Policy` `/privacy-policy`, `Terms of Service` `/terms-of-service`, `Disclaimer` `/disclaimer`) — all 5 return HTTP 200.
- **External network requests per tool page:** 1 external request on all 10 tested pages: `https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/dist/tabler-icons.min.css`.
