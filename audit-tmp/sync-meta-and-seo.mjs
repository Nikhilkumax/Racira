import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

// 1. Sync registry-meta.ts with registry.ts
const reg = fs.readFileSync("src/domains/colors/registry.ts", "utf8");
let meta = fs.readFileSync("src/domains/colors/registry/registry-meta.ts", "utf8");

const entries = [
  ...reg.matchAll(
    /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*description:\s*"([^"]+)",\s*category:\s*"([^"]+)",\s*icon:\s*([A-Za-z0-9_]+),\s*component:\s*[^,]+,\s*status:\s*"(live|soon)"\s*\}/g
  ),
];
const regMap = new Map(
  entries.map((m) => [m[1], { slug: m[1], name: m[2], description: m[3], category: m[4], icon: m[5], status: m[6] }])
);

meta = meta.replace(/(\{\s*slug:\s*"([^"]+)"[^\n]*?status:\s*)"(live|soon)"/g, (full, prefix, slug) => {
  const r = regMap.get(slug);
  return r ? `${prefix}"${r.status}"` : full;
});

const metaSlugs = new Set([...meta.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]));
const missing = entries.filter((m) => !metaSlugs.has(m[1]));

const importLineEnd = meta.indexOf('} from "lucide-react"');
const importSection = meta.slice(0, importLineEnd);
const extraIcons = new Set();
for (const m of missing) {
  const icon = m[5];
  if (!new RegExp(`\\b${icon}\\b`).test(importSection)) extraIcons.add(icon);
}
if (extraIcons.size > 0) {
  meta = meta.slice(0, importLineEnd) + ", " + [...extraIcons].join(", ") + meta.slice(importLineEnd);
}

if (missing.length > 0) {
  const appendBlock =
    "\n  // ===== Newly registered tools (synced from registry.ts) =====\n" +
    missing
      .map(
        (m) =>
          `  { slug: "${m[1]}", name: "${m[2]}", description: "${m[3]}", category: "${m[4]}", icon: ${m[5]}, status: "${m[6]}" },`
      )
      .join("\n") +
    "\n";
  meta = meta.replace(/\r?\n\];\r?\n\r?\nexport const TOOLS_BY_SLUG/, appendBlock + "];\n\nexport const TOOLS_BY_SLUG");
}

fs.writeFileSync("src/domains/colors/registry/registry-meta.ts", meta);
console.log("Synced registry-meta.ts:", { totalInReg: entries.length, addedToMeta: missing.length });

// 2. Update SEO JSON for rebuilt tools where copy differed from implementation
const modifiedJson = [];

// A. color-blindness-simulator (now 6 modes: protanopia, deuteranopia, tritanopia, protanomaly, deuteranomaly, achromatopsia)
const cvdPath = "src/domains/colors/seo/source/batch-02c-color-vision.json";
const cvdArr = JSON.parse(fs.readFileSync(cvdPath, "utf8"));
const cvd = cvdArr.find((x) => x.slug === "color-blindness-simulator");
if (cvd) {
  cvd.intro = cvd.intro.replace(/four different color vision deficiencies/g, "six different color vision deficiencies (including protanomaly and deuteranomaly)");
  cvd.content = cvd.content.replace(/four different color vision deficiencies/g, "six different color vision deficiencies — protanopia, deuteranopia, tritanopia, protanomaly, deuteranomaly, and achromatopsia");
  fs.writeFileSync(cvdPath, JSON.stringify(cvdArr, null, 2) + "\n");
  modifiedJson.push(cvdPath);
}

// B. material-ui-color-exporter (outputs createTheme with primary: { main, light, dark, contrastText })
const muiPath = "src/domains/colors/seo/source/batch-12b-css.json";
const muiArr = JSON.parse(fs.readFileSync(muiPath, "utf8"));
const mui = muiArr.find((x) => x.slug === "material-ui-color-exporter");
if (mui) {
  mui.intro =
    "The Material UI color exporter derives light, main, dark, and contrastText tokens from any base color and outputs a ready-to-paste MUI createTheme() snippet.";
  mui.content =
    "Material UI (MUI) organizes theme colors around four semantic slots per palette key: main for primary interactive surfaces, light and dark for hover or emphasis states, and contrastText for legible foreground copy. Manually picking those four hex values and checking whether white or black text passes contrast on top of your brand color takes repetitive trial and error.\n\nThe Material UI color exporter generates all four tokens from one base hex color and formats them as a valid createTheme() configuration using @mui/material/styles. Enter your primary color, inspect the four preview swatches, and copy the TypeScript or JavaScript theme object straight into your React app.\n\nHow the tokens are derived:\n\n- main is your selected base hex color, normalized to uppercase 6-digit HEX.\n- light shifts OKLCH lightness upward (+0.14, capped at 0.96) while preserving hue and chroma, producing a consistent lighter tint.\n- dark shifts OKLCH lightness downward (-0.14, floored at 0.15) for hover, active, and pressed states.\n- contrastText automatically picks #FFFFFF or #000000 by comparing their WCAG contrast ratios against main and choosing the higher-contrast option.\n\nWhy OKLCH lightness shifts matter for mui theme palette generator workflows: naive RGB or HSL lightening often muddies yellows or desaturates blues. Working in OKLCH keeps perceptual hue steady across light, main, and dark so the exported material palette from hex feels cohesive on buttons, chips, and app bars.\n\nEverything runs client-side in your browser with no build step or package install required. For full 50-to-900 tonal ramps, use the Tailwind palette generator or Material Design color reference; use this mui colors export tool when you want a drop-in MUI v5/v6 createTheme({ palette: { primary } }) block ready for ThemeProvider.";
  mui.howTo = [
    "Enter or pick your primary brand color in the hex input.",
    "Inspect the generated light, main, dark, and contrastText swatches.",
    "Review the createTheme() code block and click Copy to place it on your clipboard.",
    "Paste the theme object into your MUI ThemeProvider setup.",
  ];
  fs.writeFileSync(muiPath, JSON.stringify(muiArr, null, 2) + "\n");
  modifiedJson.push(muiPath);
}

// C. color-blindness-test-ishihara (6 generated plates + scoring + not a medical diagnosis notice)
const ishPath = "src/domains/colors/seo/source/batch-13c-theory.json";
const ishArr = JSON.parse(fs.readFileSync(ishPath, "utf8"));
const ish = ishArr.find((x) => x.slug === "color-blindness-test-ishihara");
if (ish) {
  ish.intro =
    "The Ishihara-style color blindness test generates six dot-mosaic number plates in your browser, scores your answers, and includes a clear notice that it is not a medical diagnosis.";
  ish.content =
    "The Ishihara plates are the world's most recognized color vision screening format: circles of varied-size dots where a number is encoded in one color family against a background of another, visible to typical trichromatic vision and difficult or invisible to viewers with red-green or blue-yellow deficiencies.\n\nThis ishihara style color test generates six deterministic dot-mosaic plates directly on an HTML5 canvas in your browser — one control plate visible to all viewers, four red-green screening plates, and one blue-yellow screening plate. Type the number you see on each plate (or choose Can't see a number), advance through all six plates, and review your plate-by-plate score at the end.\n\nImportant screening caveats:\n\n- This ishihara plate test online tool is an informal educational demonstration, not a medical diagnosis. Only a calibrated clinical exam by an optometrist or ophthalmologist can diagnose color vision deficiency.\n- Screen brightness, night-shift/blue-light filters, uncalibrated monitors, and ambient room glare all shift dot contrast and can cause false misses.\n- Results are computed locally in your browser with no data uploaded or stored.\n\nUse this color blindness plate test to experience how luminance-matched dot patterns separate figure from ground purely by hue, or pair it with the color blindness simulator to see how interfaces look under protanopia, deuteranopia, tritanopia, protanomaly, deuteranomaly, and achromatopsia. Unlike static image quizzes, every plate in this ishihara dots demo is rendered client-side at crisp canvas resolution.";
  ish.howTo = [
    "View Plate 1 (the control plate) and enter the number you see in the input box.",
    "Click Submit (or Can't see a number) to advance through all six plates.",
    "Review your final score out of 6 and the per-plate expected vs. entered breakdown.",
    "Click Retake Test to reset the plates and run the screening again.",
  ];
  fs.writeFileSync(ishPath, JSON.stringify(ishArr, null, 2) + "\n");
  modifiedJson.push(ishPath);
}

// Re-generate batch*.ts for modified JSON files
const tmpDir = fs.mkdtempSync("audit-tmp/seo-gen-stage3-");
const generated = [];
for (const fp of modifiedJson) {
  const out = path.join(tmpDir, `${path.basename(fp, ".json")}.ts`);
  execFileSync(process.execPath, ["scripts/color-json-to-seo.mjs", fp, out], { stdio: "pipe" });
  generated.push(out);
}
if (generated.length > 0) {
  execFileSync(process.execPath, ["scripts/apply-color-seo-batch.mjs", ...generated], { stdio: "inherit" });
}
fs.rmSync(tmpDir, { recursive: true, force: true });
