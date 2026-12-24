import * as fs from "fs";

interface ScoredPage {
  slug: string;
  inSitemap: boolean;
  category: string | null;
  subcategory: string | null;
  cPass: Record<string, boolean>;
  cScore: number;
  c11TextMaxOverlap: number;
  c11FaqSharedCount: number;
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
  const tRaw: Record<string, TResult> = JSON.parse(fs.readFileSync("audit/t-results.json", "utf8"));

  // Re-score with C11 threshold at 40%
  const pages: { slug: string; category: string | null; subcategory: string | null; cScore: number; tier: string; inSitemap: boolean }[] = [];

  for (const s of scored) {
    const cPass = { ...s.cPass };
    // C11 at 40%: text overlap < 0.40 AND faq shared < 2
    cPass["C11"] = s.c11TextMaxOverlap < 0.40 && s.c11FaqSharedCount < 2;
    const cScore = Object.values(cPass).filter(Boolean).length;
    const t = tRaw[s.slug] || null;
    const tier = computeTier({ ...s, cPass, cScore }, t);
    pages.push({
      slug: s.slug,
      category: s.category,
      subcategory: s.subcategory,
      cScore,
      tier,
      inSitemap: s.inSitemap
    });
  }

  const counts: Record<string, number> = {};
  const sitemapCounts: Record<string, number> = {};
  for (const p of pages) {
    counts[p.tier] = (counts[p.tier] || 0) + 1;
    if (p.inSitemap) sitemapCounts[p.tier] = (sitemapCounts[p.tier] || 0) + 1;
  }

  console.log("=== C11 threshold at 40% tier counts ===");
  console.log("Total pages: " + pages.length);
  for (const t of ["Gold", "Silver", "Bronze", "Fail"]) {
    console.log(`  ${t}: ${counts[t] || 0} (${((counts[t] || 0) / pages.length * 100).toFixed(1)}%) | sitemap: ${sitemapCounts[t] || 0}`);
  }

  // Compare with 20% threshold
  const counts20: Record<string, number> = {};
  for (const s of scored) {
    const t = tRaw[s.slug];
    const tier20 = computeTier(s, t || null);
    counts20[tier20] = (counts20[tier20] || 0) + 1;
  }
  console.log("\n=== C11 threshold at 20% (original) tier counts ===");
  for (const t of ["Gold", "Silver", "Bronze", "Fail"]) {
    console.log(`  ${t}: ${counts20[t] || 0} (${((counts20[t] || 0) / scored.length * 100).toFixed(1)}%)`);
  }

  // Pages that change tier
  const changes: string[] = [];
  for (const s of scored) {
    const cPass = { ...s.cPass };
    cPass["C11"] = s.c11TextMaxOverlap < 0.40 && s.c11FaqSharedCount < 2;
    const cScore = Object.values(cPass).filter(Boolean).length;
    const t = tRaw[s.slug] || null;
    const tier40 = computeTier({ ...s, cPass, cScore }, t);
    const tier20 = computeTier(s, t || null);
    if (tier40 !== tier20) changes.push(`${s.slug}: ${tier20} → ${tier40}`);
  }
  console.log("\n=== Pages changing tier (20% → 40% C11): " + changes.length + " ===");
  for (const c of changes.slice(0, 30)) console.log("  " + c);

  fs.writeFileSync("audit/c11-40pct-results.json", JSON.stringify(pages, null, 2), "utf8");
  console.log("\nSaved audit/c11-40pct-results.json");
}

main();
