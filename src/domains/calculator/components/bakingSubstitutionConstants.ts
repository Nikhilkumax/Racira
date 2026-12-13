/**
 * Baking-substitution constants — the single dated file for every number in this
 * calculator family that is not a pure formula.
 *
 * VERIFIED: 2026-10-11
 *
 * SOURCES (each figure below was read on the page named, on 2026-10-11)
 *  1. Butter → oil: American Olive Oil Producers Association, "Butter to Olive
 *     Oil Conversion Chart" (aboutoliveoil.org/butter-to-olive-oil-conversion-chart).
 *     Chart read directly: 1 tsp butter → ¾ tsp oil; 1 tbsp → 2¼ tsp; ¼ cup →
 *     3 tbsp; ½ cup → ¼ cup + 2 tbsp; ⅔ cup → ½ cup; ¾ cup → ½ cup + 1 tbsp;
 *     1 cup (2 sticks) → ¾ cup. Metric table: 100 g butter → 78 ml oil,
 *     200 g → 156 ml, 500 g → 390 ml, 1000 g → 780 ml. So the volume factor is
 *     exactly ¾ and the gram route is 0.78 ml of oil per gram of butter — the
 *     chart's own rounded figure, which it derives from 0.75 × butter volume.
 *  2. Butter ↔ shortening composition: U.S. butter must be "not less than 80 per
 *     centum by weight of milk fat" (U.S. butter grade standard, quoted on a
 *     loaded review: pmc.ncbi.nlm.nih.gov/articles/PMC9322247/). King Arthur
 *     Baking's shortening-vs-butter article (typical U.S. butter "about 80%
 *     butterfat, plus 18% water and 1% to 2% milk solids") — seen only as a
 *     search snippet, so the 80% figure is used only because the USDA standard
 *     states the same floor independently. Vegetable shortening is 100% fat and
 *     0% water (USDA Standard Reference, "Shortening, composite, household,
 *     vegetable": 12.796 g fat and 0.00 g water in a 12.8 g tablespoon).
 *  3. Shortening ↔ butter volume swap: Crisco FAQ ("1 cup Crisco shortening = 1
 *     cup butter or margarine") and Land O'Lakes "Butter vs. Shortening in
 *     Baking" ("one-to-one swap") — both search snippets only, so the UI presents
 *     this as the manufacturers' stated practice, NOT as a fat-equivalent result,
 *     and the arithmetic in the calculator is the composition-based one from
 *     source 2.
 *  4. Buttermilk substitutes, per 1 cup buttermilk: Colorado State University
 *     Extension "Ingredient Substitutions" (extension.colostate.edu/resource/
 *     ingredient-substitutions/, page loaded): 1 tbsp vinegar or lemon juice in
 *     "1 cup minus 1 Tbsp sweet milk", let stand 5 minutes; "1 cup yogurt
 *     (plain)"; and "1 cup sweet milk plus 1¼–1¾ tsp cream of tartar". The ½ cup
 *     sour cream or whole-milk yogurt + ½ cup milk route is from the loaded
 *     Sally's Baking page (sallysbakingaddiction.com/buttermilk-substitute/),
 *     which also confirms the 2 tsp–1 tbsp acid range and the 5-minute stand.
 *     Bob's Red Mill (loaded) confirms plain yogurt "in a 1-to-1 ratio".
 *  5. Sugar → honey, per 1 cup of sugar replaced: ¾ cup honey (Taste of Home,
 *     "How to Substitute Honey for Sugar", page loaded: "the rule of thumb is
 *     3/4 cup honey for every cup of sugar"). Kansas State University Research
 *     and Extension, "Honey as a Sugar Substitute" (k-state.edu, page loaded):
 *     reduce other liquids by ¼ cup per cup of honey; add ½ tsp baking soda per
 *     cup of honey because "honey is acidic (pH 3.70-4.20)"; drop the oven by
 *     25 degrees. Original sources cited on that page: UC Food Safety and
 *     bit.ly/2El7NVb.
 *  6. Egg substitutes, per 1 large egg: Oregon State University Extension Food
 *     Hero, "No Eggs, No Problem – Cooking Substitutes" (foodhero.org, page
 *     loaded): "mix 1 Tablespoon flax meal with 3 Tablespoons water" and let sit
 *     5–10 minutes; whole chia seeds "in the same way… same proportions";
 *     "For each egg, use ¼ cup mashed very ripe banana or unsweetened applesauce";
 *     aquafaba "3 to 4 Tablespoons of the liquid drained from a can of garbanzo
 *     beans". Bob's Red Mill Gluten Free Egg Replacer (page loaded): "To Replace
 *     One Whole Egg: 1 Tbsp Gluten Free Egg Replacer 2 Tbsp Water", rest 1 minute.
 *     (Bob's Vegetarian Egg Replacer uses 1 tbsp + 3 tbsp water — the two
 *     products differ, so the UI names the product it describes.)
 *  7. Cup / spoon volumes are U.S. customary: 1 cup = 16 tbsp = 48 tsp =
 *     236.588 ml, 1 tbsp = 3 tsp = 14.787 ml.
 */

export const BAKING_SUBSTITUTION_CONSTANTS_VERIFIED = "2026-10-11";

/* ------------------------------------------------------------------ *
 * Volume — U.S. customary (source 7)
 * ------------------------------------------------------------------ */

export const ML_PER_CUP = 236.588;
export const ML_PER_TABLESPOON = 14.787;
export const SPOONS_PER_CUP = { cup: 1, tbsp: 16, tsp: 48 } as const;
/** Baking spoon measures are read to the nearest ⅛ teaspoon. */
export const TSP_NOTCH = 1 / 8;

/* ------------------------------------------------------------------ *
 * Butter → oil (source 1)
 * ------------------------------------------------------------------ */

/** 1 cup butter → ¾ cup oil. The ¼ shortfall is the butter's water. */
export const BUTTER_TO_OIL_VOLUME_FACTOR = 0.75;
/** 100 g butter → 78 ml oil (the chart's metric column). */
export const BUTTER_G_TO_OIL_ML_FACTOR = 0.78;

/* ------------------------------------------------------------------ *
 * Butter ↔ shortening (sources 2 and 3)
 * ------------------------------------------------------------------ */

export interface FatOption {
  key: string;
  label: string;
  /** Share of the fat that is actual fat, 0–1. */
  fat: number;
  note: string;
}

/** Butterfat by style. The 80% figure is the U.S. grade-standard floor. */
export const BUTTER_FAT_OPTIONS: FatOption[] = [
  { key: "us", label: "U.S. stick butter", fat: 0.8, note: "The U.S. grade standard: not less than 80% milkfat." },
  { key: "euro", label: "European-style butter", fat: 0.82, note: "Higher milkfat, less water, sold as 82%." },
  { key: "light", label: "Light / spreadable butter", fat: 0.65, note: "Blended with oil and water — swap by the label's fat figure." },
];

export const DEFAULT_BUTTER_FAT_KEY = "us";

/** Vegetable shortening is all fat, no water (source 2). */
export const SHORTENING_FAT_FRACTION = 1;

/** Manufacturers' stated volume practice — see source 3 for why it is separate. */
export const SHORTENING_RECIPE_VOLUME_SWAP = 1;

/* ------------------------------------------------------------------ *
 * Buttermilk substitutes (source 4)
 * ------------------------------------------------------------------ */

export interface SubComponent {
  /** What you add. */
  name: string;
  /** Amount per 1 unit of the ingredient being replaced (per cup, or per egg). */
  perUnit: number;
  /** Upper bound when the source gives a range. */
  perUnitHigh?: number;
  unit: "cup" | "tbsp" | "tsp" | "egg";
  note?: string;
}

export interface Substitute {
  key: string;
  label: string;
  components: SubComponent[];
  /** Practical direction the amount alone does not convey. */
  note: string;
  source: string;
}

/** Every method is stated per 1 cup of buttermilk. */
export const BUTTERMILK_SUBSTITUTES: Substitute[] = [
  {
    key: "acid",
    label: "Lemon juice or vinegar + milk",
    components: [
      { name: "Lemon juice or white vinegar", perUnit: 1, unit: "tbsp" },
      {
        name: "Milk",
        perUnit: 15,
        unit: "tbsp",
        note: "1 cup minus the 1 tbsp of acid — measure the milk short, then top up with acid.",
      },
    ],
    note: "Stir and let stand 5 minutes so the milk thickens and sours slightly. Use it as soon as it is ready — it does not keep.",
    source: "Colorado State University Extension, Ingredient Substitutions (1 cup minus 1 tbsp milk + 1 tbsp acid, 5 min)",
  },
  {
    key: "yogurt",
    label: "Plain yogurt",
    components: [{ name: "Plain yogurt", perUnit: 1, unit: "cup" }],
    note: "Straight 1:1 swap. Thin thick yogurt with a splash of milk if the recipe needs a pourable buttermilk.",
    source: "Colorado State University Extension; Bob's Red Mill (1:1 ratio)",
  },
  {
    key: "sourcream",
    label: "Sour cream (or yogurt) thinned with milk",
    components: [
      { name: "Full-fat sour cream or whole-milk yogurt", perUnit: 0.5, unit: "cup" },
      { name: "Whole milk", perUnit: 0.5, unit: "cup" },
    ],
    note: "Whisk the two together until smooth. This is the richest swap — expect a slightly denser crumb in cakes.",
    source: "Sally's Baking, Buttermilk Substitute (½ cup + ½ cup per cup)",
  },
  {
    key: "creamoftartar",
    label: "Cream of tartar + milk",
    components: [
      { name: "Milk", perUnit: 1, unit: "cup" },
      { name: "Cream of tartar", perUnit: 1.25, perUnitHigh: 1.75, unit: "tsp" },
    ],
    note: "Good when you have no lemon juice, vinegar or yogurt. The acid is added dry, so whisk it into the milk thoroughly.",
    source: "Colorado State University Extension (1 cup milk + 1¼–1¾ tsp cream of tartar)",
  },
];

/* ------------------------------------------------------------------ *
 * Sugar → honey (source 5)
 * ------------------------------------------------------------------ */

/** Honey is sweeter, so ¾ cup replaces 1 cup of sugar. */
export const HONEY_PER_CUP_SUGAR = 0.75;
/** Cut the recipe's other liquid by this much for every cup of honey used. */
export const HONEY_LIQUID_REDUCTION_CUP_PER_CUP = 0.25;
/** Honey is acidic (pH 3.70–4.20), so this much soda neutralises each cup of it. */
export const HONEY_SODA_TSP_PER_CUP = 0.5;
/** Honey browns and burns sooner — drop the oven setting by this many degrees. */
export const HONEY_OVEN_DROP_F = 25;

/* ------------------------------------------------------------------ *
 * Egg substitutes (source 6)
 * ------------------------------------------------------------------ */

export interface EggSubstitute extends Substitute {
  /** What the swap does well, and where it fails. */
  bestFor: string;
}

/** Every method is stated per 1 large egg. */
export const EGG_SUBSTITUTES: EggSubstitute[] = [
  {
    key: "flax",
    label: "Ground flaxseed + water",
    components: [
      { name: "Ground flaxseed (flax meal)", perUnit: 1, unit: "tbsp" },
      { name: "Water", perUnit: 3, unit: "tbsp" },
    ],
    note: "Whisk and let it gel for 5–10 minutes before it goes in.",
    bestFor: "Binding in pancakes, muffins, quick breads and cookies.",
    source: "Oregon State University Extension Food Hero (1 tbsp flax meal + 3 tbsp water)",
  },
  {
    key: "chia",
    label: "Chia seed + water",
    components: [
      { name: "Whole chia seed", perUnit: 1, unit: "tbsp" },
      { name: "Water", perUnit: 3, unit: "tbsp" },
    ],
    note: "Same proportions and gel time as flax. Expect visible specks in the crumb.",
    bestFor: "Binding, in sturdier bakes.",
    source: "Oregon State University Extension Food Hero (same proportions as flax)",
  },
  {
    key: "banana",
    label: "Mashed banana",
    components: [{ name: "Very ripe mashed banana", perUnit: 0.25, unit: "cup" }],
    note: "Adds sweetness and moisture, so it can push a recipe away from crisp.",
    bestFor: "Banana bread, muffins, brownies.",
    source: "Oregon State University Extension Food Hero (¼ cup per egg)",
  },
  {
    key: "applesauce",
    label: "Unsweetened applesauce",
    components: [{ name: "Unsweetened applesauce", perUnit: 0.25, unit: "cup" }],
    note: "Neutral-tasting but wet — reduce the recipe's other liquid a little.",
    bestFor: "Moist, dense bakes and quick breads.",
    source: "Oregon State University Extension Food Hero (¼ cup per egg)",
  },
  {
    key: "aquafaba",
    label: "Aquafaba (chickpea liquid)",
    components: [{ name: "Aquafaba", perUnit: 3, perUnitHigh: 4, unit: "tbsp" }],
    note: "The only swap here that whips, so it is the one to use when the recipe needs air.",
    bestFor: "Meringues, macarons, marshmallows, mousses, soufflés — not strong binding.",
    source: "Oregon State University Extension Food Hero (3–4 tbsp per egg)",
  },
  {
    key: "replacer",
    label: "Commercial egg replacer",
    components: [
      { name: "Gluten-free egg replacer powder", perUnit: 1, unit: "tbsp" },
      { name: "Water", perUnit: 2, unit: "tbsp" },
    ],
    note: "Mix and let it thicken for 1 minute. Bob's vegetarian replacer uses 3 tbsp water per tablespoon of powder instead — follow the tub.",
    bestFor: "Cakes, cookies, muffins, pancakes, quick breads.",
    source: "Bob's Red Mill, Gluten Free Egg Replacer instructions (1 tbsp powder + 2 tbsp water)",
  },
];
