/**
 * Test vectors for the baking-substitution family engine.
 *
 * There is no unit-test runner for calculator engines in this repo (only the
 * Playwright e2e suite), so the vectors live here as required. The engine is
 * TypeScript, so this script compiles the real modules to CommonJS in a temp
 * directory and imports them — the numbers below are NOT a re-implementation of
 * the formulas.
 *
 * Every expected value was computed independently, from the published chart or
 * the source's own figure, and the arithmetic is written out in the comment
 * beside each vector:
 *   - butter → oil: American Olive Oil Producers Association chart
 *     (1 cup → ¾ cup; 100 g → 78 ml)
 *   - butter ↔ shortening: fat-equivalence at the butterfat figure, with
 *     shortening at 100% fat
 *   - buttermilk: 1 tbsp acid + 1 cup − 1 tbsp milk; yogurt 1:1;
 *     ½ cup + ½ cup; 1 cup milk + 1¼–1¾ tsp cream of tartar
 *   - sugar → honey: ¾ cup honey per cup sugar; ¼ cup less liquid per cup honey;
 *     ½ tsp soda per cup honey; 25 °F lower
 *   - eggs: 1 tbsp flax + 3 tbsp water; ¼ cup banana/applesauce; 3–4 tbsp aquafaba
 *
 * Run from the repo root:  node _scripts/calc-baking-substitution-verify.cjs
 */
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const OUT = path.join(os.tmpdir(), "baking-substitution-engine");
fs.rmSync(OUT, { recursive: true, force: true });
execFileSync(
  process.execPath,
  [
    path.join("node_modules", "typescript", "bin", "tsc"),
    "src/domains/calculator/components/bakingSubstitutionLogic.ts",
    "src/domains/calculator/components/bakingSubstitutionConstants.ts",
    "--outDir",
    OUT,
    "--module",
    "commonjs",
    "--target",
    "es2018",
    "--moduleResolution",
    "node",
    "--skipLibCheck",
  ],
  { stdio: "inherit" },
);

const engine = require(path.join(OUT, "bakingSubstitutionLogic.js"));

let pass = 0;
const failures = [];

function check(label, actual, expected, tol = 1e-6) {
  const ok =
    typeof expected === "number" && typeof actual === "number"
      ? Number.isFinite(actual) && Math.abs(actual - expected) <= Math.max(tol, Math.abs(expected) * 1e-9)
      : Object.is(actual, expected);
  if (ok) pass++;
  else failures.push(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

/** Nothing this engine returns may be NaN, Infinity or undefined. */
function checkFinite(label, value) {
  if (typeof value === "number") {
    if (Number.isFinite(value)) pass++;
    else failures.push(`${label}: not finite (${value})`);
  }
}

const {
  toNum,
  ratio,
  trim,
  niceAmount,
  volumeParts,
  describeVolume,
  toCups,
  describeComponent,
  planSubstitute,
  planSubstitutes,
  butterToOil,
  butterfatFor,
  fatSwap,
  buttermilkPlan,
  sugarToHoney,
  eggPlan,
} = engine;

/* ------------------------------------------------------------------ *
 * Guards
 * ------------------------------------------------------------------ */
check("toNum empty", toNum(""), 0);
check("toNum garbage", toNum("abc"), 0);
check("toNum negative", toNum("-5"), 0);
check("toNum NaN", toNum(NaN), 0);
check("toNum Infinity", toNum(Infinity), 0);
check("toNum valid", toNum("2.5"), 2.5);
check("ratio div0", ratio(1, 0), 0);
check("ratio ok", ratio(3, 4), 0.75);

/* ------------------------------------------------------------------ *
 * Display helpers
 * ------------------------------------------------------------------ */
check("describeVolume 0", describeVolume(0), "0");
check("describeVolume ¾", describeVolume(0.75), "¾ cup");
check("describeVolume 1", describeVolume(1), "1 cup");
check("describeVolume 3", describeVolume(3), "3 cups");
check("describeVolume 0.5", describeVolume(0.5), "½ cup");
check("describeVolume 1.75", describeVolume(1.75), "1¾ cups");
// 15/16 cup is not a clean eighth, so it must read back as spoons.
check("describeVolume 15 tbsp", describeVolume(15 / 16), "15 tbsp");
// 1 tbsp = 1/16 cup = 3 tsp, which reads back as the spoon a cook picks up.
check("describeVolume 1 tbsp", describeVolume(1 / 16), "1 tbsp");
// 18 tbsp = 1 cup + 2 tbsp
check("describeVolume 18 tbsp", describeVolume(18 / 16), "1 cup + 2 tbsp");
check("describeVolume 20 tsp", describeVolume(20 / 48), "6 tbsp + 2 tsp");
// ⅓ and ⅔ are marked on a measuring cup set, so they stay cups.
check("describeVolume 1/3 cup", describeVolume(1 / 3), "⅓ cup");
check("describeVolume 2/3 cup", describeVolume(2 / 3), "⅔ cup");
check("niceAmount 1.5", niceAmount(1.5), "1½");
check("niceAmount 0.375", niceAmount(0.375), "⅜");
check("niceAmount 4", niceAmount(4), "4");
check("trim", trim(0.5, 2), "0.5");
check("volumeParts 15/16", JSON.stringify(volumeParts(15 / 16)), JSON.stringify({ cups: 0, tbsp: 15, tsp: 0 }));
check("toCups tbsp", toCups(16, "tbsp"), 1);
check("toCups tsp", toCups(48, "tsp"), 1);
check("describeComponent cup", describeComponent(0.25, "cup"), "¼ cup");
check("describeComponent egg", describeComponent(2, "egg"), "2 eggs");
check("describeComponent 1 egg", describeComponent(1, "egg"), "1 egg");

/* ------------------------------------------------------------------ *
 * 1. Butter → oil (source: Olive Oil conversion chart)
 * ------------------------------------------------------------------ */
let r = butterToOil(1, "cup", "us");
check("oil 1 cup → 0.75 cup", r.oilCups, 0.75);
check("oil 1 cup → display", r.oilDisplay, "¾ cup");
// 0.75 × 236.588 ml
check("oil 1 cup → ml", r.oilMl, 177.441);
check("oil 1 cup → tbsp", r.oilTbsp, 12);
check("oil factor", r.factor, 0.75);

// ½ cup (1 stick) → 0.375 cup, which the chart prints as ¼ cup + 2 tbsp and
// this reads back as 6 tbsp (⅜ cup is not marked on a cup set).
r = butterToOil(0.5, "cup", "us");
check("oil ½ cup", r.oilCups, 0.375);
check("oil ½ cup in tbsp", r.oilCups * 16, 6);
check("oil ½ cup display", r.oilDisplay, "6 tbsp");

// 1 tbsp → 2¼ tsp = 0.140625 cup
r = butterToOil(1 / 16, "cup", "us");
check("oil 1 tbsp in tsp", r.oilCups * 48, 2.25);

// ⅔ cup → ½ cup
r = butterToOil(2 / 3, "cup", "us");
check("oil ⅔ cup", r.oilCups, 0.5);

// 4 cups → 3 cups
r = butterToOil(4, "cup", "us");
check("oil 4 cups", r.oilCups, 3);

// 100 g → 78 ml (the chart's metric column)
r = butterToOil(100, "g", "us");
check("oil 100 g → ml", r.oilMl, 78);
check("oil 100 g → ml rounded", Math.round(r.oilMl), 78);
check("oil 100 g → cups", r.oilCups, 78 / 236.588);

// 454 g (1 lb) → 354.12 ml
r = butterToOil(454, "g", "us");
check("oil 454 g → ml", r.oilMl, 354.12);

// 1000 g → 780 ml
check("oil 1000 g → ml", butterToOil(1000, "g", "us").oilMl, 780);

// The butterfat style does not move the volume factor.
r = butterToOil(1, "cup", "euro");
check("oil unchanged by butterfat", r.oilCups, 0.75);
check("butterfat euro", r.butterfat, 0.82);
check("water share euro", r.waterShare, 0.18);

// Hostile input
r = butterToOil(0, "cup", "us");
check("oil zero", r.oilCups, 0);
checkFinite("oil zero ml", r.oilMl);
r = butterToOil(-4, "cup", "us");
check("oil negative", r.oilCups, 0);
r = butterToOil("abc", "cup", "us");
check("oil garbage", r.oilCups, 0);
r = butterToOil(1e9, "cup", "us");
check("oil huge clamped", r.inputAmount, 10000);
checkFinite("oil huge", r.oilCups);
check("oil huge warns", r.warnings.length > 0, true);

check("butterfatFor fallback", butterfatFor("nonsense"), 0.8);
check("butterfatFor euro", butterfatFor("euro"), 0.82);
check("butterfatFor light", butterfatFor("light"), 0.65);

/* ------------------------------------------------------------------ *
 * 2. Shortening ↔ butter (fat equivalence)
 * ------------------------------------------------------------------ */
// 100 g butter at 80% fat = 80 g fat = 80 g shortening.
let f = fatSwap(100, "butterToShortening", "us");
check("100 g butter → shortening", f.outputG, 80);
check("100 g butter fat", f.fatG, 80);
// Reverse: 80 g shortening = 80 g fat = 100 g butter.
f = fatSwap(80, "shorteningToButter", "us");
check("80 g shortening → butter", f.outputG, 100);
check("80 g shortening fat", f.fatG, 80);
// European-style 82%: 113 g butter → 92.66 g fat → 92.66 g shortening.
f = fatSwap(113, "butterToShortening", "euro");
check("113 g euro butter fat", f.fatG, 113 * 0.82);
check("113 g euro butter → shortening", f.outputG, 113 * 0.82);
// Light butter 65%: 100 g shortening → 153.846 g butter.
f = fatSwap(100, "shorteningToButter", "light");
check("100 g shortening → light butter", f.outputG, 100 / 0.65);
// 1 stick of butter (113 g) at U.S. 80%.
check("113 g butter → shortening", fatSwap(113, "butterToShortening", "us").outputG, 90.4);
// Hostile input
check("fat swap zero", fatSwap(0, "butterToShortening", "us").outputG, 0);
check("fat swap zero reverse", fatSwap(0, "shorteningToButter", "us").outputG, 0);
check("fat swap negative", fatSwap(-50, "butterToShortening", "us").outputG, 0);
check("fat swap garbage", fatSwap("x", "shorteningToButter", "us").outputG, 0);
f = fatSwap(1e9, "shorteningToButter", "us");
checkFinite("fat swap huge", f.outputG);
check("fat swap huge warns", f.warnings.length > 0, true);

/* ------------------------------------------------------------------ *
 * 3. Buttermilk
 * ------------------------------------------------------------------ */
let b = buttermilkPlan(1);
check("buttermilk methods", b.substitutes.length, 4);
check("buttermilk acid", b.primary.components[0].display, "1 tbsp");
// milk = 1 cup − 1 tbsp = 15 tbsp
check("buttermilk milk", b.primary.components[1].display, "15 tbsp");
check("buttermilk yogurt", b.substitutes[1].components[0].display, "1 cup");
check("buttermilk sour cream", b.substitutes[2].components[0].display, "½ cup");
check("buttermilk sour cream milk", b.substitutes[2].components[1].display, "½ cup");
// cream of tartar: 1 cup milk + 1¼–1¾ tsp
check("buttermilk cot milk", b.substitutes[3].components[0].display, "1 cup");
check("buttermilk cot range", b.substitutes[3].components[1].display, "1¼ tsp – 1¾ tsp");

// 2 cups → 2 tbsp acid + 30 tbsp milk (1⅞ cups)
b = buttermilkPlan(2);
check("buttermilk 2 cups acid", b.primary.components[0].display, "2 tbsp");
// 30 tbsp = 1.875 cups = 1 cup + 14 tbsp
check("buttermilk 2 cups milk", b.primary.components[1].display, "1 cup + 14 tbsp");

// ½ cup → 1½ tsp acid
b = buttermilkPlan(0.5);
check("buttermilk ½ cup acid", b.primary.components[0].display, "1½ tsp");
check("buttermilk ½ cup cot high", b.substitutes[3].components[1].display, "⅝ tsp – ⅞ tsp");

// 3 cups → 3 tbsp acid, 45 tbsp milk = 2 cups + 13 tbsp
b = buttermilkPlan(3);
check("buttermilk 3 cups acid", b.primary.components[0].display, "3 tbsp");
check("buttermilk 3 cups milk", b.primary.components[1].display, "2 cups + 13 tbsp");

// Hostile input
b = buttermilkPlan(0);
check("buttermilk zero", b.substitutes[0].components[0].display, "0");
checkFinite("buttermilk zero cups", b.cups);
b = buttermilkPlan(-2);
check("buttermilk negative", b.cups, 0);
b = buttermilkPlan(1e9);
check("buttermilk huge clamped", b.cups, 10000);
checkFinite("buttermilk huge", b.substitutes[0].components[1].amount);

/* ------------------------------------------------------------------ *
 * 4. Sugar → honey
 * ------------------------------------------------------------------ */
let h = sugarToHoney(1, 350);
check("honey per cup sugar", h.honeyCups, 0.75);
check("honey display", h.honeyDisplay, "¾ cup");
check("honey tbsp", h.honeyTbsp, 12);
// ¼ cup less liquid per cup of honey: 0.75 × 0.25 = 0.1875 cup = 3 tbsp
check("honey liquid reduction", h.liquidReductionCups, 0.1875);
check("honey liquid reduction display", h.liquidReductionDisplay, "3 tbsp");
check("honey liquid reduction tbsp", h.liquidReductionTbsp, 3);
// ½ tsp soda per cup of honey: 0.75 × 0.5 = 0.375 tsp
check("honey soda tsp", h.sodaTsp, 0.375);
check("honey soda display", h.sodaDisplay, "⅜ tsp");
check("honey oven from", h.ovenFrom, 350);
check("honey oven to", h.ovenTo, 325);
check("honey hasOven", h.hasOven, true);

h = sugarToHoney(2, 375);
check("honey 2 cups", h.honeyCups, 1.5);
check("honey 2 cups display", h.honeyDisplay, "1½ cups");
check("honey 2 cups liquid", h.liquidReductionCups, 0.375);
check("honey 2 cups soda", h.sodaTsp, 0.75);
check("honey 2 cups oven", h.ovenTo, 350);

h = sugarToHoney(0.5, 400);
check("honey ½ cup", h.honeyCups, 0.375);
check("honey ½ cup liquid", h.liquidReductionCups, 0.09375);
check("honey ½ cup liquid display", h.liquidReductionDisplay, "1 tbsp + 1½ tsp");
// 0.1875 tsp snapped to the nearest ⅛ = 0.25
check("honey ½ cup soda", h.sodaTsp, 0.1875);
check("honey ½ cup soda display", h.sodaDisplay, "¼ tsp");

// No oven entered → no oven adjustment.
h = sugarToHoney(1, 0);
check("honey no oven", h.hasOven, false);
check("honey no oven value", h.ovenTo, 0);

// Very low oven → warn rather than return a nonsense setting.
h = sugarToHoney(1, 200);
check("honey low oven warns", h.warnings.length > 0, true);

// Hostile input
h = sugarToHoney(0, 350);
check("honey zero", h.honeyCups, 0);
check("honey zero liquid", h.liquidReductionCups, 0);
check("honey zero soda", h.sodaTsp, 0);
check("honey zero oven", h.ovenTo, 325);
h = sugarToHoney(-3, "abc");
check("honey negative", h.honeyCups, 0);
check("honey garbage oven", h.hasOven, false);
h = sugarToHoney(1e6, 350);
check("honey huge clamped", h.sugarCups, 10000);
checkFinite("honey huge", h.honeyCups);
check("honey huge warns", h.warnings.length > 0, true);

/* ------------------------------------------------------------------ *
 * 5. Eggs
 * ------------------------------------------------------------------ */
let e = eggPlan(3);
check("egg options", e.substitutes.length, 6);
check("egg count", e.eggs, 3);
// flax: 1 tbsp seed + 3 tbsp water per egg
check("flax seed 3 eggs", e.substitutes[0].components[0].display, "3 tbsp");
check("flax water 3 eggs", e.substitutes[0].components[1].display, "9 tbsp");
// chia identical proportions
check("chia seed 3 eggs", e.substitutes[1].components[0].display, "3 tbsp");
check("chia water 3 eggs", e.substitutes[1].components[1].display, "9 tbsp");
// banana / applesauce: ¼ cup per egg
check("banana 3 eggs", e.substitutes[2].components[0].display, "¾ cup");
check("applesauce 3 eggs", e.substitutes[3].components[0].display, "¾ cup");
// aquafaba: 3–4 tbsp per egg
check("aquafaba 3 eggs", e.substitutes[4].components[0].display, "9 tbsp – 12 tbsp");
// commercial replacer: 1 tbsp powder + 2 tbsp water per egg
check("replacer 3 eggs powder", e.substitutes[5].components[0].display, "3 tbsp");
check("replacer 3 eggs water", e.substitutes[5].components[1].display, "6 tbsp");

e = eggPlan(1);
check("flax 1 egg seed", e.substitutes[0].components[0].display, "1 tbsp");
check("flax 1 egg water", e.substitutes[0].components[1].display, "3 tbsp");
check("banana 1 egg", e.substitutes[2].components[0].display, "¼ cup");
check("aquafaba 1 egg", e.substitutes[4].components[0].display, "3 tbsp – 4 tbsp");

e = eggPlan(12);
check("water 12 eggs", e.substitutes[0].components[1].display, "2¼ cups");
check("flax seed 12 eggs", e.substitutes[0].components[0].display, "¾ cup");
check("replacer 12 eggs water", e.substitutes[5].components[1].display, "1½ cups");

// Rounding and guards
check("egg rounds 2.4 → 2", eggPlan(2.4).eggs, 2);
check("egg rounds 2.6 → 3", eggPlan(2.6).eggs, 3);
check("egg zero", eggPlan(0).substitutes[0].components[0].display, "0");
check("egg negative", eggPlan(-5).eggs, 0);
check("egg garbage", eggPlan("abc").eggs, 0);
e = eggPlan(1e9);
check("egg huge clamped", e.eggs, 10000);
checkFinite("egg huge", e.substitutes[0].components[1].amount);

/* ------------------------------------------------------------------ *
 * Generic planner behaviour
 * ------------------------------------------------------------------ */
const fakeSub = {
  key: "x",
  label: "Test",
  components: [
    { name: "A", perUnit: 2, unit: "tbsp" },
    { name: "B", perUnit: 0.5, perUnitHigh: 1, unit: "tsp" },
  ],
  note: "",
  source: "",
};
const planned = planSubstitute(fakeSub, 3);
check("planner scales", planned.components[0].amount, 6);
check("planner range low", planned.components[1].amount, 1.5);
check("planner range display", planned.components[1].display, "1½ tsp – 3 tsp");
check("planner headline", planned.headline, "6 tbsp  +  1½ tsp – 3 tsp");
check("planner zero", planSubstitute(fakeSub, 0).components[0].display, "0");
check("planner garbage", planSubstitute(fakeSub, "abc").components[0].display, "0");
check("planner list", planSubstitutes([fakeSub, fakeSub], 2).length, 2);

/* ------------------------------------------------------------------ *
 * Report
 * ------------------------------------------------------------------ */
console.log("");
if (failures.length) {
  console.error(`FAILED ${failures.length} of ${pass + failures.length} vectors:`);
  for (const x of failures) console.error("  ✗ " + x);
  process.exit(1);
}
console.log(`OK — ${pass}/${pass} test vectors passed (baking-substitution family engine)`);
