export const CAD_ALLOWLIST: readonly string[] = [
  "2d-cad-sketch-tool",
  "scale-bar-tool",
  "scale-paper-tool",
  "scale-factor-calculator",
  "cad-grid-planner",
  "distance-calculator-2d",
  "area-calculator-polygon",
  "arc-length-calculator",
  "cad-unit-converter",
  "coordinate-input-tool",
  "tolerance-stack-up-analyzer",
  "true-position-calculator",
  "hole-and-slot-dimensioner",
  "chip-load-calculator",
  "parts-list-bom-builder",
  "drawing-title-block-generator",
];

const CAD_ALLOWLIST_SET = new Set<string>(CAD_ALLOWLIST);

export function isCadAllowed(slug: string | undefined | null): boolean {
  return slug != null && CAD_ALLOWLIST_SET.has(slug);
}

export function isHiddenCadPreviewEnabled(host: string): boolean {
  return process.env.NODE_ENV === "development"
    && process.env.SHOW_HIDDEN_CAD_TOOLS === "true"
    && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
}
