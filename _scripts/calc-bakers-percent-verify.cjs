/**
 * Test vectors for the baker's-percentage family engine.
 *
 * There is no unit-test runner for calculator engines in this repo (only the
 * Playwright e2e suite), so the vectors live here as required. The engine is
 * TypeScript, so this script compiles the two engine modules to CommonJS in a
 * temp directory and imports the real code — the numbers below are NOT a
 * re-implementation of the formulas.
 *
 * Every expected value was computed independently:
 *   - hydration / reverse-baker's-% / starter maths: hand arithmetic, shown as
 *     a comment next to each vector
 *   - salt grams per teaspoon: King Arthur ingredient weight chart (1 tbsp
 *     table 18 g, Morton kosher 16 g, Diamond Crystal 8 g; ÷3 for a teaspoon)
 *   - yeast fresh:active:instant: King Arthur professional reference
 *     (fresh × 0.4 = active dry, fresh × 0.33 = instant)
 *   - instant yeast 3.1 g/tsp: the standard 7 g / 2¼ tsp packet
 *
 * Run from the repo root:  node _scripts/calc-bakers-percent-verify.cjs
 */
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const OUT = path.join(os.tmpdir(), "bakers-percent-engine");
fs.rmSync(OUT, { recursive: true, force: true });
execFileSync(
  process.execPath,
  [
    path.join("node_modules", "typescript", "bin", "tsc"),
    "src/domains/calculator/components/bakersPercentLogic.ts",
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

const engine = require(path.join(OUT, "bakersPercentLogic.js"));

let pass = 0;
const failures = [];

const close = (a, b) => Math.abs(a - b) < 1e-6 || Math.abs(a - b) / Math.max(1, Math.abs(b)) < 1e-9;

function check(label, actual, expected, tol = 1e-6) {
  const ok = typeof expected === "number" ? Math.abs(actual - expected) <= tol : Object.is(actual, expected);
  if (ok) {
    pass++;
  } else {
    failures.push(`${label}: expected ${expected}, got ${actual}`);
  }
}

function finite(label, ...nums) {
  const bad = nums.filter((n) => typeof n !== "number" || !Number.isFinite(n));
  if (bad.length === 0) pass++;
  else failures.push(`${label}: non-finite output ${JSON.stringify(nums)}`);
}

/* ---------------- dough hydration ---------------- */

// 500 g flour at 70% hydration = 350 g water; 2% salt = 10 g; 1% yeast = 5 g; total 865 g
{
  const b = engine.computeBreakdown({ flourG: 500, hydrationPct: 70, saltPct: 2, yeastPct: 1 });
  check("hydration V1 water", b.waterG, 350);
  check("hydration V1 salt", b.saltG, 10);
  check("hydration V1 yeast", b.yeastG, 5);
  check("hydration V1 total", b.totalDoughG, 865);
  finite("hydration V1 finite", b.waterG, b.saltG, b.yeastG, b.totalDoughG);
}

// 1000 g flour at 65% = 650 g water; 2% salt = 20 g; no yeast; total 1670 g
{
  const b = engine.computeBreakdown({ flourG: 1000, hydrationPct: 65, saltPct: 2, yeastPct: 0 });
  check("hydration V2 water", b.waterG, 650);
  check("hydration V2 total", b.totalDoughG, 1670);
}

// 375 g water over 500 g flour = 75.0% hydration
{
  check("hydration V3 from weights", engine.hydrationFromWeights(375, 500), 75);
  check("hydration V3 water for 500 g @ 75%", engine.waterForHydration(500, 75), 375);
}

// edge cases: empty, zero, negative, very large
{
  const zero = engine.computeBreakdown({ flourG: 0, hydrationPct: 0, saltPct: 0, yeastPct: 0 });
  check("hydration edge zero total", zero.totalDoughG, 0);
  check("hydration edge zero water", zero.waterG, 0);
  const empty = engine.computeBreakdown({ flourG: "", hydrationPct: "", saltPct: "", yeastPct: "" });
  check("hydration edge empty total", empty.totalDoughG, 0);
  const neg = engine.computeBreakdown({ flourG: -500, hydrationPct: -70, saltPct: -2, yeastPct: -1 });
  check("hydration edge negative clamps to 0", neg.totalDoughG, 0);
  const huge = engine.computeBreakdown({ flourG: 1e6, hydrationPct: 100, saltPct: 2, yeastPct: 1 });
  finite("hydration edge huge finite", huge.totalDoughG);
  check("hydration edge divided by zero flour", engine.hydrationFromWeights(500, 0), 0);
}

/* ---------------- flour weight (reverse) ---------------- */

// 1680 g dough at 65% / 2% / 1%: divisor 1.68 -> flour 1000 g, water 650, salt 20, yeast 10
{
  const b = engine.formulaFromDoughWeight(1680, 65, 2, 1);
  check("flour V1 flour", b.flourG, 1000);
  check("flour V1 water", b.waterG, 650);
  check("flour V1 salt", b.saltG, 20);
  check("flour V1 yeast", b.yeastG, 10);
  check("flour V1 total", b.totalDoughG, 1680);
}

// 900 g dough at 70% / 2% / 1%: divisor 1.73 -> flour 520.2312138728324 g
{
  const b = engine.formulaFromDoughWeight(900, 70, 2, 1);
  check("flour V2 flour", b.flourG, 900 / 1.73);
  check("flour V2 water", b.waterG, (900 / 1.73) * 0.7);
  check("flour V2 round trip", b.flourG * b.totalPct / 100, 900);
}

// 1000 g dough at 60% with no salt or yeast: divisor 1.6 -> flour 625 g, water 375 g
{
  const b = engine.formulaFromDoughWeight(1000, 60, 0, 0);
  check("flour V3 flour", b.flourG, 625);
  check("flour V3 water", b.waterG, 375);
}

// edges
{
  const zero = engine.formulaFromDoughWeight(0, 70, 2, 1);
  check("flour edge zero", zero.flourG, 0);
  finite("flour edge zero finite", zero.flourG, zero.waterG, zero.totalDoughG);
  const huge = engine.formulaFromDoughWeight(1e7, 70, 2, 1);
  finite("flour edge huge finite", huge.flourG);
  const nanIn = engine.formulaFromDoughWeight(NaN, NaN, NaN, NaN);
  check("flour edge NaN input", nanIn.flourG, 0);
}

/* ---------------- yeast ---------------- */

// 1000 g flour at 1% = 10 g instant. active = 10 × (0.4/0.33) = 12.1212…; fresh = 10 / 0.33 = 30.3030…
{
  const p = engine.yeastPlan(1000, 1, "instant");
  check("yeast V1 dose", p.yeastG, 10);
  check("yeast V1 active dry", p.asActiveDryG, (10 * 0.4) / 0.33);
  check("yeast V1 fresh", p.asFreshG, 10 / 0.33);
  check("yeast V1 teaspoons", p.instantTsp, 10 / 3.1);
  check("yeast V1 packets", p.packets, 10 / 7);
}

// 500 g flour at 1% = 5 g instant
{
  const p = engine.yeastPlan(500, 1, "instant");
  check("yeast V2 dose", p.yeastG, 5);
  check("yeast V2 teaspoons", p.instantTsp, 5 / 3.1);
}

// conversions: 10 g instant -> active dry; 10 g fresh -> instant = 3.3 g
{
  check("yeast V3 instant->activeDry", engine.convertYeast(10, "instant", "activeDry"), (10 * 0.4) / 0.33);
  check("yeast V3 fresh->instant", engine.convertYeast(10, "fresh", "instant"), 3.3);
  check("yeast V3 round trip", engine.convertYeast(engine.convertYeast(7, "instant", "fresh"), "fresh", "instant"), 7);
}

// edges
{
  const z = engine.yeastPlan(0, 0, "instant");
  check("yeast edge zero", z.yeastG, 0);
  check("yeast edge zero tsp", z.instantTsp, 0);
  finite("yeast edge zero finite", z.yeastG, z.instantTsp, z.packets, z.asFreshG);
  const huge = engine.yeastPlan(1e7, 25, "instant");
  finite("yeast edge huge finite", huge.yeastG, huge.instantTsp);
}

/* ---------------- salt ---------------- */

// 1000 g flour at 2% = 20 g salt. Table 20/6 = 3.3333 tsp; Morton 20/(16/3) = 3.75; Diamond 20/(8/3) = 7.5
{
  const s = engine.saltPlan(1000, 2, "table");
  check("salt V1 grams", s.saltG, 20);
  check("salt V1 table tsp", s.tspByKind.table, 20 / 6);
  check("salt V1 morton tsp", s.tspByKind.mortonKosher, 20 / (16 / 3));
  check("salt V1 diamond tsp", s.tspByKind.diamondKosher, 20 / (8 / 3));
  check("salt V1 chosen tsp", s.teaspoons, 20 / 6);
  check("salt V1 tablespoons", s.tablespoons, 20 / 6 / 3);
}

// 500 g flour at 1.8% = 9 g = 1.5 tsp table salt
{
  const s = engine.saltPlan(500, 1.8, "table");
  check("salt V2 grams", s.saltG, 9);
  check("salt V2 tsp", s.teaspoons, 1.5);
}

// 750 g flour at 2.5% = 18.75 g; Diamond Crystal = 18.75 / 2.6667 = 7.03125 tsp
{
  const s = engine.saltPlan(750, 2.5, "diamondKosher");
  check("salt V3 grams", s.saltG, 18.75);
  check("salt V3 diamond tsp", s.teaspoons, 18.75 / (8 / 3));
}

// salt as a share of finished dough: 20 g salt in 1720 g dough (1000 flour, 700 water) = 1.1628%
{
  const s = engine.saltPlan(1000, 2, "table", 1720);
  check("salt V4 pct of dough", s.pctOfDough, (20 / 1720) * 100);
}

// edges
{
  const z = engine.saltPlan(0, 0, "table");
  check("salt edge zero", z.saltG, 0);
  check("salt edge zero tsp", z.teaspoons, 0);
  finite("salt edge zero finite", z.saltG, z.teaspoons, z.pctOfDough);
  const noDough = engine.saltPlan(1000, 2, "table", 0);
  check("salt edge zero dough falls back to flour", noDough.doughG, 1000);
}

/* ---------------- sourdough starter ---------------- */

// 100 g starter at 100% = 50 g flour + 50 g water
{
  const s = engine.starterSplit(100, 100);
  check("starter V1 flour", s.flourG, 50);
  check("starter V1 water", s.waterG, 50);
}

// 120 g starter at 125% = 120/2.25 = 53.3333 g flour, 66.6667 g water
{
  const s = engine.starterSplit(120, 125);
  check("starter V2 flour", s.flourG, 120 / 2.25);
  check("starter V2 water", s.waterG, 120 - 120 / 2.25);
}

// target 220 g at 1:5:5, 100% hydration: seed = 220/(1+5+5) = 20, flour 100, water 100
{
  const f = engine.starterFeed({ targetTotalG: 220, partsFlour: 5, hydrationPct: 100 });
  check("starter V3 seed", f.seedG, 20);
  check("starter V3 flour", f.flourG, 100);
  check("starter V3 water", f.waterG, 100);
  check("starter V3 total", f.totalG, 220);
  check("starter V3 ratio label", f.ratioLabel, "1 : 5 : 5");
}

// 300 g at 1:1:1: seed = 300/3 = 100
{
  const f = engine.starterFeed({ targetTotalG: 300, partsFlour: 1, hydrationPct: 100 });
  check("starter V4 seed", f.seedG, 100);
  check("starter V4 total", f.totalG, 300);
}

// 220 g at 1:5 with a 65% starter: water parts = 5 × 0.65 = 3.25, seed = 220/9.25
{
  const f = engine.starterFeed({ targetTotalG: 220, partsFlour: 5, hydrationPct: 65 });
  check("starter V5 seed", f.seedG, 220 / 9.25);
  check("starter V5 water", f.waterG, (220 / 9.25) * 3.25);
  check("starter V5 total", f.totalG, 220);
}

// convert 100 g @100% -> 65%: flour 50, water 50 -> 32.5, delta -17.5, flourToAdd = 50/0.65 - 50
{
  const c = engine.convertStarterHydration(100, 100, 65);
  check("starter V6 flour", c.flourG, 50);
  check("starter V6 water delta", c.waterDeltaG, -17.5);
  check("starter V6 flour to add", c.flourToAddG, 50 / 0.65 - 50);
}

// convert 100 g @65% -> 100%: flour = 100/1.65 = 60.606, water 39.394 -> 60.606, delta +21.2121
{
  const c = engine.convertStarterHydration(100, 65, 100);
  check("starter V7 flour", c.flourG, 100 / 1.65);
  check("starter V7 water delta", c.waterDeltaG, 100 / 1.65 - (100 - 100 / 1.65));
}

// edges
{
  const z = engine.starterSplit(0, 100);
  check("starter edge zero", z.flourG, 0);
  const stiff = engine.starterSplit(100, 0);
  check("starter edge 0% hydration is all flour", stiff.flourG, 100);
  check("starter edge 0% hydration no water", stiff.waterG, 0);
  finite("starter edge finite", stiff.flourG, stiff.waterG);
  const feedZero = engine.starterFeed({ targetTotalG: 0, partsFlour: 5, hydrationPct: 100 });
  check("starter edge zero target", feedZero.seedG, 0);
  finite("starter edge zero target finite", feedZero.flourG, feedZero.waterG, feedZero.totalG);
}

/* ---------------- report ---------------- */

console.log("");
console.log(`vectors passed: ${pass}`);
if (failures.length) {
  console.log(`FAILURES (${failures.length}):`);
  for (const f of failures) console.log("  - " + f);
  process.exit(1);
}
console.log("ALL BAKER'S-PERCENT VECTORS PASS");
