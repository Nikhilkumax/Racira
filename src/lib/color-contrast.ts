/** Display only: never round a below-threshold WCAG ratio up to a passing value. */
export function formatContrastRatio(ratio: number, decimals = 2): string {
  const scale = 10 ** decimals;
  return String(Math.trunc(ratio * scale) / scale);
}
