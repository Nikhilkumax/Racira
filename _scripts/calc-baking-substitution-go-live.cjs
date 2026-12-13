/**
 * Go-live for the baking-substitution family (everyday-life sub-registry).
 *
 *   1. back up the three files it touches
 *   2. flip the 5 registry rows from "soon" to live (+ isBuilt, drop indexable:false)
 *   3. add the 5 lazyComponents.tsx keys
 *   4. append-only _approved.json: 5 new slugs + 5 component names
 *
 * _approved.json is APPEND-ONLY and is never restored from git — it lost 17
 * entries that way once already. The backups written here are the safety net.
 *
 * Run from the repo root:  node _scripts/calc-baking-substitution-go-live.cjs
 */
const fs = require("fs");
const path = require("path");

const REG = "src/domains/calculator/registry/everyday-life.ts";
const LAZY = "src/app/calculator/lazyComponents.tsx";
const APPROVED = "src/domains/calculator/components/_approved.json";
const BACKUP_DIR = "_calcverify/b8-backup";

const TOOLS = [
  { slug: "butter-to-oil-substitution-calculator", comp: "ButterToOilSubstitutionCalculator" },
  { slug: "shortening-to-butter-substitution-calculator", comp: "ShorteningToButterSubstitutionCalculator" },
  { slug: "buttermilk-substitution-calculator", comp: "ButtermilkSubstitutionCalculator" },
  { slug: "sugar-to-honey-baking-substitution-calculator", comp: "SugarToHoneyBakingSubstitutionCalculator" },
  { slug: "egg-substitution-amount-calculator", comp: "EggSubstitutionAmountCalculator" },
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
  lines[idx] = lines[idx].replace('status: "soon", indexable: false', 'status: "live", isBuilt: true');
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
const newComps = TOOLS.map((t) => t.comp).filter((c) => !compSet.has(c));

data.slugs.push(...newSlugs.slice().sort((a, b) => a.localeCompare(b)));
data.approved.push(...newComps.slice().sort((a, b) => a.localeCompare(b)));

fs.writeFileSync(APPROVED, JSON.stringify(data, null, 2).replace(/\n/g, approvedEol) + approvedEol, "utf8");

const check = JSON.parse(fs.readFileSync(APPROVED, "utf8"));
console.log(`_approved.json slugs: ${beforeSlugs} -> ${check.slugs.length} (+${newSlugs.length})`);
console.log(`_approved.json approved: ${beforeComps} -> ${check.approved.length} (+${newComps.length})`);
if (newSlugs.length !== TOOLS.length) fail("not every tool slug was appended");
if (newComps.length !== TOOLS.length) fail("not every component was appended");
if (check.slugs.length !== beforeSlugs + TOOLS.length) fail("slug count did not grow by exactly 5");
if (check.approved.length !== beforeComps + TOOLS.length) fail("approved count did not grow by exactly 5");
console.log("OK");
