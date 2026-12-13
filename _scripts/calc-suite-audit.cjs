/**
 * Calculator-suite integrity audit.
 *
 *   - total / live / soon per sub-registry (quote-agnostic parse), plus the
 *     grand total across all 14 registry files
 *   - duplicate slugs anywhere in the suite
 *   - live slugs that have no lazyComponents.tsx key (breaks prerender)
 *   - live slugs whose component file is missing, has no default export, or
 *     declares no component-level <h1>
 *   - orphan components: files in components/ that nothing references
 *
 * Run from the repo root:  node _scripts/calc-suite-audit.cjs
 */
const fs = require("fs");
const path = require("path");

const REG_DIR = "src/domains/calculator/registry";
const COMP_DIR = "src/domains/calculator/components";
const LAZY = "src/app/calculator/lazyComponents.tsx";

// All 14 registry files. orphans.ts is the 14th: tools whose components were
// rescued from scraped helper files and re-registered as first-class tools.
const files = fs.readdirSync(REG_DIR).filter((f) => f.endsWith(".ts")).sort();

const str = (body, k) => {
  const m = body.match(new RegExp(`${k}\\s*:\\s*["'\`]([^"'\`]*)["'\`]`));
  return m ? m[1] : null;
};

const all = [];
const perReg = {};
for (const f of files) {
  const src = fs.readFileSync(path.join(REG_DIR, f), "utf8");
  const rows = [];
  const re = /\{([^{}]*?)\}/gs;
  let m;
  while ((m = re.exec(src))) {
    const body = m[1];
    if (!/slug\s*:/.test(body)) continue;
    const row = {
      reg: f,
      slug: str(body, "slug"),
      name: str(body, "name"),
      status: str(body, "status"),
      component: str(body, "component"),
    };
    rows.push(row);
    all.push(row);
  }
  perReg[f] = { rows, live: rows.filter((r) => r.status === "live").length, soon: rows.filter((r) => r.status !== "live").length };
}

const live = all.filter((r) => r.status === "live");
const soon = all.filter((r) => r.status !== "live");

console.log("=== per sub-registry ===");
let tTotal = 0;
let tLive = 0;
let tSoon = 0;
for (const f of files) {
  const p = perReg[f];
  tTotal += p.rows.length;
  tLive += p.live;
  tSoon += p.soon;
  console.log(
    `  ${f.replace(".ts", "").padEnd(16)} total ${String(p.rows.length).padStart(5)}  live ${String(p.live).padStart(4)}  soon ${String(p.soon).padStart(5)}`,
  );
}
console.log(`  ${"SUITE".padEnd(16)} total ${String(tTotal).padStart(5)}  live ${String(tLive).padStart(4)}  soon ${String(tSoon).padStart(5)}`);
console.log(`  rows ${all.length}, unique slugs ${new Set(all.map((r) => r.slug)).size}`);

/* duplicates ---------------------------------------------------------- */
console.log("\n=== duplicate slugs ===");
const bySlug = {};
for (const r of all) (bySlug[r.slug] = bySlug[r.slug] || []).push(r.reg);
const dups = Object.entries(bySlug).filter(([, v]) => v.length > 1);
dups.forEach(([slug, regs]) => console.log(`  ${slug}  ${regs.join(", ")}`));
console.log(`  count: ${dups.length}`);

/* lazy wiring --------------------------------------------------------- */
const lazySrc = fs.readFileSync(LAZY, "utf8");
const lazySlugs = new Set([...lazySrc.matchAll(/^\s*"([^"]+)":\s*\(\)\s*=>/gm)].map((m) => m[1]));
console.log(`\n=== lazyComponents keys: ${lazySlugs.size} ===`);

const missingLazy = live.filter((r) => !lazySlugs.has(r.slug));
console.log(`live slugs missing from lazyComponents: ${missingLazy.length}`);
missingLazy.slice(0, 20).forEach((r) => console.log(`  ${r.slug}  (${r.reg})`));

/* component files ----------------------------------------------------- */
console.log("\n=== live components: file / default export / component h1 ===");
const fileProblems = [];
const noH1 = [];
for (const r of live) {
  const raw = lazySrc.match(new RegExp(`"${r.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}":\\s*\\(\\)\\s*=>\\s*import\\("@/domains/calculator/components/([^"]+)"\\)`));
  if (!raw) continue;
  const comp = raw[1];
  const file = path.join(COMP_DIR, `${comp}.tsx`);
  const alt = path.join(COMP_DIR, `${comp}.ts`);
  if (!fs.existsSync(file) && !fs.existsSync(alt)) {
    fileProblems.push(`${r.slug} -> ${comp} (file not found)`);
    continue;
  }
  const body = fs.readFileSync(fs.existsSync(file) ? file : alt, "utf8");
  if (!/export default/.test(body)) fileProblems.push(`${r.slug} -> ${comp} (no default export)`);
  if (!/<h1/.test(body)) noH1.push(`${r.slug} -> ${comp}`);
}
console.log(`component problems: ${fileProblems.length}`);
fileProblems.forEach((x) => console.log("  " + x));
console.log(`live calculators with no component-level <h1>: ${noH1.length}`);
noH1.slice(0, 40).forEach((x) => console.log("  " + x));

/* orphans ------------------------------------------------------------- */
console.log("\n=== orphan components ===");
const compFiles = fs.readdirSync(COMP_DIR).filter((f) => /\.tsx?$/.test(f));
const referenced = new Set();
for (const m of lazySrc.matchAll(/components\/([A-Za-z0-9_]+)["')]/g)) referenced.add(m[1]);
for (const r of all) {
  if (r.component) referenced.add(String(r.component).replace(/\.tsx?$/, ""));
}
// helper files are legitimately unreferenced from lazyComponents
const isHelper = (n) => /(Logic|Constants|Inputs|Utils|Helpers|Table|Chart|data)$/.test(n);
const orphans = compFiles
  .map((f) => f.replace(/\.tsx?$/, ""))
  .filter((n) => !referenced.has(n) && !isHelper(n));
console.log(`orphan-looking components: ${orphans.length}`);
orphans.slice(0, 40).forEach((x) => console.log("  " + x));
