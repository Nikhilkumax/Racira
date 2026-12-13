/**
 * Shared engine for the baking-substitution family:
 *
 *   butter-to-oil-substitution-calculator
 *   shortening-to-butter-substitution-calculator
 *   buttermilk-substitution-calculator
 *   sugar-to-honey-baking-substitution-calculator
 *   egg-substitution-amount-calculator
 *
 * Five calculators, one engine: every substitute is a table row of
 * { components × amount } plus its own adjustments, so the arithmetic lives
 * here once and each calculator supplies a distinct config, inputs, labels and
 * heading. Constants live in ./bakingSubstitutionConstants.ts.
 *
 * Every function is pure and total: hostile input (empty, negative, zero,
 * absurdly large) returns finite, displayable numbers — never NaN, Infinity or
 * undefined.
 */

import {
  BUTTER_FAT_OPTIONS,
  BUTTER_G_TO_OIL_ML_FACTOR,
  BUTTER_TO_OIL_VOLUME_FACTOR,
  DEFAULT_BUTTER_FAT_KEY,
  EGG_SUBSTITUTES,
  HONEY_LIQUID_REDUCTION_CUP_PER_CUP,
  HONEY_OVEN_DROP_F,
  HONEY_PER_CUP_SUGAR,
  HONEY_SODA_TSP_PER_CUP,
  ML_PER_CUP,
  SHORTENING_FAT_FRACTION,
  TSP_NOTCH,
  BUTTERMILK_SUBSTITUTES,
  type SubComponent,
  type Substitute,
} from "./bakingSubstitutionConstants";

/* ------------------------------------------------------------------ *
 * Guards
 * ------------------------------------------------------------------ */

/** Finite, non-negative number from user text. Empty/garbage/negative → 0. */
export function toNum(v: string | number, fallback = 0): number {
  const n = typeof v === "number" ? v : parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  return n < 0 ? 0 : n;
}

/** Division that can never return NaN or Infinity. */
export function ratio(a: number, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return 0;
  const r = a / b;
  return Number.isFinite(r) ? r : 0;
}

const clamp = (n: number, lo: number, hi: number) => (!Number.isFinite(n) ? lo : Math.min(hi, Math.max(lo, n)));

/** Upper bound for a kitchen measure. Nobody bakes with 10,000 cups. */
export const MAX_AMOUNT = 10000;

/* ------------------------------------------------------------------ *
 * Display
 * ------------------------------------------------------------------ */

/** 2 decimals, no trailing ".00" noise. */
export function trim(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return "0";
  const r = Number(n.toFixed(dec));
  return String(r);
}

export function fmt(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("en-US", {
    maximumFractionDigits: dec,
  });
}

/** Glyphs for the fractions a measuring cup is actually marked in. */
const FRACTION_GLYPH: Record<string, string> = {
  "1/2": "½",
  "1/3": "⅓",
  "2/3": "⅔",
  "1/4": "¼",
  "3/4": "¾",
  "1/6": "⅙",
  "5/6": "⅚",
  "1/8": "⅛",
  "3/8": "⅜",
  "5/8": "⅝",
  "7/8": "⅞",
};

/** Glyph for a value of 1–7 eighths, by eighths. */
const EIGHTH_GLYPH = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];

/**
 * Kitchen-friendly number: snaps to the nearest ⅛ and prints a fraction glyph
 * when it lands on one, otherwise falls back to decimals. Used for teaspoon
 * counts, where the ⅛ is the finest measure a cook reads.
 */
export function niceAmount(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return "0";
  const whole = Math.floor(n + 1e-9);
  const eighths = Math.round((n - whole) * 8);
  if (eighths === 0) return String(whole);
  if (eighths === 8) return String(whole + 1);
  return whole === 0 ? EIGHTH_GLYPH[eighths] : `${whole}${EIGHTH_GLYPH[eighths]}`;
}

/** Split a cup figure into the cups / tbsp / tsp you actually measure with. */
export function volumeParts(cups: number): { cups: number; tbsp: number; tsp: number } {
  // cups → teaspoons first (48 tsp per cup), then snapped to the nearest ⅛ tsp.
  const tsp = Math.round((toNum(cups) * 48) / TSP_NOTCH) * TSP_NOTCH;
  const c = Math.floor(tsp / 48 + 1e-9);
  let rem = tsp - c * 48;
  const tb = Math.floor(rem / 3 + 1e-9);
  rem = Math.round((rem - tb * 3) * 1000) / 1000;
  return { cups: c, tbsp: tb, tsp: rem };
}

/**
 * Read-back form of a volume, in the units a cook measures with.
 *
 * A fraction a measuring cup is marked in — whole, ½, ⅓, ⅔, ¼, ¾ — stays a cup
 * measure ("1¾ cups"), because that is what the recipe says. Everything else,
 * including ⅜ and ⅞ which no cup set carries, is broken into spoons
 * ("6 tbsp", "1 cup + 2 tbsp").
 */
export function describeVolume(cups: number): string {
  const value = toNum(cups);
  if (value === 0) return "0";
  for (const d of [1, 2, 3, 4]) {
    const scaled = value * d;
    const rounded = Math.round(scaled);
    if (rounded > 0 && Math.abs(scaled - rounded) < 1e-6) {
      const whole = Math.floor(value + 1e-9);
      const num = Math.round((value - whole) * d);
      const glyph = num === 0 ? "" : FRACTION_GLYPH[`${num}/${d}`];
      if (num === 0 || glyph) {
        return `${whole === 0 ? "" : whole}${glyph} cup${value <= 1 ? "" : "s"}`;
      }
    }
  }
  const { cups: c, tbsp: tb, tsp } = volumeParts(value);
  const parts: string[] = [];
  if (c) parts.push(`${c} cup${c === 1 ? "" : "s"}`);
  if (tb) parts.push(`${tb} tbsp`);
  if (tsp > 0) parts.push(`${niceAmount(tsp)} tsp`);
  return parts.length ? parts.join(" + ") : "0";
}

/** Cups → the other units this family reports. */
export function toCups(amount: number, unit: SubComponent["unit"]): number {
  const a = toNum(amount);
  if (unit === "cup") return a;
  if (unit === "tbsp") return a / 16;
  if (unit === "tsp") return a / 48;
  return a;
}

/** Any component measure, printed in the unit a cook reads. */
export function describeComponent(amount: number, unit: SubComponent["unit"]): string {
  if (unit === "cup" || unit === "tbsp" || unit === "tsp") return describeVolume(toCups(amount, unit));
  return `${niceAmount(amount)} ${unit}${amount === 1 ? "" : "s"}`;
}

/**
 * A range reads better in one unit on both sides: tablespoons when both ends
 * land on a spoon, otherwise the finer teaspoon measure.
 */
export function describeRange(low: number, high: number, unit: SubComponent["unit"]): string {
  if (unit === "cup" || unit === "tbsp" || unit === "tsp") {
    const lo = toCups(low, unit) * 48;
    const hi = toCups(high, unit) * 48;
    const wholeSpoons = (x: number) => Math.abs(x / 3 - Math.round(x / 3)) < 1e-6;
    if (wholeSpoons(lo) && wholeSpoons(hi)) {
      return `${niceAmount(lo / 3)} tbsp – ${niceAmount(hi / 3)} tbsp`;
    }
    return `${niceAmount(lo)} tsp – ${niceAmount(hi)} tsp`;
  }
  return `${niceAmount(low)} ${unit}s – ${niceAmount(high)} ${unit}s`;
}

/* ------------------------------------------------------------------ *
 * Generic substitution planner
 * ------------------------------------------------------------------ */

export interface PlannedComponent {
  name: string;
  amount: number;
  unit: SubComponent["unit"];
  display: string;
  note?: string;
}

export interface PlannedSubstitute {
  key: string;
  label: string;
  note: string;
  source: string;
  components: PlannedComponent[];
  /** One-line read-back of the whole method, e.g. "1 tbsp + 15 tbsp". */
  headline: string;
  /** Extra context (egg substitutes carry "best for"). */
  bestFor?: string;
}

/** Scale one substitute table by the amount being replaced. */
export function planSubstitute(sub: Substitute, amount: number, bestFor?: string): PlannedSubstitute {
  const a = toNum(amount);
  const components: PlannedComponent[] = sub.components.map((c) => {
    const low = toNum(c.perUnit) * a;
    if (c.perUnitHigh !== undefined) {
      return {
        name: c.name,
        amount: low,
        unit: c.unit,
        display: describeRange(low, toNum(c.perUnitHigh) * a, c.unit),
        note: c.note,
      };
    }
    return { name: c.name, amount: low, unit: c.unit, display: describeComponent(low, c.unit), note: c.note };
  });
  return {
    key: sub.key,
    label: sub.label,
    note: sub.note,
    source: sub.source,
    components,
    headline: components.map((c) => c.display).join("  +  "),
    bestFor,
  };
}

/** Scale a whole substitute table. */
export function planSubstitutes(subs: Substitute[], amount: number): PlannedSubstitute[] {
  return subs.map((s) => planSubstitute(s, amount));
}

/* ------------------------------------------------------------------ *
 * 1. Butter → oil
 * ------------------------------------------------------------------ */

export interface ButterToOilResult {
  /** What the user measured, normalised. */
  inputAmount: number;
  inputUnit: "cup" | "g";
  oilCups: number;
  oilMl: number;
  /** Read-back of the oil amount. */
  oilDisplay: string;
  /** The same oil amount as tablespoons, for small batches. */
  oilTbsp: number;
  /** ¾ — the published volume factor. */
  factor: number;
  butterfatKey: string;
  butterfat: number;
  /** Water the butter brought that the oil does not. */
  waterShare: number;
  warnings: string[];
}

/**
 * The published chart is a volume swap: ¾ of the butter's volume in oil. The
 * gram column (100 g → 78 ml) is that same volume swap with butter's density
 * folded in, so the two routes never disagree.
 */
export function butterToOil(amount: number, mode: "cup" | "g", butterfatKey: string): ButterToOilResult {
  const a = clamp(toNum(amount), 0, MAX_AMOUNT);
  const fat = butterfatFor(butterfatKey);
  let oilCups: number;
  let oilMl: number;
  if (mode === "g") {
    oilMl = a * BUTTER_G_TO_OIL_ML_FACTOR;
    oilCups = oilMl / ML_PER_CUP;
  } else {
    oilCups = a * BUTTER_TO_OIL_VOLUME_FACTOR;
    oilMl = oilCups * ML_PER_CUP;
  }
  const warnings: string[] = [];
  if (mode === "g" && a > 5000) warnings.push("That is an industrial batch — check the unit, grams above 5 kg is unusual at home.");
  if (mode === "cup" && a > 50) warnings.push("More than 50 cups of butter — check the amount and the unit.");
  return {
    inputAmount: a,
    inputUnit: mode,
    oilCups,
    oilMl,
    oilDisplay: describeVolume(oilCups),
    oilTbsp: oilCups * 16,
    factor: BUTTER_TO_OIL_VOLUME_FACTOR,
    butterfatKey,
    butterfat: fat,
    waterShare: 1 - fat,
    warnings,
  };
}

/** Butterfat fraction for a style key, falling back to U.S. butter. */
export function butterfatFor(key: string): number {
  const found = BUTTER_FAT_OPTIONS.find((o) => o.key === key) ?? BUTTER_FAT_OPTIONS[0];
  const fat = toNum(found.fat, 0.8);
  return clamp(fat, 0.1, 1);
}

export const DEFAULT_BUTTER_FAT = DEFAULT_BUTTER_FAT_KEY;

/* ------------------------------------------------------------------ *
 * 2. Shortening ↔ butter
 * ------------------------------------------------------------------ */

export interface FatSwapResult {
  /** "butterToShortening" replaces butter with shortening. */
  direction: "butterToShortening" | "shorteningToButter";
  inputG: number;
  outputG: number;
  butterfat: number;
  /** Fat grams on each side — always equal, which is the point of the swap. */
  fatG: number;
  /** Practical tablespoon/cup figures at the recipe's volume, for reference. */
  practicalNote: string;
  warnings: string[];
}

/**
 * Fat-equivalent swap by weight. Butter is only ~80% fat (the rest is water and
 * milk solids); shortening is all fat. Matching grams of FAT — not grams of
 * ingredient — is what keeps the pastry or cookie behaving the same.
 */
export function fatSwap(inputG: number, direction: FatSwapResult["direction"], butterfatKey: string): FatSwapResult {
  const grams = clamp(toNum(inputG), 0, MAX_AMOUNT * 1000);
  const fat = butterfatFor(butterfatKey);
  const shortening = SHORTENING_FAT_FRACTION;
  let outputG: number;
  let fatG: number;
  if (direction === "butterToShortening") {
    fatG = grams * fat;
    outputG = ratio(fatG, shortening);
  } else {
    fatG = grams * shortening;
    outputG = ratio(fatG, fat);
  }
  const warnings: string[] = [];
  if (grams > 50000) warnings.push("Over 50 kg — check the unit before you bake.");
  return {
    direction,
    inputG: grams,
    outputG,
    butterfat: fat,
    fatG,
    practicalNote:
      direction === "butterToShortening"
        ? `Most manufacturers simply say use the same measure of shortening as butter. That 1:1 measure is ${trim(
            ratio(grams, Math.max(outputG, 1e-9)),
            2,
          )}× the fat-matched figure above, because butter is about ${trim(fat * 100, 0)}% fat and shortening is 100%.`
        : `Reading the other way: the recipe's shortening equals ${trim(
            ratio(fat, shortening) * 100,
            0,
          )}% of its weight in butter, so a 1:1 spoon-for-spoon swap adds fat as well as water.`,
    warnings,
  };
}

/* ------------------------------------------------------------------ *
 * 3. Buttermilk
 * ------------------------------------------------------------------ */

export interface ButtermilkPlan {
  cups: number;
  substitutes: PlannedSubstitute[];
  primary: PlannedSubstitute;
}

export function buttermilkPlan(cups: number): ButtermilkPlan {
  const amount = clamp(toNum(cups), 0, MAX_AMOUNT);
  const substitutes = planSubstitutes(BUTTERMILK_SUBSTITUTES, amount);
  return { cups: amount, substitutes, primary: substitutes[0] };
}

/* ------------------------------------------------------------------ *
 * 4. Sugar → honey
 * ------------------------------------------------------------------ */

export interface SugarToHoneyResult {
  sugarCups: number;
  honeyCups: number;
  honeyTbsp: number;
  honeyDisplay: string;
  liquidReductionCups: number;
  liquidReductionTbsp: number;
  liquidReductionDisplay: string;
  sodaTsp: number;
  sodaDisplay: string;
  ovenFrom: number;
  ovenTo: number;
  /** True when the user gave an oven temperature worth adjusting. */
  hasOven: boolean;
  warnings: string[];
}

export function sugarToHoney(cupsSugar: number, ovenTempF: number): SugarToHoneyResult {
  const cups = clamp(toNum(cupsSugar), 0, MAX_AMOUNT);
  const oven = clamp(toNum(ovenTempF), 0, 1000);
  const honeyCups = cups * HONEY_PER_CUP_SUGAR;
  const liquidReductionCups = honeyCups * HONEY_LIQUID_REDUCTION_CUP_PER_CUP;
  const sodaTsp = honeyCups * HONEY_SODA_TSP_PER_CUP;
  const warnings: string[] = [];
  if (cups > 20) warnings.push("More than 20 cups of sugar — check the amount.");
  if (oven > 0 && oven - HONEY_OVEN_DROP_F < 225) warnings.push("The reduced setting falls below 225 °F, which is very low for a bake — consider a different recipe instead.");
  return {
    sugarCups: cups,
    honeyCups,
    honeyTbsp: honeyCups * 16,
    honeyDisplay: describeVolume(honeyCups),
    liquidReductionCups,
    liquidReductionTbsp: liquidReductionCups * 16,
    liquidReductionDisplay: describeVolume(liquidReductionCups),
    sodaTsp,
    sodaDisplay: `${niceAmount(Math.round(sodaTsp / TSP_NOTCH) * TSP_NOTCH)} tsp`,
    ovenFrom: oven,
    ovenTo: oven > HONEY_OVEN_DROP_F ? oven - HONEY_OVEN_DROP_F : 0,
    hasOven: oven > 0,
    warnings,
  };
}

/* ------------------------------------------------------------------ *
 * 5. Eggs
 * ------------------------------------------------------------------ */

export interface EggPlan {
  eggs: number;
  substitutes: PlannedSubstitute[];
}

export function eggPlan(eggs: number): EggPlan {
  const count = clamp(Math.round(toNum(eggs)), 0, MAX_AMOUNT);
  return {
    eggs: count,
    substitutes: EGG_SUBSTITUTES.map((s) => planSubstitute(s, count, s.bestFor)),
  };
}
