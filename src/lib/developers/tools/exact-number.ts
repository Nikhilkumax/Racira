/** Decimal value represented without expanding powers of ten or using floats. */
export function decimalIdentity(raw: string): string {
  const match = /^(-?)(0|[1-9]\d*)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(raw);
  if (!match) throw new Error("Expected a finite JSON number");
  let digits = (match[2] + (match[3] ?? "")).replace(/^0+/, "");
  if (!digits) return "0"; // Mathematical equality includes negative zero.
  const exponentText = (match[4] ?? "0").replace(/^([+-]?)0+(?=\d)/, "$1");
  if (exponentText.replace(/^[+-]/, "").length > 4096) throw new Error("Exact comparison supports at most 4096 exponent digits; number was not rounded");
  let end = digits.length;
  while (end > 0 && digits[end - 1] === "0") end--;
  const trimmed = digits.slice(0, end);
  const exponent = BigInt(exponentText) - BigInt((match[3] ?? "").length) + BigInt(digits.length - trimmed.length);
  digits = trimmed;
  return `${match[1]}${digits}e${exponent}`;
}

/** Normalize JSON5/YAML decimal or radix notation to a valid, exact JSON token. */
export function sourceNumberToJson(raw: string): string {
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(raw)) return raw;
  let sign = "";
  if (/^[+-]/.test(raw)) { sign = raw[0] === "-" ? "-" : ""; raw = raw.slice(1); }
  if (/^0[xob][0-9a-f]+$/i.test(raw)) {
    if (raw.length > 100002) throw new Error("Radix numbers are limited to 100,000 digits; no rounded conversion was made");
    try { return sign + BigInt(raw).toString(10); }
    catch { throw new Error("Unsupported or invalid radix number"); }
  }
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw)) throw new Error("Non-finite or unsupported number cannot be represented exactly in JSON");
  let [mantissa, exponent] = raw.split(/[eE]/);
  if (mantissa.startsWith(".")) mantissa = "0" + mantissa;
  if (mantissa.endsWith(".")) mantissa = mantissa.slice(0, -1);
  mantissa = mantissa.replace(/^0+(?=\d)/, "");
  return sign + mantissa + (exponent === undefined ? "" : "e" + exponent);
}

/** Only produce dates when the NumericDate is an exact millisecond in Date's range. */
export function exactNumericDate(raw: string): Date | undefined {
  const identity = decimalIdentity(raw);
  if (identity === "0") return new Date(0);
  const [coefficient, exponent] = identity.split("e");
  const scale = BigInt(exponent) + BigInt(3);
  if (scale < BigInt(0) || scale > BigInt(16) || coefficient.replace("-", "").length > 16) return undefined;
  const millis = BigInt(coefficient) * BigInt(10) ** scale;
  if (millis < BigInt("-8640000000000000") || millis > BigInt("8640000000000000")) return undefined;
  return new Date(Number(millis)); // Proven exact integer below 2^53.
}
