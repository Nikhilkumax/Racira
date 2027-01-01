/** Read one decimal input without silently accepting a blank or a numeric prefix. */
export function readCalculatorNumber(raw: string): number {
  const value = raw.trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)) return NaN;
  const number = Number(value);
  return Number.isFinite(number) && (number !== 0 || !/[1-9]/.test(value.split(/e/i)[0])) ? number : NaN;
}
