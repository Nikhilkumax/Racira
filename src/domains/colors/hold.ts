/**
 * Live color tools placed on HOLD (remain accessible at /colors/<slug>,
 * but carry data-no-ads="true" so AdSense scripts/ads are suppressed).
 *
 * Reasons:
 * - Official palette data needed: 9 design-system reference tools currently
 *   compute OKLCH approximations instead of official published hexes.
 * - Component mismatch: rgb-cube-visualizer renders a 2D InteractiveColorWheel.
 * - Near-duplicate (DELETE proposal): 11 tools sharing identical components
 *   with another kept tool.
 */
export const COLORS_HOLD_SLUGS = new Set<string>([
  // 9 Design System References (computed OKLCH ramps instead of official hexes)
  "tailwind-color-reference",
  "material-design-color-reference",
  "bootstrap-color-reference",
  "ant-design-color-reference",
  "fluent-ui-color-reference",
  "chakra-ui-color-reference",
  "radix-color-reference",
  "open-color-reference",
  "ibm-carbon-color-reference",
  // 1 Component mismatch
  "rgb-cube-visualizer",
  // 11 Near-duplicates (DELETE / consolidate proposals)
  "screen-color-picker",
  "daily-color-palette-generator",
  "pastel-color-generator",
  "neon-color-generator",
  "earth-tone-color-generator",
  "seasonal-color-finder",
  "daily-color-generator",
  "color-trend-analyzer",
  "color-wheel-theory-guide",
  "hue-circle-interactive",
  "color-overlay-generator",
]);

export function isColorHeld(slug: string): boolean {
  return COLORS_HOLD_SLUGS.has(slug);
}
