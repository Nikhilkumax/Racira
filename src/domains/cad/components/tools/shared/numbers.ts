// Bound input magnitudes before products, ratios and geometry reach the UI.
export function cadNumber(value: string): number {
  const text = value.trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return NaN;
  const number = Number(text);
  const magnitude = Math.abs(number);
  return magnitude <= 1e30 && (magnitude >= 1e-30 || /^[-+]?0*(?:\.0*)?(?:e.*)?$/i.test(text))
    ? number
    : NaN;
}

export function engineeringNumber(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value !== 0 && (Math.abs(value) < 10 ** -decimals / 2 || Math.abs(value) >= 1e12)) {
    return value.toExponential(3);
  }
  return value.toFixed(decimals);
}

export function angle360(degrees: number): number {
  const remainder = degrees % 360;
  return remainder < 0 ? remainder + 360 : remainder || 0;
}
