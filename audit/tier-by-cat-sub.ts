import * as fs from "fs";

interface ScoredPage {
  slug: string;
  inSitemap: boolean;
  category: string | null;
  subcategory: string | null;
  cPass: Record<string, boolean>;
  cScore: number;
  tierCTentative: string;
  failingCriteria: string[];
  mainContentWords: number;
  h2Count: number;
  uniqueFaqCount: number;
}

interface TResult {
  slug: string;
  t1: boolean; t2: boolean; t3: boolean; t4: boolean; t5: boolean;
}

interface T1ReClass {
  slug: string;
  classification: string;
}

function computeTier(s: ScoredPage, t: TResult | null): string {
  const cScore = s.cScore;
  const t1 = t ? t.t1 : null;
  const t2 = t ? t.t2 : null;
  const t3 = t ? t.t3 : null;
  const t1Pass = t1 === true;
  if (cScore < 5) return "Fail";
  if (t1Pass === false) return "Fail";
  if (t1Pass === null) return "Fail";
  if (cScore >= 11 && t2 === true && t3 === true) return "Gold";
  if (cScore >= 8) return "Silver";
  if (cScore >= 5) return "Bronze";
  return "Fail";
}

function main() {
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const tRaw: Record<string, TResult> = JSON.parse(fs.readFileSync("audit/t-results.json", "utf8")); // improved T1
  const reClass: Record<string, T1ReClass> = JSON.parse(fs.readFileSync("audit/t1-reclassification.json", "utf8"));

  // Build original T1: for 389 re-classified pages, original T1 = false; for others, same as current
  const tOriginal: Record<string, TResult> = {};
  for (const s of scored) {
    const current = tRaw[s.slug];
    if (reClass[s.slug]) {
      // Originally failed T1
      tOriginal[s.slug] = { ...current, t1: false };
    } else {
      tOriginal[s.slug] = { ...current };
    }
  }

  // Compute before/after tiers for all pages
  const rows: { slug: string; category: string | null; subcategory: string | null; inSitemap: boolean; cScore: number; tierBefore: string; tierAfter: string }[] = [];
  for (const s of scored) {
    const tierBefore = computeTier(s, tOriginal[s.slug] || null);
    const tierAfter = computeTier(s, tRaw[s.slug] || null);
    rows.push({
      slug: s.slug,
      category: s.category,
      subcategory: s.subcategory,
      inSitemap: s.inSitemap,
      cScore: s.cScore,
      tierBefore,
      tierAfter
    });
  }

  // Build category table
  const catBefore: Record<string, Record<string, number>> = {};
  const catAfter: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const cat = r.category || "UNKNOWN";
    if (!catBefore[cat]) { catBefore[cat] = {}; catAfter[cat] = {}; }
    for (const t of ["Gold", "Silver", "Bronze", "Fail"]) {
      if (!catBefore[cat][t]) catBefore[cat][t] = 0;
      if (!catAfter[cat][t]) catAfter[cat][t] = 0;
    }
    catBefore[cat][r.tierBefore]++;
    catAfter[cat][r.tierAfter]++;
  }

  const cats = Object.keys(catBefore).sort();
  console.log("=== TIER BY CATEGORY: BEFORE vs AFTER T1 PROJECTION ===");
  console.log("");
  console.log("| Category | Before: Gold | Before: Silver | Before: Bronze | Before: Fail | Before: Total | After: Gold | After: Silver | After: Bronze | After: Fail | After: Total |");
  console.log("|----------|-------------|---------------|---------------|-------------|--------------|------------|--------------|--------------|-------------|-------------|");
  for (const cat of cats) {
    const b = catBefore[cat];
    const a = catAfter[cat];
    const bTot = Object.values(b).reduce((x, y) => x + y, 0);
    const aTot = Object.values(a).reduce((x, y) => x + y, 0);
    console.log(`| ${cat} | ${b["Gold"] || 0} | ${b["Silver"] || 0} | ${b["Bronze"] || 0} | ${b["Fail"] || 0} | ${bTot} | ${a["Gold"] || 0} | ${a["Silver"] || 0} | ${a["Bronze"] || 0} | ${a["Fail"] || 0} | ${aTot} |`);
  }

  // Build subcategory table (top 30 by volume)
  const subBefore: Record<string, Record<string, number>> = {};
  const subAfter: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const sub = r.subcategory || "UNKNOWN";
    if (!subBefore[sub]) { subBefore[sub] = {}; subAfter[sub] = {}; }
    for (const t of ["Gold", "Silver", "Bronze", "Fail"]) {
      if (!subBefore[sub][t]) subBefore[sub][t] = 0;
      if (!subAfter[sub][t]) subAfter[sub][t] = 0;
    }
    subBefore[sub][r.tierBefore]++;
    subAfter[sub][r.tierAfter]++;
  }
  const subTotals: Record<string, number> = {};
  for (const [sub, b] of Object.entries(subBefore)) {
    subTotals[sub] = Object.values(b).reduce((x, y) => x + y, 0);
  }
  const topSubs = Object.entries(subTotals).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([s]) => s);

  console.log("");
  console.log("=== TIER BY SUBCATEGORY (top 30): BEFORE vs AFTER T1 PROJECTION ===");
  console.log("");
  console.log("| Subcategory | Before: G | Before: S | Before: B | Before: F | Before: Tot | After: G | After: S | After: B | After: F | After: Tot |");
  console.log("|-------------|-----------|-----------|-----------|-----------|-------------|----------|----------|----------|----------|------------|");
  for (const sub of topSubs) {
    const b = subBefore[sub];
    const a = subAfter[sub];
    const bTot = Object.values(b).reduce((x, y) => x + y, 0);
    const aTot = Object.values(a).reduce((x, y) => x + y, 0);
    console.log(`| ${sub} | ${b["Gold"] || 0} | ${b["Silver"] || 0} | ${b["Bronze"] || 0} | ${b["Fail"] || 0} | ${bTot} | ${a["Gold"] || 0} | ${a["Silver"] || 0} | ${a["Bronze"] || 0} | ${a["Fail"] || 0} | ${aTot} |`);
  }

  // Save CSV
  const csvLines: string[] = [];
  csvLines.push("category,subcategory,tier_before_gold,tier_before_silver,tier_before_bronze,tier_before_fail,tier_before_total,tier_after_gold,tier_after_silver,tier_after_bronze,tier_after_fail,tier_after_total");
  for (const cat of cats) {
    const b = catBefore[cat];
    const a = catAfter[cat];
    const bTot = Object.values(b).reduce((x, y) => x + y, 0);
    const aTot = Object.values(a).reduce((x, y) => x + y, 0);
    csvLines.push(`${cat},,${b["Gold"] || 0},${b["Silver"] || 0},${b["Bronze"] || 0},${b["Fail"] || 0},${bTot},${a["Gold"] || 0},${a["Silver"] || 0},${a["Bronze"] || 0},${a["Fail"] || 0},${aTot}`);
  }
  for (const sub of topSubs) {
    const b = subBefore[sub];
    const a = subAfter[sub];
    const bTot = Object.values(b).reduce((x, y) => x + y, 0);
    const aTot = Object.values(a).reduce((x, y) => x + y, 0);
    csvLines.push(`,${sub},${b["Gold"] || 0},${b["Silver"] || 0},${b["Bronze"] || 0},${b["Fail"] || 0},${bTot},${a["Gold"] || 0},${a["Silver"] || 0},${a["Bronze"] || 0},${a["Fail"] || 0},${aTot}`);
  }
  fs.writeFileSync("audit/tier-by-category-subcategory.csv", csvLines.join("\n"), "utf8");
  console.log("\nSaved audit/tier-by-category-subcategory.csv");
}

main();
