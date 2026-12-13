/**
 * Baker's-percentage constants — the single dated file for every number in this
 * calculator family that is not a pure formula.
 *
 * VERIFIED: 2026-10-11
 *
 * SOURCES
 *  1. Salt volume → weight: King Arthur Baking, "Ingredient Weight Chart"
 *     (kingarthurbaking.com/learn/ingredient-weight-chart, accessed 2026-10-11).
 *     Per tablespoon: table salt 18 g, Morton kosher 16 g, Diamond Crystal
 *     kosher 8 g. The per-teaspoon figures below are that tablespoon weight ÷ 3
 *     (3 tsp = 1 tbsp), so the whole salt table comes from one source and stays
 *     internally consistent. Never mix in a different brand's teaspoon figure.
 *  2. Yeast equivalents: King Arthur Baking professional reference, "Yeast"
 *     (kingarthurbaking.com/pro/reference/yeast, accessed 2026-10-11):
 *     fresh × 0.4 = active dry yeast; fresh × 0.33 = instant yeast.
 *     King Arthur's consumer blog also documents 1:1 by weight substitution of
 *     instant for active dry in home recipes — that practical shortcut is shown
 *     in the UI as a note, while the conversions use the professional factors.
 *  3. Instant dry yeast mass per teaspoon: derived from the standard
 *     7 g / 2¼ tsp packet (7 ÷ 2.25 = 3.11 g per tsp).
 *  4. Hydration / salt / yeast figures by bread style are conventional bakery
 *     percentages (flour = 100%). They are published in the UI as RANGES and
 *     are never presented as exact recommendations.
 */

export const BAKERS_PERCENT_CONSTANTS_VERIFIED = "2026-10-11";

/** Flour is always 100% in baker's percentage; every other ingredient is a % of flour weight. */
export const FLOUR_BASE_PCT = 100;

/** Grams per level teaspoon (see source 1). 3 tsp = 1 tbsp. */
export const SALT_G_PER_TEASPOON = {
  table: 6,
  mortonKosher: 16 / 3,
  diamondKosher: 8 / 3,
} as const;

/** Grams per level tablespoon (see source 1) — kept so the UI can show the source figure. */
export const SALT_G_PER_TABLESPOON = {
  table: 18,
  mortonKosher: 16,
  diamondKosher: 8,
} as const;

/** Fresh-yeast multipliers (see source 2). Convert through the fresh equivalent. */
export const YEAST_FRESH_FACTOR = {
  fresh: 1,
  activeDry: 0.4,
  instant: 0.33,
} as const;

/** Instant dry yeast grams per level teaspoon (see source 3). */
export const INSTANT_YEAST_G_PER_TEASPOON = 3.1;

/** Water is 1 g per ml at room temperature. */
export const WATER_G_PER_ML = 1;

/** Standard sourdough starter hydration, in % of the starter's flour weight. */
export const STANDARD_STARTER_HYDRATION_PCT = 100;

export interface Range {
  key: string;
  label: string;
  low: number;
  high: number;
  note: string;
}

/** Typical hydration % (of flour weight) by bread style — ranges only (see source 4). */
export const HYDRATION_STYLES: Range[] = [
  { key: "bagel", label: "Bagel / dense roll", low: 50, high: 57, note: "Stiff dough for a chewy crumb." },
  { key: "pizza", label: "Neapolitan pizza", low: 58, high: 65, note: "Handleable, opens without tearing." },
  { key: "pan", label: "Sandwich / pan loaf", low: 60, high: 68, note: "Soft, even crumb for slicing." },
  { key: "baguette", label: "Baguette", low: 65, high: 72, note: "Crisp crust, open interior." },
  { key: "boule", label: "Artisan boule", low: 68, high: 75, note: "Country-style open crumb." },
  { key: "sourdough", label: "Sourdough", low: 70, high: 80, note: "Long ferment needs slack dough." },
  { key: "ciabatta", label: "Ciabatta / focaccia", low: 75, high: 85, note: "Very slack, baked in oil or on a stone." },
];

/** Typical flour absorption ranges by flour type — ranges only (see source 4). */
export const FLOUR_ABSORPTION: Range[] = [
  { key: "tipo00", label: "Tipo 00 / pastry flour", low: 58, high: 64, note: "Low protein, fine grind." },
  { key: "allPurpose", label: "All-purpose flour", low: 60, high: 66, note: "The everyday default." },
  { key: "bread", label: "Bread flour", low: 62, high: 68, note: "Higher protein absorbs more water." },
  { key: "wholeWheat", label: "Whole wheat flour", low: 70, high: 80, note: "Bran soaks up extra water." },
  { key: "rye", label: "Rye flour", low: 75, high: 85, note: "Very thirsty, low gluten." },
];

/** Typical salt levels as a baker's percentage — ranges only (see source 4). */
export const SALT_PCT_STYLES: Range[] = [
  { key: "enriched", label: "Enriched / sweet dough", low: 1.5, high: 2.0, note: "Sugar and fat soften the salting." },
  { key: "bread", label: "Sandwich bread", low: 1.8, high: 2.2, note: "2% of flour weight is the standard." },
  { key: "sourdough", label: "Sourdough", low: 1.8, high: 2.2, note: "Salt also controls the ferment." },
  { key: "pizza", label: "Pizza dough", low: 2.0, high: 2.5, note: "A slightly saltier dough for flavour." },
  { key: "focaccia", label: "Focaccia / flatbread", low: 2.0, high: 2.8, note: "Includes finishing salt in some formulas." },
];

/** Typical instant-yeast levels as a baker's percentage — ranges only (see source 4). */
export const YEAST_PCT_STYLES: Range[] = [
  { key: "preferment", label: "Pre-ferment (poolish / biga)", low: 0.1, high: 0.3, note: "Per the pre-ferment's own flour weight." },
  { key: "coldRetard", label: "Overnight cold retard", low: 0.2, high: 0.5, note: "8–16 h in the fridge, then bake." },
  { key: "pizza24", label: "Pizza, 24 h room temp", low: 0.2, high: 0.4, note: "Slow ambient ferment." },
  { key: "noKnead", label: "No-knead, 12–18 h", low: 0.15, high: 0.3, note: "Long bulk at cool room temperature." },
  { key: "straight", label: "Straight dough, 2–3 h", low: 0.8, high: 1.2, note: "Standard same-day bread." },
  { key: "sweet", label: "Sweet / enriched dough", low: 1.5, high: 2.5, note: "Use osmotolerant yeast for high sugar." },
];
