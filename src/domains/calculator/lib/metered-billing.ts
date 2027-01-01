export type MeteredInputs = {
  basePrice: string;
  includedUnits: string;
  overageRate: string;
  usage: string;
  customers: string;
  setupFee: string;
};

export const METERED_DEFAULTS: MeteredInputs = {
  basePrice: "49",
  includedUnits: "10000",
  overageRate: "0.005",
  usage: "14500",
  customers: "500",
  setupFee: "0",
};

// Store quantities in thousandths and rates in millionths. Round each account's
// bill to cents before scaling it to the customer count.
function scaled(raw: string, places: number): bigint | null {
  const value = raw.trim();
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || value.length > 32) return null;
  const [whole, fraction = ""] = value.split(".");
  if (Number(value) > 1e9 || fraction.replace(/0+$/, "").length > places) return null;
  return BigInt((whole || "0") + fraction.slice(0, places).padEnd(places, "0"));
}

export function calculateMeteredBill(input: MeteredInputs) {
  const base = scaled(input.basePrice, 2);
  const allowance = scaled(input.includedUnits, 3);
  const rate = scaled(input.overageRate, 6);
  const usage = scaled(input.usage, 3);
  const customers = scaled(input.customers, 0);
  const setup = scaled(input.setupFee, 2);
  if (base === null || allowance === null || rate === null || usage === null ||
      customers === null || setup === null) return null;

  const extraUnits = usage > allowance ? usage - allowance : BigInt(0);
  const rateScale = BigInt(10_000_000);
  const overageCents = (extraUnits * rate + rateScale / BigInt(2)) / rateScale;
  const monthlyCents = base + overageCents;
  const firstBillCents = monthlyCents + setup;
  return {
    base, setup, rate, customers, overageCents, monthlyCents, firstBillCents,
    monthlyRevenueCents: monthlyCents * customers,
    firstMonthRevenueCents: firstBillCents * customers,
    includedUnits: Number(allowance) / 1000,
    usage: Number(usage) / 1000,
    overageUnits: Number(extraUnits) / 1000,
    utilization: allowance > BigInt(0) ? Number(usage) / Number(allowance) * 100 : null,
  };
}
