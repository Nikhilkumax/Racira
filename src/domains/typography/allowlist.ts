/**
 * Public allow-list for Racira Font Tools (/typography).
 *
 * Only slugs listed here are publicly visible on /typography, category pages,
 * search, related-tool widgets, sitemaps, and the live manifest. All other
 * tools remain in the registry and codebase, returning HTTP 404 in production.
 */
export const TYPOGRAPHY_ALLOWLIST: readonly string[] = [
  "font-previewer",
  "font-pairing-suggester",
  "variable-font-sliders",
  "waterfall-font-preview",
  "type-scale-generator",
  "fluid-type-scale-builder",
  "baseline-grid-calculator",
  "font-base64-encoder",
  "font-glyph-png-exporter",
  "unicode-character-explorer",
  "special-character-picker",
  "character-code-converter",
  "drop-cap-generator",
  "text-column-layout-builder",
  "readability-score-calculator",
  "contrast-text-checker",
  "wcag-font-size-checker",
  "css-clamp-calculator",
  "font-face-generator",
  "google-fonts-css-generator",
  "system-font-stack-generator",
  "text-shadow-builder",
  "text-gradient-maker",
  "table-of-contents-typesetter",
  "calligraphy-guideline-generator",
] as const;

const TYPOGRAPHY_ALLOWLIST_SET = new Set<string>(TYPOGRAPHY_ALLOWLIST);

export function isTypographyAllowed(slug?: string): boolean {
  return !!slug && TYPOGRAPHY_ALLOWLIST_SET.has(slug);
}
