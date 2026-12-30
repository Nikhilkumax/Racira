/**
 * Live color tools placed on HOLD (remain accessible at /colors/<slug>,
 * but carry data-no-ads="true" so AdSense scripts/ads are suppressed).
 *
 * All 21 previously held tools (9 design-system references, rgb-cube-visualizer,
 * and 11 near-duplicates) were demoted to hidden (HTTP 404) in COLORS_ALLOWLIST.
 * No currently live color tools are on hold.
 */
export const COLORS_HOLD_SLUGS = new Set<string>([]);

export function isColorHeld(slug: string): boolean {
  return COLORS_HOLD_SLUGS.has(slug);
}
