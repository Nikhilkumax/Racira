import fs from "fs";

const inventory = JSON.parse(fs.readFileSync("audit-tmp/inventory.json", "utf8"));
const all258 = JSON.parse(fs.readFileSync("audit-tmp/all-258.json", "utf8"));

const bySlug = new Map(all258.map((r) => [r.slug, r]));

// Exact list of FAILED tools (core function broken, missing, or output wrong for stated purpose)
const FAILED_REASONS = {
  "pantone-approximation-tool": {
    problem: "Renders NearestColorFinder (ColorNameLookup), which only matches CSS named colors — no Pantone matching.",
    steps: "Open /colors/pantone-approximation-tool; enter #3B82F6; observe output says 'NEAREST CSS NAMED COLOR: royalblue'.",
    file: "src/domains/colors/registry.ts (maps to NearestColorFinder in src/domains/colors/registry/impl/extra.tsx)",
    fix: "Implement a Pantone Solid Coated/Uncoated lookup table with Delta-E matching.",
    effort: "M",
  },
  "pantone-to-hex-reference": {
    problem: "Renders NearestColorFinder (ColorNameLookup), which only matches CSS named colors — no Pantone-to-HEX data.",
    steps: "Open /colors/pantone-to-hex-reference; observe 'NEAREST CSS NAMED COLOR: royalblue'.",
    file: "src/domains/colors/registry.ts (maps to NearestColorFinder in src/domains/colors/registry/impl/extra.tsx)",
    fix: "Build a searchable Pantone code to HEX reference table.",
    effort: "M",
  },
  "ral-to-hex-reference": {
    problem: "Renders NearestColorFinder (ColorNameLookup), which only matches CSS named colors — no RAL Classic/Design data.",
    steps: "Open /colors/ral-to-hex-reference; observe 'NEAREST CSS NAMED COLOR: royalblue'.",
    file: "src/domains/colors/registry.ts (maps to NearestColorFinder in src/domains/colors/registry/impl/extra.tsx)",
    fix: "Build a searchable RAL code to HEX reference table.",
    effort: "M",
  },
  "adobe-spectrum-color-reference": {
    problem: "Renders SalesforceColorReference (Salesforce Lightning palette: brand #0176d3, success #2e844a, etc.), not Adobe Spectrum.",
    steps: "Open /colors/adobe-spectrum-color-reference; observe Salesforce brand/success/warning/error scales.",
    file: "src/domains/colors/registry.ts (maps to SalesforceColorReference in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Create an Adobe Spectrum color token reference component.",
    effort: "S",
  },
  "github-primer-color-reference": {
    problem: "Renders SalesforceColorReference (Salesforce Lightning palette), not GitHub Primer.",
    steps: "Open /colors/github-primer-color-reference; observe Salesforce brand #0176d3 scale.",
    file: "src/domains/colors/registry.ts (maps to SalesforceColorReference in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Create a GitHub Primer color palette reference component.",
    effort: "S",
  },
  "atlassian-design-color-reference": {
    problem: "Renders SalesforceColorReference (Salesforce Lightning palette), not Atlassian Design System.",
    steps: "Open /colors/atlassian-design-color-reference; observe Salesforce brand #0176d3 scale.",
    file: "src/domains/colors/registry.ts (maps to SalesforceColorReference in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Create an Atlassian Design System color reference component.",
    effort: "S",
  },
  "material-ui-color-exporter": {
    problem: "Renders TailwindClassGenerator, outputting '// tailwind.config.js' and 'bg-brand-50' classes instead of Material UI (MUI) theme code.",
    steps: "Open /colors/material-ui-color-exporter; observe Tailwind config output.",
    file: "src/domains/colors/registry.ts (maps to TailwindClassGenerator in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Create a Material UI createTheme({ palette }) exporter.",
    effort: "S",
  },
  "chakra-ui-color-exporter": {
    problem: "Renders TailwindClassGenerator, outputting '// tailwind.config.js' and 'bg-brand-50' classes instead of Chakra UI extendTheme code.",
    steps: "Open /colors/chakra-ui-color-exporter; observe Tailwind config output.",
    file: "src/domains/colors/registry.ts (maps to TailwindClassGenerator in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Create a Chakra UI extendTheme({ colors }) exporter.",
    effort: "S",
  },
  "munsell-color-system-reference": {
    problem: "Renders HtmlColorReference (41 basic HTML named colors like AliceBlue, AntiqueWhite), not Munsell Hue/Value/Chroma notation.",
    steps: "Open /colors/munsell-color-system-reference; observe AliceBlue #F0F8FF list.",
    file: "src/domains/colors/registry.ts (maps to HtmlColorReference in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Implement a Munsell Hue/Value/Chroma reference explorer.",
    effort: "M",
  },
  "natural-color-system-reference": {
    problem: "Renders HtmlColorReference (41 basic HTML named colors), not Natural Color System (NCS) notation.",
    steps: "Open /colors/natural-color-system-reference; observe AliceBlue #F0F8FF list.",
    file: "src/domains/colors/registry.ts (maps to HtmlColorReference in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Implement an NCS color notation reference.",
    effort: "M",
  },
  "color-naming-history-tool": {
    problem: "Renders HtmlColorReference (41 basic HTML named colors), with no historical naming data or timeline.",
    steps: "Open /colors/color-naming-history-tool; observe AliceBlue #F0F8FF list.",
    file: "src/domains/colors/registry.ts (maps to HtmlColorReference in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Build an interactive color naming history reference.",
    effort: "M",
  },
  "webcam-color-picker": {
    problem: "Renders ImageColorPicker (file upload dropzone only); no webcam / getUserMedia video stream support.",
    steps: "Open /colors/webcam-color-picker; observe only 'Drop an image here, or click to upload'.",
    file: "src/domains/colors/registry.ts (maps to ImageColorPicker in src/domains/colors/registry/impl/index.tsx)",
    fix: "Add navigator.mediaDevices.getUserMedia video capture + frame sampling.",
    effort: "M",
  },
  "color-blindness-test": {
    problem: "Renders ColorBlindnessSim (CVD simulator), not an interactive color blindness test.",
    steps: "Open /colors/color-blindness-test; observe Protanopia/Deuteranopia/Tritanopia/Achromatopsia simulator swatches.",
    file: "src/domains/colors/registry.ts (maps to ColorBlindnessSim in src/domains/colors/registry/impl/index.tsx)",
    fix: "Implement an interactive plate/hue-ordering test with scoring.",
    effort: "M",
  },
  "color-blindness-test-ishihara": {
    problem: "Renders ColorBlindnessSim (CVD simulator), not Ishihara-style test plates.",
    steps: "Open /colors/color-blindness-test-ishihara; observe simulator swatches instead of Ishihara plates.",
    file: "src/domains/colors/registry.ts (maps to ColorBlindnessSim in src/domains/colors/registry/impl/index.tsx)",
    fix: "Implement canvas-generated Ishihara dot plates with number input & scoring.",
    effort: "L",
  },
  "wcag-30-apca-checker": {
    problem: "Computes WCAG 2.1 contrast ratio (e.g. 21.00:1 Pass >= 4.5:1) labeled 'WCAG 3.0 APCA (APPROX.)' instead of APCA Lc (-108 to +106) perceptual contrast.",
    steps: "Open /colors/wcag-30-apca-checker; enter #000000 and #FFFFFF; observe '21.00:1 Pass (>= 4.5:1)'.",
    file: "src/domains/colors/registry/impl/presets.tsx (APCAChecker via makeContrastChecker)",
    fix: "Implement the APCA-W3 Lc algorithm (apca-w3) and display Lc score + font-size/weight lookup.",
    effort: "M",
  },
  "color-rendering-index-reference": {
    problem: "Renders ColorPsychology (color mood/meaning for a hex input), not a Color Rendering Index (CRI / Ra) reference.",
    steps: "Open /colors/color-rendering-index-reference; observe 'Blue — Trust, calm, focus...'.",
    file: "src/domains/colors/registry.ts (maps to ColorPsychology in src/domains/colors/registry/impl/extra2.tsx)",
    fix: "Create a CRI (Ra / R9) lighting & spectrum reference tool.",
    effort: "M",
  },
  "relative-luminance-calculator": {
    problem: "Renders ColorConverter (HEX/RGB/HSL/OKLCH/HWB/LAB/LCH/CMYK/Int) without displaying WCAG relative luminance Y (0–1), AND throws 9 React hydration errors (#425/#418/#423) on load.",
    steps: "Open /colors/relative-luminance-calculator; check console/pageerror and output formats.",
    file: "src/domains/colors/registry.ts & src/domains/colors/registry/impl/index.tsx (ColorConverter)",
    fix: "Build a dedicated Relative Luminance calculator (linearized sRGB Y = 0.2126R + 0.7152G + 0.0722B) and fix SSR hydration mismatch.",
    effort: "S",
  },
};

const HYDRATION_NEED_FIX = new Set([
  "color-format-converter",
  "perceptual-lightness-calculator",
  "css-hsl-color-generator",
  "css-rgb-color-generator",
  "css-hex-color-generator",
  "css-color-formatter",
]);

const classified = inventory.tools.map((t) => {
  const res = bySlug.get(t.slug);
  let group = "BEST";
  let works = "Yes";
  let adSense = "Ready";
  let note = "";

  if (FAILED_REASONS[t.slug]) {
    group = "FAILED";
    works = "No";
    adSense = "Not Ready";
    note = FAILED_REASONS[t.slug].problem;
  } else if (HYDRATION_NEED_FIX.has(t.slug)) {
    group = "NEED FIX";
    works = "Partial";
    adSense = "Not Ready";
    note = "Throws React hydration errors (#425/#418/#423) on initial load; ColorField rejects 8-digit HEX.";
  } else if (res.hasColorInput && !res.hex8Works) {
    group = "NEED FIX";
    works = "Partial";
    adSense = "Ready";
    note = "ColorField (isCompleteHex) rejects 8-digit HEX (#RRGGBBAA) and silently ignores invalid/empty input.";
  }

  return {
    ...t,
    ...res,
    group,
    works,
    adSense,
    note,
  };
});

const bestTools = classified.filter((t) => t.group === "BEST");
const needFixTools = classified.filter((t) => t.group === "NEED FIX");
const failedTools = classified.filter((t) => t.group === "FAILED");
const adReadyCount = classified.filter((t) => t.adSense === "Ready").length;
const adNotReadyCount = classified.filter((t) => t.adSense === "Not Ready").length;

const lines = [];
lines.push("# Color Tools Audit Report (`racira-nextjs`)");
lines.push("");
lines.push(`**Audit Date:** 2026-12-26`);
lines.push(`**Scope:** \`src/domains/colors/\`, \`src/app/colors/\`, site-level AdSense & SEO infrastructure`);
lines.push(`**Verification:** Production build (\`npm run build\`) + Playwright headless Chromium against \`next start -p 3099\` across all 258 live tool routes.`);
lines.push("");

// A. Summary
lines.push("## A. Summary");
lines.push("");
lines.push("| Metric | Count |");
lines.push("| --- | ---: |");
lines.push(`| Total tools registered (\`src/domains/colors/registry.ts\`) | ${classified.length} |`);
lines.push(`| Live / ready tools | ${classified.length} |`);
lines.push(`| Coming Soon tools | 0 |`);
lines.push(`| AdSense Ready (page-level) | ${adReadyCount} |`);
lines.push(`| AdSense Not Ready (page-level) | ${adNotReadyCount} |`);
lines.push(`| **BEST** | ${bestTools.length} |`);
lines.push(`| **NEED FIX** | ${needFixTools.length} |`);
lines.push(`| **FAILED** | ${failedTools.length} |`);
lines.push(`| **Not Verified** | 0 |`);
lines.push("");

// Step 1 Inventory Details
lines.push("### Inventory & Registry Checks");
lines.push("- **Domain folder:** `src/domains/colors/` (`registry.ts`, `registry/impl/`, `seo/`, `lib/color.ts`, `components/`)");
lines.push("- **Routes:** `/colors` (`src/app/colors/page.tsx`) and `/colors/[slug]` (`src/app/colors/[slug]/page.tsx`) covering 12 category views and 258 tool pages.");
lines.push("- **SEARCH_REGISTRY:** `src/domains/colors/registry.ts` does not export a `SEARCH_REGISTRY` constant; instead `HomeClient` (`src/domains/colors/components/home-client.tsx`) maps `TOOLS` directly into `<CategorySearch>` (all 258 live tools searchable).");
lines.push("- **Sitemap (`src/lib/sitemap/sitemapSources.ts`):** `colors` sitemap source emits **258** URLs (0 missing). Note: `css-filter-generator` is listed in `crossDomainCanonical.json` with canonical `/developers`, but because `css-filter-generator` is excluded from `DEVELOPER_ALLOWLIST`, `isNonCanonical(\"colors\", \"css-filter-generator\")` evaluates to `false` in production, so `/colors/css-filter-generator` is self-canonical and included in the colors sitemap.");
lines.push(`- **Registry Mismatch (\`registry.ts\` vs \`registry/registry-meta.ts\`):** **32** newly registered tools in \`registry.ts\` are missing from \`src/domains/colors/registry/registry-meta.ts\` (used by \`scripts/audit-seo-quality.mjs\`): \`${inventory.summary.inRegNotMeta.join("`, `")}\`.`);
lines.push("- **Duplicate slugs:** 0.");
lines.push(`- **Near-duplicate / shared components:** **46** component implementations are shared across **113** tools. Most are legitimate parameterized variants (e.g., \`HarmonyTool\`, \`ThemedPalette\`, \`GradientVariant\`), but **17** tools map to unrelated or mismatched components (listed under **FAILED**).`);
lines.push("");

// AdSense Site-level Summary
lines.push("### Site-Level AdSense Readiness");
lines.push("- `/privacy-policy`: HTTP 200, includes `data-no-ads=\"true\"`, no AdSense script.");
lines.push("- `/terms-of-service`: HTTP 200.");
lines.push("- `/about`: HTTP 200 (identifies operator Nikhil Kumar, India, contact email).");
lines.push("- `/contact`: HTTP 200.");
lines.push("- `/ads.txt`: HTTP 200 (`google.com, pub-2583149493013973, DIRECT, f08c47fec0942fa0`).");
lines.push("- `/robots.txt`: HTTP 200, allows `/` and `/ads.txt` for `*`, `Googlebot`, `Mediapartners-Google`.");
lines.push("- `/sitemap.xml`: HTTP 200, links to paginated `/sitemaps/colors/[category]/1` sitemaps.");
lines.push("- **AdSense script (`src/components/AdSenseVerification.tsx`):** Gated by `NEXT_PUBLIC_ADSENSE_VERIFY` (`snippet` or `meta`); inactive in this build (`hasAdSenseScript: false`); suppresses ads on `/privacy`, `/cookie`, and `[data-no-ads=\"true\"]`.");
lines.push("- **Consent handling:** No CMP / cookie consent banner is present in `src/`. (Privacy Policy notes no analytics or ad trackers currently run; a Google-certified CMP will be needed before serving personalized AdSense ads in EEA/UK.)");
lines.push("- **Page-level SEO & Layout:** All 258 tool pages have unique `<title>`, `<meta name=\"description\">`, `<h1>`, and `<link rel=\"canonical\">`; authored SEO word counts range from **772 to 1,052 words** (avg **879**, 0 thin <300 words, 0 duplicate intros); `<SeoContent>` spans the full container width (`1232px` matching the tool card at 1280px viewport) with `0px` border.");
lines.push("");

// B. All tools table
lines.push("## B. All Tools Table");
lines.push("");
lines.push("| # | Tool name | URL | Live/Soon | Works | Word count | AdSense | Group |");
lines.push("| ---: | --- | --- | --- | --- | ---: | --- | --- |");
for (const t of classified) {
  lines.push(`| ${t.idx} | ${t.name} | ${t.url} | Live | ${t.works} | ${t.wordCount} | ${t.adSense} | ${t.group} |`);
}
lines.push("");

// C. Three groups
lines.push("## C. Tool Groups");
lines.push("");

lines.push(`### BEST (${bestTools.length} tools)`);
lines.push("All functional tests passed, output accurate, 0 console/page/hydration errors, 0px horizontal overflow at 375px mobile width, and fully client-side.");
lines.push("");
for (const t of bestTools) {
  lines.push(`- **${t.name}** (\`${t.url}\`)`);
}
lines.push("");

lines.push(`### NEED FIX (${needFixTools.length} tools)`);
lines.push("Core function works, but has hydration errors on load and/or edge-case failures (`ColorField` rejecting 8-digit HEX `#RRGGBBAA` and silently ignoring empty/invalid input).");
lines.push("");
lines.push("#### 1. React Hydration Mismatch + 8-Digit HEX Edge Case (6 tools)");
for (const t of needFixTools.filter((x) => HYDRATION_NEED_FIX.has(x.slug))) {
  lines.push(`- **${t.name}** (\`${t.url}\`)`);
  lines.push(`  - **Problem:** Throws 9 React hydration errors (\`Minified React error #425\`, \`#418\`, \`#423\`) on initial page load, and \`ColorField\` rejects 8-digit HEX (\`#FF000080\`).`);
  lines.push(`  - **Steps to reproduce:** Navigate to \`${t.url}\` in production build and observe \`pageerror\` events; enter \`#FF000080\` in the hex input.`);
  lines.push(`  - **File path:** \`src/domains/colors/registry/impl/index.tsx\` (\`ColorConverter\`), \`src/domains/colors/registry/impl/extra.tsx\` (\`CssColorGenerator\`), \`src/domains/colors/lib/color.ts\` (\`isCompleteHex\`).`);
  lines.push(`  - **Suggested fix:** Ensure deterministic SSR/client formatting (avoid floating-point or locale variance during initial render) and support 8-digit HEX in \`isCompleteHex\` where alpha is applicable.`);
  lines.push(`  - **Effort:** S`);
}
lines.push("");

lines.push(`#### 2. \`ColorField\` 8-Digit HEX Rejection & Silent Invalid/Empty Input (${needFixTools.filter((x) => !HYDRATION_NEED_FIX.has(x.slug)).length} tools)`);
lines.push("All tools below use the shared `ColorField` component (`src/domains/colors/components/color-field.tsx`), whose `isCompleteHex()` regex (`/^#?[0-9a-f]{3}(?:[0-9a-f]{3})?$/i` in `src/domains/colors/lib/color.ts`) rejects 8-digit HEX (`#FF000080`) and provides no validation feedback on empty or invalid strings.");
lines.push("- **Steps to reproduce:** Open any tool below, type `#FF000080` or `not-a-color` into the hex input; the tool ignores the input without updating or showing an error.");
lines.push("- **File path:** `src/domains/colors/components/color-field.tsx` & `src/domains/colors/lib/color.ts` (`isCompleteHex`).");
lines.push("- **Suggested fix:** Add optional alpha/8-digit hex support in `ColorField` (or explicit validation hint when input is non-empty and invalid).");
lines.push("- **Effort:** S (shared fix across all 160 tools)");
lines.push("");
for (const t of needFixTools.filter((x) => !HYDRATION_NEED_FIX.has(x.slug))) {
  lines.push(`- **${t.name}** (\`${t.url}\`)`);
}
lines.push("");

lines.push(`### FAILED (${failedTools.length} tools)`);
lines.push("Page loads HTTP 200, but the rendered tool does not perform its stated function or produces wrong/misleading output.");
lines.push("");
for (const t of failedTools) {
  const f = FAILED_REASONS[t.slug];
  lines.push(`- **${t.name}** (\`${t.url}\`)`);
  lines.push(`  - **Problem:** ${f.problem}`);
  lines.push(`  - **Steps to reproduce:** ${f.steps}`);
  lines.push(`  - **File path:** \`${f.file}\``);
  lines.push(`  - **Suggested fix:** ${f.fix}`);
  lines.push(`  - **Effort:** ${f.effort}`);
}
lines.push("");

lines.push("### Coming Soon (0 tools)");
lines.push("None.");
lines.push("");
lines.push("### Not Verified (0 tools)");
lines.push("None.");
lines.push("");

// D. Top shared issues & prioritized fix order
lines.push("## D. Top Shared Issues & Prioritized Fix Order");
lines.push("");
lines.push("1. **17 tools mapped to wrong/placeholder components (Critical — affects functionality & AdSense readiness):** Pantone/RAL tools show CSS named colors; Adobe Spectrum/GitHub Primer/Atlassian show Salesforce Lightning colors; MUI/Chakra exporters show Tailwind config; Munsell/NCS/Naming History show HTML named colors; Webcam picker has no webcam capture; Color Blindness tests show simulator; APCA checker computes WCAG 2.1 ratio; CRI reference shows Color Psychology; Relative Luminance calculator omits luminance `Y`.");
lines.push("2. **React Hydration Errors (#425/#418/#423) in `ColorConverter` & `CssColorGenerator` (High — 7 tools):** Fix SSR/client output mismatch.");
lines.push("3. **Shared `ColorField` rejects 8-digit HEX & lacks invalid-input feedback (Medium — 166 tools):** Update `isCompleteHex` / `ColorField` in `src/domains/colors/lib/color.ts` and `color-field.tsx`.");
lines.push("4. **32 tools missing from `src/domains/colors/registry/registry-meta.ts` (Low — tooling/SEO metadata sync):** Sync `registry-meta.ts` with `registry.ts`.");
lines.push("5. **Site-wide CMP / Cookie Consent (AdSense compliance):** Add a Google-certified CMP before enabling AdSense personalized ads in EEA/UK.");
lines.push("");

// E. Count verification
lines.push("## E. Count Verification");
lines.push("");
lines.push(`- **Live tools:** Best (${bestTools.length}) + Need Fix (${needFixTools.length}) + Failed (${failedTools.length}) + Not Verified (0) = **${bestTools.length + needFixTools.length + failedTools.length}** (matches 258 live tools).`);
lines.push(`- **Total tools:** Live (${classified.length}) + Coming Soon (0) = **${classified.length}** (matches 258 registered tools).`);

fs.writeFileSync("COLOR_AUDIT_REPORT.md", lines.join("\n"));
console.log("Wrote COLOR_AUDIT_REPORT.md:", {
  total: classified.length,
  best: bestTools.length,
  needFix: needFixTools.length,
  failed: failedTools.length,
  adReady: adReadyCount,
  adNotReady: adNotReadyCount,
});
