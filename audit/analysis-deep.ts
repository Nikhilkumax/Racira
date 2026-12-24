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
  title: string;
  description: string;
}

function main() {
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const sitemap = scored.filter(s => s.inSitemap);
  console.log(`Sitemap pages: ${sitemap.length}`);

  // ============ C11 analysis ============
  const overlaps = sitemap.map(s => s.c11TextMaxOverlap).sort((a, b) => a - b);
  const deciles: number[] = [];
  for (let d = 1; d <= 9; d++) {
    const idx = Math.floor((d / 10) * (overlaps.length - 1));
    deciles.push(overlaps[idx]);
  }
  const maxOverlap = overlaps[overlaps.length - 1];
  const over20 = overlaps.filter(o => o > 0.20).length;
  const over40 = overlaps.filter(o => o > 0.40).length;
  const over60 = overlaps.filter(o => o > 0.60).length;
  console.log("=== C11 shared-text overlap (sitemap, n=1626) ===");
  console.log("Max overlap:", (maxOverlap * 100).toFixed(1), "%");
  console.log("Deciles (1-9):", deciles.map(d => (d * 100).toFixed(1) + "%").join(", "));
  console.log("Pages >20%:", over20, (over20 / sitemap.length * 100).toFixed(1), "%");
  console.log("Pages >40%:", over40);
  console.log("Pages >60%:", over60);

  // ============ Near-Gold (Silver) analysis ============
  const silver = scored.filter(s => s.tierCTentative === "Silver-range");
  console.log("\n=== Silver pages (n=" + silver.length + ") fail distribution ===");
  const failDist: Record<number, number> = {};
  for (const s of silver) {
    const fails = 12 - s.cScore;
    failDist[fails] = (failDist[fails] || 0) + 1;
  }
  for (const k of Object.keys(failDist).sort((a,b)=>+a-+b)) {
    console.log(`  fail ${k} criteria (cScore=${12-+k}): ${failDist[k]} pages`);
  }

  // Most common failing combinations among Silver
  const comboCounts: Record<string, number> = {};
  for (const s of silver) {
    const key = s.failingCriteria.slice().sort().join(";");
    comboCounts[key] = (comboCounts[key] || 0) + 1;
  }
  const topCombos = Object.entries(comboCounts).sort((a,b)=>b[1]-a[1]).slice(10);
  console.log("\nTop failing criterion combinations (Silver):");
  for (const [combo, c] of topCombos) {
    console.log(`  ${c}x: ${combo}`);
  }

  // 50 closest to Gold, finance/health/everyday-life first
  const trafficCats = new Set(["FINANCE", "HEALTH", "EVERYDAY_LIFE"]);
  const closest = silver
    .filter(s => trafficCats.has(s.category || ""))
    .sort((a, b) => b.cScore - a.cScore || (a.category||"").localeCompare(b.category||""))
    .slice(0, 50);
  console.log("\n=== 50 closest-to-Gold Silver pages (finance/health/everyday-life) ===");
  for (const s of closest) {
    console.log(`  ${s.cScore}/12 | ${s.category} | ${s.subcategory} | ${s.slug} | fails: ${s.failingCriteria.join(",")}`);
  }

  // ============ Fail tier profile ============
  const fail = scored.filter(s => s.tierCTentative === "Fail-range");
  console.log("\n=== Fail-range profile (n=" + fail.length + ") ===");
  const words = fail.map(s => s.mainContentWords).sort((a,b)=>a-b);
  console.log("Word counts: min", words[0], "median", words[Math.floor(words.length/2)], "max", words[words.length-1]);
  console.log("Under 300 words:", words.filter(w => w < 300).length);
  console.log("No FAQs (uniqueFaqCount==0):", fail.filter(s => s.uniqueFaqCount === 0).length);
  const catCounts: Record<string, number> = {};
  for (const s of fail) { const c = s.category || "UNKNOWN"; catCounts[c] = (catCounts[c]||0)+1; }
  console.log("Category breakdown:", JSON.stringify(catCounts));

  // Fail pages detail
  for (const s of fail) {
    console.log(`  ${s.cScore}/12 | ${s.category} | ${s.subcategory} | ${s.slug} | words=${s.mainContentWords} | faqs=${s.uniqueFaqCount} | fails=${s.failingCriteria.join(",")}`);
  }
}

main();
