import * as fs from "fs";

interface T1Class {
  slug: string;
  cause: string;
  hasCalculateButton: boolean;
  resultAfterClick: boolean;
  errorStateOnLoad: boolean;
  emptyDefaults: boolean;
  consoleErrors: string[];
  notes: string[];
}

interface ScoredPage {
  slug: string;
  inSitemap: boolean;
  category: string | null;
  subcategory: string | null;
  cScore: number;
  cPass: Record<string,boolean>;
  mainContentWords: number;
  uniqueFaqCount: number;
  h2Count: number;
  failingCriteria: string[];
}

interface TResult {
  slug: string;
  t1: boolean; t2: boolean; t3: boolean; t4: boolean; t5: boolean;
}

function computeTier(s: ScoredPage, t: TResult|null): string {
  const cScore = s.cScore;
  const t1 = t ? t.t1 : null;
  const t2 = t ? t.t2 : null;
  const t3 = t ? t.t3 : null;
  const t1Pass = t1 === true;
  if (cScore < 5) return "Fail";
  if (t1Pass === false) return "Fail";
  if (t1Pass === null) return "Fail"; // shouldn't happen now
  if (cScore >= 11 && t2 === true && t3 === true) return "Gold";
  if (cScore >= 8) return "Silver";
  if (cScore >= 5) return "Bronze";
  return "Fail";
}

function main() {
  const classes: Record<string,T1Class> = JSON.parse(fs.readFileSync("audit/t1-classification.json","utf8"));
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json","utf8"));
  const tRaw: Record<string,TResult> = JSON.parse(fs.readFileSync("audit/t-results.json","utf8"));
  const sMap = new Map(scored.map(s=>[s.slug,s]));

  // T1 cause distribution
  const causeCounts: Record<string,number> = {};
  const causeExamples: Record<string,string[]> = {};
  for (const [slug,c] of Object.entries(classes)) {
    causeCounts[c.cause] = (causeCounts[c.cause]||0)+1;
    if (!causeExamples[c.cause]) causeExamples[c.cause] = [];
    if (causeExamples[c.cause].length < 30) causeExamples[c.cause].push(slug);
  }
  console.log("=== T1 failure causes (n=390) ===");
  for (const [cause,n] of Object.entries(causeCounts).sort((a,b)=>b[1]-a[1])) {
    console.log(`  ${cause}: ${n}`);
  }
  console.log("\n=== Examples per cause (first 30 each) ===");
  for (const [cause, exs] of Object.entries(causeExamples)) {
    console.log(`\n-- ${cause} --`);
    console.log("  " + exs.join(", "));
  }

  // Cause by category
  const causeByCat: Record<string, Record<string,number>> = {};
  for (const [slug,c] of Object.entries(classes)) {
    const s = sMap.get(slug);
    const cat = s ? (s.category||"UNKNOWN") : "UNKNOWN";
    if (!causeByCat[cat]) causeByCat[cat] = {};
    causeByCat[cat][c.cause] = (causeByCat[cat][c.cause]||0)+1;
  }
  console.log("\n=== T1 failures by category x cause ===");
  for (const cat of Object.keys(causeByCat).sort()) {
    console.log(`  ${cat}: ` + JSON.stringify(causeByCat[cat]));
  }

  const designChoice = causeCounts["result_only_after_calculate"]||0;
  const realDefect = (causeCounts["error_state_on_load"]||0)+(causeCounts["empty_defaults"]||0)+(causeCounts["crash"]||0);
  const other = causeCounts["other"]||0;
  console.log(`\nDesign choice (result_only_after_calculate): ${designChoice}`);
  console.log(`Real defect (error/empty/crash): ${realDefect}`);
  console.log(`Other: ${other}`);

  // Final Fail tier
  const failPages: ScoredPage[] = [];
  for (const s of scored) {
    const t = tRaw[s.slug];
    const tier = computeTier(s, t || null);
    if (tier === "Fail") failPages.push(s);
  }
  console.log("\n=== Final Fail tier profile (n=" + failPages.length + ") ===");
  const words = failPages.map(s=>s.mainContentWords).sort((a,b)=>a-b);
  console.log("Word count: min",words[0],"p25",words[Math.floor(words.length*0.25)],"median",words[Math.floor(words.length/2)],"p75",words[Math.floor(words.length*0.75)],"max",words[words.length-1]);
  console.log("Under 300 words:", words.filter(w=>w<300).length);
  console.log("No FAQs (uniqueFaqCount==0):", failPages.filter(s=>s.uniqueFaqCount===0).length);
  const failCat: Record<string,number> = {};
  for (const s of failPages){ const c=s.category||"UNKNOWN"; failCat[c]=(failCat[c]||0)+1; }
  console.log("Category breakdown:", JSON.stringify(failCat));

  const failOnlyT1 = failPages.filter(s => s.cScore >= 5);
  console.log(`\nFail ONLY because of T1 (cScore>=5): ${failOnlyT1.length}`);
  const failCUnder5 = failPages.filter(s => s.cScore < 5);
  console.log(`Fail due to C-score<5: ${failCUnder5.length}`);
  console.log("Fail-only-T1 examples:", failOnlyT1.slice(0,25).map(s=>s.slug).join(", "));

  console.log("\n=== Fail tier sample (cScore, slug, words, faqs, failing) ===");
  for (const s of failPages.slice(0,40)) {
    console.log(`  ${s.cScore}/12 | ${s.category}|${s.subcategory} | ${s.slug} | w=${s.mainContentWords} | faq=${s.uniqueFaqCount} | ${s.failingCriteria.join(",")}`);
  }

  fs.writeFileSync("audit/t1-cause-summary.json", JSON.stringify({causeCounts, causeExamples, causeByCat, designChoice, realDefect, other}, null, 2), "utf8");
}

main();
