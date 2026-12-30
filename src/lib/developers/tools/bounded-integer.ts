/** Validate before allocating output or interpolating a numeric CSS value. */
export function boundedInteger(value: unknown, min: number, max: number, label: string): number {
  if ((typeof value !== "number" && typeof value !== "string") ||
      (typeof value === "string" && !value.trim())) {
    throw new Error(`${label} must be a whole number from ${min} to ${max}`);
  }
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new Error(`${label} must be a whole number from ${min} to ${max}`);
  }
  return number;
}
