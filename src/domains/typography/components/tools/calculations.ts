export function numberInRange(value: string, min: number, max: number): number {
  const number = value.trim() ? Number(value) : NaN;
  return number >= min && number <= max ? number : NaN;
}

export function isLargeText(px: number, weight: number): boolean {
  return px >= 24 || (px >= 18.66 && weight >= 700);
}

export const decimal = (value: number, places = 4): string => String(Number(value.toFixed(places)));

export function fluidSize(minSize: number, maxSize: number, minWidth: number, maxWidth: number, root: number) {
  if (![minSize, maxSize, minWidth, maxWidth, root].every(Number.isFinite) ||
    minSize <= 0 || maxSize < minSize || minWidth < 1 || maxWidth - minWidth < 1 || root < 1) return null;
  const slope = (maxSize - minSize) / (maxWidth - minWidth);
  const intercept = minSize - slope * minWidth;
  const preferred = (divisor: number, unit: string) =>
    `${decimal(intercept / divisor)}${unit} + ${decimal(slope * 100)}vw`;
  return {
    slope,
    intercept,
    preferred: preferred(root, "rem"),
    rem: `clamp(${decimal(minSize / root)}rem, ${preferred(root, "rem")}, ${decimal(maxSize / root)}rem)`,
    px: `clamp(${decimal(minSize)}px, ${preferred(1, "px")}, ${decimal(maxSize)}px)`,
  };
}

export function scaleSize(base: number, ratio: number, step: number): number {
  return base * ratio ** step;
}

export function baselineGrid(body: number, leading: number, heading: number, targetLeading: number) {
  const unit = body * leading;
  const headingBox = heading * targetLeading;
  const rows = Math.max(1, Math.ceil(headingBox / unit - 1e-10));
  return { unit, headingBox, rows, snappedLh: (rows * unit) / heading };
}

export function parseSizeLadder(value: string): number[] {
  const sizes = value.trim().split(/[,\s]+/).map((size) => numberInRange(size, 1, 300));
  if (sizes.length > 14 || !sizes.every(Number.isFinite)) return [];
  return sizes;
}

export function columnMeasure(width: number, gap: number, mode: string, count: number, target: number) {
  const fit = mode === "count"
    ? Math.min(count, Math.max(1, Math.floor((width + gap) / (gap + 1))))
    : Math.max(1, Math.floor((width + gap) / (target + gap)));
  return { count: fit, width: (width - (fit - 1) * gap) / fit };
}
