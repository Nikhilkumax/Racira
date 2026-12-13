/**
 * Shared engine for the baker's-percentage family:
 *
 *   dough-hydration-percentage-calculator
 *   flour-weight-calculator
 *   yeast-quantity-calculator
 *   salt-to-recipe-ratio-calculator
 *   sourdough-starter-hydration-calculator
 *
 * Every function is pure and total: hostile input (empty, negative, zero,
 * absurdly large) returns finite, displayable numbers — never NaN, Infinity or
 * undefined. Constants live in ./bakersPercentConstants.ts.
 */

import {
  FLOUR_BASE_PCT,
  SALT_G_PER_TEASPOON,
  YEAST_FRESH_FACTOR,
  INSTANT_YEAST_G_PER_TEASPOON,
  HYDRATION_STYLES,
  FLOUR_ABSORPTION,
  SALT_PCT_STYLES,
  YEAST_PCT_STYLES,
  type Range,
} from "./bakersPercentConstants";

export type SaltKind = "table" | "mortonKosher" | "diamondKosher";
export type YeastKind = "fresh" | "activeDry" | "instant";

export const SALT_LABELS: Record<SaltKind, string> = {
  table: "Table salt (fine)",
  mortonKosher: "Morton kosher",
  diamondKosher: "Diamond Crystal kosher",
};

export const YEAST_LABELS: Record<YeastKind, string> = {
  fresh: "Fresh (cake) yeast",
  activeDry: "Active dry yeast",
  instant: "Instant / rapid-rise yeast",
};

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

const clamp = (n: number, lo: number, hi: number) =>
  !Number.isFinite(n) ? lo : Math.min(hi, Math.max(lo, n));

/* ------------------------------------------------------------------ *
 * Core baker's percentage
 * ------------------------------------------------------------------ */

export interface Formula {
  /** Flour weight, grams. This is 100%. */
  flourG: number;
  /** Water as a % of flour weight. */
  hydrationPct: number;
  /** Salt as a % of flour weight. */
  saltPct: number;
  /** Yeast as a % of flour weight. */
  yeastPct: number;
}

export interface Breakdown {
  flourG: number;
  waterG: number;
  saltG: number;
  yeastG: number;
  /** Flour + water + salt + yeast. */
  totalDoughG: number;
  hydrationPct: number;
  saltPct: number;
  yeastPct: number;
  /** 100 + hydration + salt + yeast — the multiplier from flour to total dough. */
  totalPct: number;
}

/** Forward direction: flour + percentages → every ingredient weight. */
export function computeBreakdown(f: Formula): Breakdown {
  const flourG = Math.max(0, toNum(f.flourG));
  const hydrationPct = clamp(toNum(f.hydrationPct), 0, 500);
  const saltPct = clamp(toNum(f.saltPct), 0, 25);
  const yeastPct = clamp(toNum(f.yeastPct), 0, 25);
  const base = toNum(FLOUR_BASE_PCT);
  const totalPct = base + hydrationPct + saltPct + yeastPct;
  return {
    flourG,
    waterG: flourG * (hydrationPct / 100),
    saltG: flourG * (saltPct / 100),
    yeastG: flourG * (yeastPct / 100),
    totalDoughG: flourG * (totalPct / 100),
    hydrationPct,
    saltPct,
    yeastPct,
    totalPct,
  };
}

/**
 * Reverse direction: "I want a 900 g dough at 70% hydration, 2% salt, 1% yeast —
 * how much flour?"
 *
 *   total = flour × (1 + hyd/100 + salt/100 + yeast/100)
 *   flour = total / (1 + hyd/100 + salt/100 + yeast/100)
 */
export function formulaFromDoughWeight(
  totalDoughG: number,
  hydrationPct: number,
  saltPct: number,
  yeastPct: number,
): Breakdown {
  const total = Math.max(0, toNum(totalDoughG));
  const hydration = clamp(toNum(hydrationPct), 0, 500);
  const salt = clamp(toNum(saltPct), 0, 25);
  const yeast = clamp(toNum(yeastPct), 0, 25);
  const multiplier = 1 + hydration / 100 + salt / 100 + yeast / 100;
  const flourG = ratio(total, multiplier);
  const b = computeBreakdown({ flourG, hydrationPct: hydration, saltPct: salt, yeastPct: yeast });
  return { ...b, totalDoughG: total };
}

/** Hydration % from a weighed dough: water ÷ flour × 100. */
export function hydrationFromWeights(waterG: number, flourG: number): number {
  return ratio(Math.max(0, toNum(waterG)), Math.max(0, toNum(flourG))) * 100;
}

/** Water needed to hit a hydration target for a given flour weight. */
export function waterForHydration(flourG: number, hydrationPct: number): number {
  return Math.max(0, toNum(flourG)) * (clamp(toNum(hydrationPct), 0, 500) / 100);
}

/** Flour implied by a weighed amount of water at a target hydration. */
export function flourForWater(waterG: number, hydrationPct: number): number {
  return ratio(Math.max(0, toNum(waterG)), clamp(toNum(hydrationPct), 0, 500) / 100);
}

export interface HydrationShift {
  /** Extra water to add to raise (or remove to lower) hydration. */
  waterDeltaG: number;
  /** Water after the change. */
  newWaterG: number;
  /** Dough weight after the change. */
  newTotalG: number;
  /** Signed hydration change, in percentage points. */
  deltaPct: number;
}

/**
 * Adjusting hydration of an already-weighed dough. Flour and every other
 * ingredient stay put; only water moves.
 */
export function shiftHydration(b: Breakdown, targetHydrationPct: number): HydrationShift {
  const target = clamp(toNum(targetHydrationPct), 0, 500);
  const newWaterG = b.flourG * (target / 100);
  const waterDeltaG = newWaterG - b.waterG;
  return {
    waterDeltaG,
    newWaterG,
    newTotalG: b.totalDoughG + waterDeltaG,
    deltaPct: target - b.hydrationPct,
  };
}

/* ------------------------------------------------------------------ *
 * Yeast
 * ------------------------------------------------------------------ */

/** g of the requested kind for every 1 g of the given kind, via the fresh equivalent. */
export function yeastFactor(from: YeastKind, to: YeastKind): number {
  const freshFactor = YEAST_FRESH_FACTOR[from] ?? 1;
  const targetFactor = YEAST_FRESH_FACTOR[to] ?? 1;
  return ratio(targetFactor, freshFactor);
}

/** Convert a yeast amount between fresh, active dry and instant. */
export function convertYeast(amountG: number, from: YeastKind, to: YeastKind): number {
  return Math.max(0, toNum(amountG)) * yeastFactor(from, to);
}

export interface YeastPlan {
  flourG: number;
  yeastPct: number;
  yeastG: number;
  kind: YeastKind;
  asInstantG: number;
  asActiveDryG: number;
  asFreshG: number;
  instantTsp: number;
  /** Grams represented by the standard 7 g / 2¼ tsp packet. */
  packets: number;
}

/** Dosage from a baker's percentage, plus the equivalents in the other two forms. */
export function yeastPlan(flourG: number, yeastPct: number, kind: YeastKind): YeastPlan {
  const flour = Math.max(0, toNum(flourG));
  const pct = clamp(toNum(yeastPct), 0, 25);
  const yeastG = flour * (pct / 100);
  const asInstantG = convertYeast(yeastG, kind, "instant");
  return {
    flourG: flour,
    yeastPct: pct,
    yeastG,
    kind,
    asInstantG,
    asActiveDryG: convertYeast(yeastG, kind, "activeDry"),
    asFreshG: convertYeast(yeastG, kind, "fresh"),
    instantTsp: ratio(asInstantG, toNum(INSTANT_YEAST_G_PER_TEASPOON, 3.1)),
    packets: ratio(yeastG, 7),
  };
}

/* ------------------------------------------------------------------ *
 * Salt
 * ------------------------------------------------------------------ */

export interface SaltPlan {
  flourG: number;
  saltPct: number;
  saltG: number;
  kind: SaltKind;
  /** Level teaspoons of the chosen salt. */
  teaspoons: number;
  tablespoons: number;
  /**
   * The same weight measured in every salt type. Salt is salt by weight — the
   * brand only changes how much space the crystals take up, so the weights are
   * identical and the volumes are not.
   */
  tspByKind: Record<SaltKind, number>;
  /** Salt as a % of finished dough weight (which is NOT the baker's %). */
  pctOfDough: number;
  doughG: number;
}

/** Salt weight from a baker's percentage, with volume and salt-type equivalents. */
export function saltPlan(
  flourG: number,
  saltPct: number,
  kind: SaltKind,
  doughG?: number,
): SaltPlan {
  const flour = Math.max(0, toNum(flourG));
  const pct = clamp(toNum(saltPct), 0, 25);
  const saltG = flour * (pct / 100);
  const total = doughG !== undefined && toNum(doughG) > 0 ? toNum(doughG) : flour;
  const teaspoons = saltTeaspoons(saltG, kind);
  return {
    flourG: flour,
    saltPct: pct,
    saltG,
    kind,
    teaspoons,
    tablespoons: teaspoons / 3,
    tspByKind: {
      table: saltTeaspoons(saltG, "table"),
      mortonKosher: saltTeaspoons(saltG, "mortonKosher"),
      diamondKosher: saltTeaspoons(saltG, "diamondKosher"),
    },
    pctOfDough: ratio(saltG, total) * 100,
    doughG: total,
  };
}

/** Level teaspoons of `kind` for a given weight of salt. */
export function saltTeaspoons(amountG: number, kind: SaltKind): number {
  const perTsp = toNum(SALT_G_PER_TEASPOON[kind], 6) || 6;
  return ratio(Math.max(0, toNum(amountG)), perTsp);
}

/* ------------------------------------------------------------------ *
 * Sourdough starter
 * ------------------------------------------------------------------ */

export interface StarterSplit {
  totalG: number;
  hydrationPct: number;
  flourG: number;
  waterG: number;
}

/** Split a weighed starter into its flour and water at a given hydration. */
export function starterSplit(totalG: number, hydrationPct: number): StarterSplit {
  const total = Math.max(0, toNum(totalG));
  const hydration = clamp(toNum(hydrationPct), 0, 500);
  const flourG = ratio(total, 1 + hydration / 100);
  return { totalG: total, hydrationPct: hydration, flourG, waterG: total - flourG };
}

export interface StarterFeed {
  /** Amount of existing starter carried over (the "seed"). */
  seedG: number;
  /** Fresh flour added. */
  flourG: number;
  /** Water added. */
  waterG: number;
  /** Seed + flour + water. */
  totalG: number;
  /** Flour + water added (everything that is not seed). */
  freshAddedG: number;
  hydrationPct: number;
  /** Parts of flour per 1 part seed, as fed. */
  ratioLabel: string;
}

/**
 * Feeding maths for a 1:N:N style refresh.
 *
 * When `targetTotalG` is given the seed is back-solved from the ratio so the
 * jar lands exactly on the target weight; otherwise the seed is taken as given
 * and the fresh flour/water scale from it.
 */
export function starterFeed(opts: {
  seedG?: number;
  targetTotalG?: number;
  /** Parts of fresh flour per 1 part of carried-over starter. */
  partsFlour: number;
  /** Starter hydration — the water parts are derived from this. */
  hydrationPct: number;
}): StarterFeed {
  const partsFlour = clamp(toNum(opts.partsFlour, 1) || 1, 0.1, 50);
  const hydrationPct = clamp(toNum(opts.hydrationPct, 100), 0, 500);
  // The water parts follow the requested hydration exactly; the caller cannot
  // ask for a 1:5:5 feed and a 65% starter at the same time.
  const partsWater = (partsFlour * hydrationPct) / 100;

  let seedG: number;
  if (opts.targetTotalG !== undefined && toNum(opts.targetTotalG) > 0) {
    // total = seed + seed×partsFlour + water(seed)
    // water(seed) = partsWater × seed, so total = seed × (1 + partsFlour + partsWater)
    seedG = ratio(toNum(opts.targetTotalG), 1 + partsFlour + partsWater);
  } else {
    seedG = Math.max(0, toNum(opts.seedG ?? 0));
  }
  const flourG = seedG * partsFlour;
  const waterG = seedG * partsWater;
  return {
    seedG,
    flourG,
    waterG,
    totalG: seedG + flourG + waterG,
    freshAddedG: flourG + waterG,
    hydrationPct,
    ratioLabel: `1 : ${trim(partsFlour)} : ${trim(partsWater)}`,
  };
}

export interface StarterConversion {
  /** Flour already in the starter — unchanged by converting hydration. */
  flourG: number;
  /** Water before the change. */
  fromWaterG: number;
  /** Water needed at the target hydration. */
  toWaterG: number;
  /** Water to add (positive) or drain off (negative). */
  waterDeltaG: number;
  /** Alternatively, flour to add while keeping the water… */
  flourToAddG: number;
  /** Weight of the starter after the change. */
  newTotalG: number;
}

/**
 * Re-hydrating a starter from one hydration to another. Either top up with
 * water (raising hydration) or work in extra flour (lowering it) — both routes
 * are returned so the UI can show the trade-off.
 */
export function convertStarterHydration(
  totalG: number,
  fromPct: number,
  toPct: number,
): StarterConversion {
  const from = starterSplit(totalG, fromPct);
  const target = clamp(toNum(toPct), 0, 500);
  const toWaterG = from.flourG * (target / 100);
  const waterDeltaG = toWaterG - from.waterG;
  // Keeping existing water and adding flour to reach the target hydration:
  // flourToAdd = water / (target/100) − flour
  const flourToAddG = target > 0 ? from.waterG / (target / 100) - from.flourG : 0;
  return {
    flourG: from.flourG,
    fromWaterG: from.waterG,
    toWaterG,
    waterDeltaG,
    flourToAddG: flourToAddG > 0 ? flourToAddG : 0,
    newTotalG: from.totalG + (waterDeltaG > 0 ? waterDeltaG : 0),
  };
}

/* ------------------------------------------------------------------ *
 * Guides
 * ------------------------------------------------------------------ */

/** Which style range contains a hydration %, if any. */
export function styleForHydration(hydrationPct: number): Range | undefined {
  const h = toNum(hydrationPct);
  return HYDRATION_STYLES.find((s) => h >= s.low && h <= s.high);
}

/** Nearest flour-absorption range for a hydration target. */
export function flourRangeFor(key: string): Range | undefined {
  return FLOUR_ABSORPTION.find((f) => f.key === key);
}

export function saltStyleFor(pct: number): Range | undefined {
  const p = toNum(pct);
  return SALT_PCT_STYLES.find((s) => p >= s.low && p <= s.high);
}

export function yeastStyleFor(pct: number): Range | undefined {
  const p = toNum(pct);
  return YEAST_PCT_STYLES.find((s) => p >= s.low && p <= s.high);
}

/** Display helper: 2 decimals, but no trailing ".00" noise. */
export function trim(n: number, dec = 2): string {
  if (!Number.isFinite(n)) return "0";
  const r = Number(n.toFixed(dec));
  return String(r);
}
