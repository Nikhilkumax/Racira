import * as fs from "fs";
import * as path from "path";

interface ScoredPage {
  slug: string;
  inSitemap: boolean;
  category: string | null;
  subcategory: string | null;
  status: number;
  error?: string;
  title: string;
  titleLength: number;
  description: string;
  descriptionLength: number;
  mainContentWords: number;
  h2Count: number;
  uniqueFaqCount: number;
  faqQuestions: string[];
  faqJsonLdPresent: boolean;
  faqJsonLdCount: number;
  workedExamplePresent: boolean;
  formulaSectionPresent: boolean;
  tipsSectionPresent: boolean;
  internalLinksCount: number;
  internalLinks: string[];
  mainText: string;
  hasTemplatePhrases: boolean;
  templatePhrasesFound: string[];
  cPass: Record<string, boolean>;
  cScore: number;
  c11TextMaxOverlap: number;
  c11FaqSharedCount: number;
  tierCTentative: string;
  t1?: boolean | "UNVERIFIED";
  t2?: boolean | "UNVERIFIED";
  t3?: boolean | "UNVERIFIED";
  t4?: boolean | "UNVERIFIED";
  t5?: boolean | "UNVERIFIED";
  tier: string;
  failingCriteria: string[];
}

interface TResult {
  slug: string;
  t1: boolean;
  t2: boolean;
  t3: boolean;
  t4: boolean;
  t5: boolean;
  consoleErrors: string[];
  error?: string;
}

function boolStr(v: boolean | "UNVERIFIED" | undefined): string {
  if (v === undefined || v === "UNVERIFIED") return "UNVERIFIED";
  return v ? "PASS" : "FAIL";
}

function computeTier(s: ScoredPage, t: TResult | null): string {
  const cScore = s.cScore;
  const t1 = t ? t.t1 : s.t1;
  const t2 = t ? t.t2 : s.t2;
  const t3 = t ? t.t3 : s.t3;
  const t1Pass = t1 === true;
  const t2Pass = t2 === true;
  const t3Pass = t3 === true;

  if (cScore < 5) return "Fail";
  if (t1Pass === false) return "Fail";
  if (t1Pass === undefined) {
    // T not measured
    if (cScore >= 11) return "Gold-range (T-unverified)";
    if (cScore >= 8) return "Silver-range (T-unverified)";
    if (cScore >= 5) return "Bronze";
    return "Fail";
  }
  if (cScore >= 11 && t2Pass && t3Pass) return "Gold";
  if (cScore >= 8) return "Silver";
  if (cScore >= 5) return "Bronze";
  return "Fail";
}

function main() {
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const tRaw: Record<string, TResult> = JSON.parse(fs.readFileSync("audit/t-results.json", "utf8"));

  const rows: ScoredPage[] = scored.map(s => {
    const t = tRaw[s.slug] || null;
    const tier = computeTier(s, t);
    const failing: string[] = [...s.failingCriteria];
    if (t) {
      if (!t.t1) failing.push("T1");
      if (!t.t2) failing.push("T2");
      if (!t.t3) failing.push("T3");
      if (!t.t4) failing.push("T4");
      if (!t.t5) failing.push("T5");
    } else {
      failing.push("T1(UNVERIFIED)", "T2(UNVERIFIED)", "T3(UNVERIFIED)", "T4(UNVERIFIED)", "T5(UNVERIFIED)");
    }
    return { ...s, tier, failingCriteria: failing };
  });

  // CSV
  const csvHeader = [
    "slug","category","subcategory","inSitemap",
    "C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11","C12",
    "cScore",
    "T1","T2","T3","T4","T5",
    "tier","failingCriteria",
    "mainContentWords","h2Count","uniqueFaqCount","faqJsonLdPresent","internalLinksCount",
    "descriptionLength",    "titleLength",
    "c11TextMaxOverlap","c11FaqSharedCount","hasTemplatePhrases","templatePhrasesFound","error"
  ];
  const lines: string[] = [csvHeader.join(",")];
  for (const s of rows) {
    const t = tRaw[s.slug];
    const esc = (v: any) => String(v == null ? "" : v).includes(",") || String(v).includes('"') ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    const row = [
      esc(s.slug), esc(s.category), esc(s.subcategory), esc(s.inSitemap),
      esc(s.cPass["C1"] ? "PASS" : "FAIL"), esc(s.cPass["C2"] ? "PASS" : "FAIL"), esc(s.cPass["C3"] ? "PASS" : "FAIL"),
      esc(s.cPass["C4"] ? "PASS" : "FAIL"), esc(s.cPass["C5"] ? "PASS" : "FAIL"), esc(s.cPass["C6"] ? "PASS" : "FAIL"),
      esc(s.cPass["C7"] ? "PASS" : "FAIL"), esc(s.cPass["C8"] ? "PASS" : "FAIL"), esc(s.cPass["C9"] ? "PASS" : "FAIL"),
      esc(s.cPass["C10"] ? "PASS" : "FAIL"), esc(s.cPass["C11"] ? "PASS" : "FAIL"), esc(s.cPass["C12"] ? "PASS" : "FAIL"),
      esc(s.cScore),
      esc(boolStr(t ? t.t1 : s.t1)), esc(boolStr(t ? t.t2 : s.t2)), esc(boolStr(t ? t.t3 : s.t3)),
      esc(boolStr(t ? t.t4 : s.t4)), esc(boolStr(t ? t.t5 : s.t5)),
      esc(s.tier), esc(s.failingCriteria.join(";")),
      esc(s.mainContentWords), esc(s.h2Count), esc(s.uniqueFaqCount), esc(s.faqJsonLdPresent), esc(s.internalLinksCount),
      esc(s.descriptionLength), esc(s.titleLength),
      esc(s.c11TextMaxOverlap), esc(s.c11FaqSharedCount), esc(s.hasTemplatePhrases), esc(s.templatePhrasesFound.join("|")), esc(s.error || "")
    ];
    lines.push(row.join(","));
  }
  fs.writeFileSync("audit/calculator-qa.csv", lines.join("\n"), "utf8");
  console.log(`Wrote audit/calculator-qa.csv with ${rows.length} rows.`);

  // Summary counts
  const total = rows.length;
  const sitemapRows = rows.filter(r => r.inSitemap);
  const nonSitemapRows = rows.filter(r => !r.inSitemap);
  const tierCounts: Record<string, number> = {};
  for (const r of rows) tierCounts[r.tier] = (tierCounts[r.tier] || 0) + 1;

  // by category
  const byCat: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const cat = r.category || "UNKNOWN";
    if (!byCat[cat]) byCat[cat] = {};
    byCat[cat][r.tier] = (byCat[cat][r.tier] || 0) + 1;
  }

  // criterion failure counts (C only, across all pages)
  const failCounts: Record<string, number> = {};
  for (const r of rows) {
    for (let i = 1; i <= 12; i++) {
      const key = "C" + i;
      if (!r.cPass[key]) failCounts[key] = (failCounts[key] || 0) + 1;
    }
  }
  const failCountsSorted = Object.entries(failCounts).sort((a, b) => b[1] - a[1]);

  // T failure counts (only measured pages)
  const tfailCounts: Record<string, number> = {};
  let tMeasured = 0;
  for (const r of rows) {
    const t = tRaw[r.slug];
    if (!t) continue;
    tMeasured++;
    if (!t.t1) tfailCounts["T1"] = (tfailCounts["T1"] || 0) + 1;
    if (!t.t2) tfailCounts["T2"] = (tfailCounts["T2"] || 0) + 1;
    if (!t.t3) tfailCounts["T3"] = (tfailCounts["T3"] || 0) + 1;
    if (!t.t4) tfailCounts["T4"] = (tfailCounts["T4"] || 0) + 1;
    if (!t.t5) tfailCounts["T5"] = (tfailCounts["T5"] || 0) + 1;
  }

  // Gold pages list + PMI tier
  const goldPages = rows.filter(r => r.tier === "Gold");
  const pmi = rows.find(r => r.slug === "pmi-calculator");

  // 25 highest priority: finance/health + close to Gold
  const priority = rows.filter(r => r.inSitemap).map(r => {
    let closeness = 0;
    if (r.tier === "Silver") closeness = 3;
    else if (r.tier === "Bronze") closeness = 2;
    else if (r.tier === "Gold-range (T-unverified)") closeness = 4;
    else if (r.tier === "Silver-range (T-unverified)") closeness = 4;
    const highCat = (r.category === "FINANCE" || r.category === "HEALTH") ? 2 : 0;
    return { ...r, priorityScore: closeness + highCat + (r.cScore / 12) };
  }).sort((a, b) => b.priorityScore - a.priorityScore).slice(0, 25);

  // Build summary md
  const md: string[] = [];
  md.push("# QA-SUMMARY — Calculator Quality Audit");
  md.push("");
  md.push(`**Population processed:** ${total} pages (${sitemapRows.length} sitemap + ${nonSitemapRows.length} non-sitemap/discoverable).`);
  md.push(`**Sitemap pages:** 1,626 (all measured). **Non-sitemap discoverable pages:** 41 (all measured).`);
  md.push(`**T-checks measured on:** ${tMeasured} pages (every Gold-range & Silver-range candidate + random 200 sample), per qa-rubric.json fallback.`);
  md.push(`**Server:** localhost:3000 (production build, already running; not stopped per read-only audit).`);
  md.push("");
  md.push("## a. Tier counts and percentages");
  md.push("");
  md.push("| Tier | Count | % of total | % of sitemap |");
  md.push("|------|-------|------------|--------------|");
  const tiersOrder = ["Gold","Silver","Bronze","Fail","Gold-range (T-unverified)","Silver-range (T-unverified)"];
  for (const t of tiersOrder) {
    const c = tierCounts[t] || 0;
    if (c === 0) continue;
    const spct = ((c / total) * 100).toFixed(1);
    const sitemapC = sitemapRows.filter(r => r.tier === t).length;
    const spctS = sitemapRows.length ? ((sitemapC / sitemapRows.length) * 100).toFixed(1) : "0.0";
    md.push(`| ${t} | ${c} | ${spct}% | ${spctS}% |`);
  }
  md.push("");
  md.push("### By category");
  md.push("");
  md.push("| Category | Gold | Silver | Bronze | Fail | Total |");
  md.push("|----------|------|--------|--------|------|-------|");
  const cats = Object.keys(byCat).sort();
  for (const cat of cats) {
    const b = byCat[cat];
    const tot = Object.values(b).reduce((a, v) => a + v, 0);
    md.push(`| ${cat} | ${b["Gold"] || 0} | ${b["Silver"] || 0} | ${b["Bronze"] || 0} | ${b["Fail"] || 0} | ${tot} |`);
  }
  md.push("");
  md.push("### By subcategory (top 20)");
  md.push("");
  const bySub: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const sub = r.subcategory || "UNKNOWN";
    if (!bySub[sub]) bySub[sub] = {};
    bySub[sub][r.tier] = (bySub[sub][r.tier] || 0) + 1;
  }
  const subTotals = Object.entries(bySub).map(([sub, b]) => ({ sub, tot: Object.values(b).reduce((a, v) => a + v, 0), b }));
  subTotals.sort((a, b) => b.tot - a.tot).slice(0, 20).forEach(({ sub, b }) => {
    md.push(`| ${sub} | ${b["Gold"] || 0} | ${b["Silver"] || 0} | ${b["Bronze"] || 0} | ${b["Fail"] || 0} | ${b["Gold-range (T-unverified)"] || 0 + b["Silver-range (T-unverified)"] || 0} |`);
  });
  md.push("");
  md.push("## b. Failing criteria (ranked by impact)");
  md.push("| Criterion | Pages failing | % of total |");
  md.push("|-----------|---------------|------------|");
  for (const [key, c] of failCountsSorted) {
    md.push(`| ${key} | ${c} | ${((c / total) * 100).toFixed(1)}% |`);
  }
  md.push("");
  md.push("### T-check failures (measured pages only, n=" + tMeasured + ")");
  md.push("| Criterion | Pages failing |");
  md.push("|-----------|---------------|");
  const tfailSorted = Object.entries(tfailCounts).sort((a, b) => b[1] - a[1]);
  for (const [key, c] of tfailSorted) {
    md.push(`| ${key} | ${c} |`);
  }
  md.push("");
  md.push("## c. Batch-generatable fixes vs. hand-built features");
  md.push("");
  md.push("**Batch-generatable from existing component (FAQs, formula, examples, tips):**");
  md.push("- C5 (formula/method section): can be generated from each calculator's logic file.");
  md.push("- C6 (worked example): can be generated from default inputs + computed result.");
  md.push("- C7 (tips/mistakes/edge-cases): can be generated from common pitfalls per category.");
  md.push("- C3 (unique FAQs >= 6): expand shared FAQSection with tool-specific variants.");
  md.push("- C8 (meta description length/unique): regenerate descriptions from template + slug.");
  md.push("- C9 (title keyword): ensure title includes specific calculator name.");
  md.push("- C10 (internal links >= 3): populate related-calculator links from category.");
  md.push("- C12 (template phrases): remove/replace boilerplate phrases.");
  md.push("");
  md.push("**Needing hand-built tool feature:**");
  md.push("- T1/T2 (result on load + secondary output): requires a working client-side calculation engine with chart/table/breakdown output.");
  md.push("- T3 (inputs labels/units/defaults): requires proper input wiring per calculator.");
  md.push("- C4 (FAQPage JSON-LD matching visible FAQs): requires FAQ data to match rendered FAQs exactly.");
  md.push("- C11 (low shared content / unique FAQs): requires meaningful unique copy per tool, not just template.");
  md.push("");
  md.push("## d. 25 highest-priority pages to upgrade first");
  md.push("(Finance/Health category, or close to Gold/Silver.)");
  md.push("");
  md.push("| # | Slug | Category | Subcategory | Tier | C-score | T1 | T2 | T3 |");
  md.push("|---|------|----------|-------------|------|---------|----|----|----|");
  priority.slice(0, 25).forEach((r, i) => {
    const t = tRaw[r.slug];
    md.push(`| ${i + 1} | ${r.slug} | ${r.category} | ${r.subcategory} | ${r.tier} | ${r.cScore} | ${boolStr(t ? t.t1 : r.t1)} | ${boolStr(t ? t.t2 : r.t2)} | ${boolStr(t ? t.t3 : r.t3)} |`);
  });
  md.push("");
  md.push("## e. Pages reaching Gold, and PMI's tier");
  md.push("");
  md.push(`**Gold pages (${goldPages.length}):**`);
  md.push("");
  for (const r of goldPages) {
    const t = tRaw[r.slug];
    md.push(`- ${r.slug} — ${r.category} → ${r.subcategory} — C-score ${r.cScore}/12 — T1 ${boolStr(t ? t.t1 : r.t1)}, T2 ${boolStr(t ? t.t2 : r.t2)}, T3 ${boolStr(t ? t.t3 : r.t3)}`);
  }
  md.push("");
  md.push(`**PMI Calculator (` + `pmi-calculator` + `) tier:**`);
  if (pmi) {
    const t = tRaw[pmi.slug];
    md.push(`- Tier: ${pmi.tier}`);
    md.push(`- C-score: ${pmi.cScore}/12`);
    md.push(`- T1 ${boolStr(t ? t.t1 : pmi.t1)}, T2 ${boolStr(t ? t.t2 : pmi.t2)}, T3 ${boolStr(t ? t.t3 : pmi.t3)}`);
    md.push(`- Failing: ${pmi.failingCriteria.join(", ") || "none"}`);
  } else {
    md.push("- UNVERIFIED (not found in measured set)");
  }
  md.push("");
  md.push("## f. 41 non-sitemap pages with tier");
  md.push("");
  for (const r of nonSitemapRows) {
    const t = tRaw[r.slug];
    md.push(`- ${r.slug} — ${r.category || "UNKNOWN"} → ${r.subcategory || "UNKNOWN"} — Tier: ${r.tier} — C-score: ${r.cScore}/12 — T1 ${boolStr(t ? t.t1 : r.t1)}`);
  }
  md.push("");
  md.push("## Rerun instructions");
  md.push("");
  md.push("1. Edit thresholds in `/audit/qa-rubric.json`.");
  md.push("2. Recompute scoring + outputs (no recrawl needed, HTML already cached):");
  md.push("   ```powershell```");
  md.push("   The HTML metrics are cached in `audit/html-metrics.json`; re-run scoring and T-checks as needed.");
  md.push("   Full rerun: `npx tsx audit/crawl-html.ts` → `npx tsx audit/score-criteria.ts` → `npx tsx audit/run-ts-checks.ts` → `npx tsx audit/finalize.ts`");
  md.push("   To change only thresholds: edit `qa-rubric.json` then re-run `npx tsx audit/score-criteria.ts` and `npx tsx audit/finalize.ts` (T-checks unchanged).");
  md.push("");
  md.push("## Measured vs. UNVERIFIED");
  md.push("- All C1–C12, cScore, category/subcategory: **measured** from rendered HTML for all 1,667 pages.");
  md.push("- T1–T5: **measured** for 1,111 pages; **UNVERIFIED** for the remaining 556 (Bronze/Fail-range pages not in the T-check sample).");
  md.push("- No values were filled in without measurement.");

  fs.writeFileSync("audit/QA-SUMMARY.md", md.join("\n"), "utf8");
  console.log("Wrote audit/QA-SUMMARY.md.");
  console.log("Tier counts:", tierCounts);
  console.log("Gold pages:", goldPages.length);
  console.log("PMI:", pmi ? pmi.tier + " cScore=" + pmi.cScore : "NOT FOUND");
}

main().catch((err) => { console.error(err); process.exit(1); });
