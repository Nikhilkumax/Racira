/**
 * Go-live for the baker's-percentage family (everyday-life sub-registry).
 *
 *   1. back up the three files it touches
 *   2. flip the 5 registry rows from "soon" to live (+ isBuilt, drop indexable:false)
 *   3. add the 5 lazyComponents.tsx keys
 *   4. append-only _approved.json: 5 new slugs + 5 component names,
 *      plus the 17 entries lost when _approved.json was restored to HEAD
 *
 * Run from the repo root:  node _scripts/calc-bakers-percent-go-live.cjs
 */
const fs = require("fs");
const path = require("path");

const REG = "src/domains/calculator/registry/everyday-life.ts";
const LAZY = "src/app/calculator/lazyComponents.tsx";
const APPROVED = "src/domains/calculator/components/_approved.json";
const BACKUP_DIR = "_calcverify/b7-backup";

const TOOLS = [
  { slug: "dough-hydration-percentage-calculator", comp: "DoughHydrationPercentageCalculator" },
  { slug: "flour-weight-calculator", comp: "FlourWeightCalculator" },
  { slug: "yeast-quantity-calculator", comp: "YeastQuantityCalculator" },
  { slug: "salt-to-recipe-ratio-calculator", comp: "SaltToRecipeRatioCalculator" },
  { slug: "sourdough-starter-hydration-calculator", comp: "SourdoughStarterHydrationCalculator" },
];

/** The 17 slugs BATCH3 appended and later lost (recorded in _calcverify/BATCH3-ENGINEERING-ENVIRONMENT.md). */
const LOST_17 = [
  "afforestation-carbon-credit-calculator",
  "biodiversity-index-calculator",
  "bridge-span-to-depth-ratio-calculator",
  "carbon-credit-value-calculator",
  "colpitts-oscillator-calculator",
  "drinking-water-fluoride-dose-calculator",
  "elastic-modulus-of-concrete-calculator",
  "food-cold-chain-energy-cost-calculator",
  "food-miles-calculator",
  "fuel-burn-rate-calculator",
  "fugacity-calculator",
  "hydraulic-retention-time-calculator",
  "hydraulic-retention-time-hrt-calculator",
  "mean-time-between-failures-mtbf-calculator",
  "mechanical-seal-pressure-calculator",
  "sea-level-rise-from-ice-melt-calculator",
  "wind-farm-wake-effect-calculator",
];

const fail = (msg) => {
  console.error("FAIL: " + msg);
  process.exit(1);
};

// ---- 1. backups -------------------------------------------------------
fs.mkdirSync(BACKUP_DIR, { recursive: true });
for (const f of [REG, LAZY, APPROVED]) {
  fs.copyFileSync(f, path.join(BACKUP_DIR, path.basename(f) + ".bak"));
}
console.log("backed up 3 files -> " + BACKUP_DIR);

// ---- 2. registry flip -------------------------------------------------
let reg = fs.readFileSync(REG, "utf8");
const eol = reg.includes("\r\n") ? "\r\n" : "\n";
let flipped = 0;
for (const t of TOOLS) {
  const lines = reg.split(eol);
  const idx = lines.findIndex((l) => l.includes(`slug: "${t.slug}"`));
  if (idx === -1) fail(`registry row not found: ${t.slug}`);
  if (lines[idx].includes('status: "live"')) {
    console.log(`  = already live: ${t.slug}`);
    continue;
  }
  if (!lines[idx].includes('status: "soon"')) fail(`unexpected status on ${t.slug}`);
  lines[idx] = lines[idx]
    .replace('status: "soon", indexable: false', 'status: "live", isBuilt: true');
  if (lines[idx].includes('status: "soon"')) fail(`flip did not apply to ${t.slug}`);
  reg = lines.join(eol);
  flipped++;
}
fs.writeFileSync(REG, reg, "utf8");
console.log(`registry: flipped ${flipped}/${TOOLS.length} rows to status:"live", isBuilt:true`);

// ---- 3. lazyComponents -----------------------------------------------
let lazy = fs.readFileSync(LAZY, "utf8");
const lazyEol = lazy.includes("\r\n") ? "\r\n" : "\n";
const added = [];
for (const t of TOOLS) {
  if (lazy.includes(`"${t.slug}":`)) {
    console.log(`  = lazy key already present: ${t.slug}`);
    continue;
  }
  const anchor = `  "coffee-brewing-calculator": () => import("@/domains/calculator/components/CoffeeBrewingCalculator"),`;
  if (!lazy.includes(anchor)) fail("lazyComponents anchor line not found");
  const line = `  "${t.slug}": () => import("@/domains/calculator/components/${t.comp}"),`;
  lazy = lazy.replace(anchor, anchor + lazyEol + line);
  added.push(t.slug);
}
fs.writeFileSync(LAZY, lazy, "utf8");
console.log(`lazyComponents: added ${added.length} keys (${added.join(", ")})`);

// ---- 4. _approved.json (append-only) ---------------------------------
const raw = fs.readFileSync(APPROVED, "utf8");
const approvedEol = raw.includes("\r\n") ? "\r\n" : "\n";
const data = JSON.parse(raw.replace(/^\uFEFF/, ""));
const beforeSlugs = data.slugs.length;
const beforeComps = data.approved.length;

const slugSet = new Set(data.slugs);
const compSet = new Set(data.approved.map((s) => String(s).replace(/\.tsx$/, "")));

const newSlugs = TOOLS.map((t) => t.slug).filter((s) => !slugSet.has(s));
const restoredSlugs = LOST_17.filter((s) => !slugSet.has(s));
const newComps = TOOLS.map((t) => t.comp).filter((c) => !compSet.has(c));

data.slugs.push(...[...newSlugs, ...restoredSlugs].sort((a, b) => a.localeCompare(b)));
data.approved.push(...newComps.sort((a, b) => a.localeCompare(b)));

const out = JSON.stringify(data, null, 2).replace(/\n/g, approvedEol) + approvedEol;
fs.writeFileSync(APPROVED, out, "utf8");

// re-parse to prove the file is still valid JSON
const check = JSON.parse(fs.readFileSync(APPROVED, "utf8"));
console.log(
  `_approved.json slugs: ${beforeSlugs} -> ${check.slugs.length} (+${newSlugs.length} new, +${restoredSlugs.length} restored)`,
);
console.log(`_approved.json approved: ${beforeComps} -> ${check.approved.length} (+${newComps.length})`);
if (newSlugs.length !== TOOLS.length) fail("not every tool slug was appended");
if (restoredSlugs.length !== LOST_17.length) fail("not every lost slug was restored");
console.log("OK");
