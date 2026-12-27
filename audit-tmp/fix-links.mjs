import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const KEEP = new Set([
  "eyedropper-tool", "screen-color-picker", "pixel-color-picker", "image-color-picker", "color-palette-extractor", "brand-color-extractor", "gradient-from-image", "image-theme-generator", "image-recolor-tool", "color-histogram", "dominant-color-finder", "color-picker", "color-format-converter", "color-name-lookup", "webcam-color-picker",
  "random-palette-generator", "pastel-palette-generator", "neon-palette-generator", "earth-tone-palette-generator", "ocean-beach-palette-generator", "forest-nature-palette-generator", "sunset-palette-generator", "vintage-retro-palette-generator", "dark-mode-palette-generator", "light-mode-palette-generator", "corporate-palette-generator", "seasonal-palette-generator", "brand-palette-generator", "daily-color-palette-generator", "wes-anderson-style-palette", "monochromatic-palette-generator", "analogous-palette-generator", "complementary-palette-generator", "split-complementary-palette-generator", "triadic-palette-generator", "tetradic-palette-generator", "tailwind-palette-generator", "accessible-palette-generator",
  "contrast-checker", "minimum-contrast-auto-fixer", "color-blindness-simulator", "color-blindness-test-ishihara", "relative-luminance-calculator",
  "random-color-generator", "lucky-color-generator", "daily-color-generator", "pastel-color-generator", "neon-color-generator", "muted-color-generator", "warm-color-generator", "cool-color-generator", "earth-tone-color-generator", "zodiac-color-generator", "birth-month-color-generator", "emotion-color-finder", "lucky-number-color", "color-from-text-mood-tool",
  "tailwind-color-reference", "material-design-color-reference", "bootstrap-color-reference", "ant-design-color-reference", "fluent-ui-color-reference", "chakra-ui-color-reference", "radix-color-reference", "open-color-reference", "ibm-carbon-color-reference", "css-named-colors-reference", "web-safe-color-palette", "color-of-the-year-browser", "flag-color-extractor", "brand-color-library", "hair-color-reference", "eye-color-reference", "cultural-color-palettes", "primary-secondary-tertiary-colors", "color-theory-reference-tool", "color-wheel-theory-guide", "color-trend-analyzer", "seasonal-color-finder", "skin-tone-color-finder",
  "color-naming-challenge", "color-memory-test", "color-memory-game", "color-matching-game", "color-wheel-interactive", "rgb-cube-visualizer", "hue-circle-interactive", "oklch-color-playground",
  "rgb-channel-adjuster", "hsl-channel-adjuster", "color-replacer", "cmyk-channel-mixer", "color-shades-generator", "color-tints-generator", "color-tones-generator", "color-mixer-2", "color-inverter", "opacity-calculator",
  "css-gradient-animation-generator", "mesh-gradient-generator", "gradient-previewer", "gradient-collection-browser", "gradient-angle-calculator", "gradient-reverser", "overlay-color-generator", "duotone-generator", "color-overlay-generator", "css-filter-generator", "css-backdrop-filter-generator", "linear-gradient-generator", "radial-gradient-generator", "conic-gradient-generator", "text-gradient-generator", "glassmorphism-generator", "neumorphism-generator", "box-shadow-color-tool",
  "tailwind-css-color-exporter", "css-color-variables-generator", "shadcn-ui-color-exporter", "material-ui-color-exporter",
]);

// Parse live tool categories & names from registry.ts
const regText = fs.readFileSync("src/domains/colors/registry.ts", "utf8");
const liveMeta = new Map();
const catPools = new Map();
for (const m of regText.matchAll(/\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",[^}]*category:\s*"([^"]+)",[^}]*status:\s*"(live|soon)"/g)) {
  const [, slug, name, category, status] = m;
  if (status === "live") {
    liveMeta.set(slug, { slug, name, category });
    if (!catPools.has(category)) catPools.set(category, []);
    catPools.get(category).push(slug);
  }
}

// 1. Update CURATED_RELATED in related-tools.tsx
const relPath = "src/domains/colors/components/related-tools.tsx";
let relText = fs.readFileSync(relPath, "utf8");
const allLiveList = [...liveMeta.keys()];

relText = relText.replace(/  "([a-z0-9-]+)": \[\s*([\s\S]*?)\s*\],/g, (full, slug, body) => {
  const items = [...body.matchAll(/"([a-z0-9-]+)"/g)].map((x) => x[1]);
  if (!KEEP.has(slug)) {
    return full;
  }
  const kept = items.filter((s) => KEEP.has(s) && s !== slug);
  const cat = liveMeta.get(slug)?.category;
  const catPool = (catPools.get(cat) || []).filter((s) => s !== slug && !kept.includes(s));
  for (const cand of catPool) {
    if (kept.length >= 4) break;
    kept.push(cand);
  }
  for (const cand of allLiveList) {
    if (kept.length >= 4) break;
    if (cand !== slug && !kept.includes(cand)) kept.push(cand);
  }
  const formatted = kept.slice(0, 4).map((s) => `    "${s}",`).join("\n");
  return `  "${slug}": [\n${formatted}\n  ],`;
});
fs.writeFileSync(relPath, relText);
console.log("Updated related-tools.tsx");

// 2. Update seo/source/*.json for live tools: strip links to demoted slugs, ensure >= 1 outbound link & >= 1 inbound link
const srcDir = "src/domains/colors/seo/source";
const srcFiles = fs.readdirSync(srcDir).filter((f) => f.endsWith(".json")).sort();
const modifiedFiles = [];
const inboundCounts = new Map([...KEEP].map((s) => [s, 0]));
const liveEntries = [];

for (const f of srcFiles) {
  const fp = path.join(srcDir, f);
  const arr = JSON.parse(fs.readFileSync(fp, "utf8"));
  let changed = false;
  for (const tool of arr) {
    if (!KEEP.has(tool.slug)) continue;
    const orig = tool.whenToUse || "";
    const cleaned = orig.replace(/\{\{([^|{}]+)\|([^{}]+)\}\}/g, (raw, target, label) => {
      if (KEEP.has(target.trim())) return raw;
      changed = true;
      return label;
    });
    tool.whenToUse = cleaned;
    liveEntries.push({ file: fp, arr, tool });
  }
  if (changed) modifiedFiles.push(fp);
}

// Compute current outbound & inbound
for (const { tool } of liveEntries) {
  const links = [...(tool.whenToUse || "").matchAll(/\{\{([^|{}]+)\|([^{}]+)\}\}/g)].map((m) => m[1].trim());
  for (const target of links) {
    if (inboundCounts.has(target)) inboundCounts.set(target, inboundCounts.get(target) + 1);
  }
}

// Ensure every live tool has >= 1 outbound link
const fileMap = new Map();
for (const item of liveEntries) {
  if (!fileMap.has(item.file)) fileMap.set(item.file, item.arr);
}

function addLink(tool, targetSlug) {
  const targetName = liveMeta.get(targetSlug)?.name || targetSlug;
  const linkStr = `{{${targetSlug}|${targetName.toLowerCase()}}}`;
  const w = (tool.whenToUse || "").trim();
  if (w.endsWith(".")) {
    tool.whenToUse = `${w.slice(0, -1)}, or pair it with the ${linkStr}.`;
  } else {
    tool.whenToUse = `${w} You can also pair it with the ${linkStr}.`;
  }
  inboundCounts.set(targetSlug, (inboundCounts.get(targetSlug) || 0) + 1);
}

for (const { file, tool } of liveEntries) {
  const links = [...(tool.whenToUse || "").matchAll(/\{\{([^|{}]+)\|([^{}]+)\}\}/g)].map((m) => m[1].trim());
  if (links.length === 0) {
    const cat = liveMeta.get(tool.slug)?.category;
    const candidates = [...(catPools.get(cat) || []), ...allLiveList].filter((s) => s !== tool.slug);
    // Prefer any orphan first
    candidates.sort((a, b) => (inboundCounts.get(a) || 0) - (inboundCounts.get(b) || 0));
    addLink(tool, candidates[0]);
    if (!modifiedFiles.includes(file)) modifiedFiles.push(file);
  }
}

// Ensure every live tool has >= 1 inbound link
for (const [orphanSlug, count] of inboundCounts.entries()) {
  if (count > 0) continue;
  const cat = liveMeta.get(orphanSlug)?.category;
  const sameCatEntry = liveEntries.find((e) => e.tool.slug !== orphanSlug && liveMeta.get(e.tool.slug)?.category === cat)
    || liveEntries.find((e) => e.tool.slug !== orphanSlug);
  if (sameCatEntry) {
    addLink(sameCatEntry.tool, orphanSlug);
    if (!modifiedFiles.includes(sameCatEntry.file)) modifiedFiles.push(sameCatEntry.file);
  }
}

for (const fp of new Set(modifiedFiles)) {
  fs.writeFileSync(fp, JSON.stringify(fileMap.get(fp), null, 2) + "\n");
}
console.log("Updated SEO JSON files:", new Set(modifiedFiles).size);

// 3. Re-generate and apply batch*.ts for modified JSON files
const tmpDir = fs.mkdtempSync("audit-tmp/seo-gen-");
const generated = [];
for (const fp of new Set(modifiedFiles)) {
  const out = path.join(tmpDir, `${path.basename(fp, ".json")}.ts`);
  execFileSync(process.execPath, ["scripts/color-json-to-seo.mjs", fp, out], { stdio: "pipe" });
  generated.push(out);
}
if (generated.length > 0) {
  execFileSync(process.execPath, ["scripts/apply-color-seo-batch.mjs", ...generated], { stdio: "inherit" });
}
fs.rmSync(tmpDir, { recursive: true, force: true });
