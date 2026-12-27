import { TOOLS } from "../src/domains/colors/registry";

const KEEP = [
  "eyedropper-tool", "screen-color-picker", "pixel-color-picker", "image-color-picker", "color-palette-extractor", "brand-color-extractor", "gradient-from-image", "image-theme-generator", "image-recolor-tool", "color-histogram", "dominant-color-finder", "color-picker", "color-format-converter", "color-name-lookup", "webcam-color-picker",
  "random-palette-generator", "pastel-palette-generator", "neon-palette-generator", "earth-tone-palette-generator", "ocean-beach-palette-generator", "forest-nature-palette-generator", "sunset-palette-generator", "vintage-retro-palette-generator", "dark-mode-palette-generator", "light-mode-palette-generator", "corporate-palette-generator", "seasonal-palette-generator", "brand-palette-generator", "daily-color-palette-generator", "wes-anderson-style-palette", "monochromatic-palette-generator", "analogous-palette-generator", "complementary-palette-generator", "split-complementary-palette-generator", "triadic-palette-generator", "tetradic-palette-generator", "tailwind-palette-generator", "accessible-palette-generator",
  "contrast-checker", "minimum-contrast-auto-fixer", "color-blindness-simulator", "color-blindness-test-ishihara", "relative-luminance-calculator",
  "random-color-generator", "lucky-color-generator", "daily-color-generator", "pastel-color-generator", "neon-color-generator", "muted-color-generator", "warm-color-generator", "cool-color-generator", "earth-tone-color-generator", "zodiac-color-generator", "birth-month-color-generator", "emotion-color-finder", "lucky-number-color", "color-from-text-mood-tool",
  "tailwind-color-reference", "material-design-color-reference", "bootstrap-color-reference", "ant-design-color-reference", "fluent-ui-color-reference", "chakra-ui-color-reference", "radix-color-reference", "open-color-reference", "ibm-carbon-color-reference", "css-named-colors-reference", "web-safe-color-palette", "color-of-the-year-browser", "flag-color-extractor", "brand-color-library", "hair-color-reference", "eye-color-reference", "cultural-color-palettes", "primary-secondary-tertiary-colors", "color-theory-reference-tool", "color-wheel-theory-guide", "color-trend-analyzer", "seasonal-color-finder", "skin-tone-color-finder",
  "color-naming-challenge", "color-memory-test", "color-memory-game", "color-matching-game", "color-wheel-interactive", "rgb-cube-visualizer", "hue-circle-interactive", "oklch-color-playground",
  "rgb-channel-adjuster", "hsl-channel-adjuster", "color-replacer", "cmyk-channel-mixer", "color-shades-generator", "color-tints-generator", "color-tones-generator", "color-mixer-2", "color-inverter", "opacity-calculator",
  "css-gradient-animation-generator", "mesh-gradient-generator", "gradient-previewer", "gradient-collection-browser", "gradient-angle-calculator", "gradient-reverser", "overlay-color-generator", "duotone-generator", "color-overlay-generator", "css-filter-generator", "css-backdrop-filter-generator", "linear-gradient-generator", "radial-gradient-generator", "conic-gradient-generator", "text-gradient-generator", "glassmorphism-generator", "neumorphism-generator", "box-shadow-color-tool",
  "tailwind-css-color-exporter", "css-color-variables-generator", "shadcn-ui-color-exporter", "material-ui-color-exporter"
];

const regSlugs = new Set(TOOLS.map(t => t.slug));
const keepSet = new Set(KEEP);
const missingFromReg = KEEP.filter(s => !regSlugs.has(s));
const demote = TOOLS.filter(t => !keepSet.has(t.slug)).map(t => t.slug);

// Check category counts for kept tools
const catCounts: Record<string, number> = {};
for (const t of TOOLS) {
  if (keepSet.has(t.slug)) {
    catCounts[t.category] = (catCounts[t.category] || 0) + 1;
  }
}

console.log({
  keepInputLen: KEEP.length,
  keepUniqueLen: keepSet.size,
  regTotal: TOOLS.length,
  missingFromReg,
  demoteCount: demote.length,
  catCounts,
});
