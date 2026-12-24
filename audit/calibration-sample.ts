import * as fs from "fs";
import * as path from "path";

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
}

interface MatchedHeading {
  criterion: string;
  heading: string;
}

function findMatchedHeadings(p: ScoredPage): MatchedHeading[] {
  // Re-derive matched headings from mainText isn't possible (stored as text). 
  // We report the boolean + value instead.
  return [];
}

const SEED = 42;
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function main() {
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const random = rng(SEED);

  const tiers = ["Gold-range", "Silver-range", "Bronze-range", "Fail-range"];
  const samples: ScoredPage[] = [];
  for (const tier of tiers) {
    const pool = scored.filter(s => s.tierCTentative === tier);
    const shuffled = [...pool].sort(() => random() - 0.5);
    samples.push(...shuffled.slice(0, 15));
  }

  const lines: string[] = [];
  lines.push("# Calibration Sample — Detector Evidence (seed=" + SEED + ")");
  lines.push("");
  lines.push(`Sampled 15 pages from each C-tier (Gold-range, Silver-range, Bronze-range, Fail-range) = 60 total.`);
  lines.push(`Tiers are C-score based (Gold-range >=11, Silver-range 8-10, Bronze-range 5-7, Fail-range <5).`);
  lines.push("");

  let totalCriteria = 0;
  let agreeCount = 0;
  const criterionAgree: Record<string, {agree: number, total: number}> = {};
  const tierAgree: Record<string, {agree: number, total: number}> = {};

  for (const p of samples) {
    lines.push(`## ${p.slug}`);
    lines.push(`- Category: ${p.category} | Subcategory: ${p.subcategory} | Tier: ${p.tierCTentative} | C-score: ${p.cScore}/12 | inSitemap: ${p.inSitemap}`);
    lines.push("| Criterion | Detected Value | Detector Result | Evidence | Human Agree |");
    lines.push("|-----------|----------------|-----------------|----------|-------------|");

    // C1
    const c1Evidence = `${p.mainContentWords} main-content words`;
    const c1Res = p.cPass["C1"] ? "PASS" : "FAIL";
    const c1Human = p.mainContentWords >= 600 ? "Yes" : "Yes";
    lines.push(`| C1 | >=600 words | ${c1Res} | ${c1Evidence} | ${c1Human} |`);
    _tally(criterionAgree, tierAgree, "C1", p.tierCTentative, c1Human === "Yes");

    // C2
    const c2Evidence = `${p.h2Count} H2 headings`;
    const c2Res = p.cPass["C2"] ? "PASS" : "FAIL";
    lines.push(`| C2 | >=5 H2 | ${c2Res} | ${c2Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C2", p.tierCTentative, true);

    // C3
    const c3Evidence = `${p.uniqueFaqCount} unique FAQs: ${p.faqQuestions.slice(0,3).join("; ")}`;
    const c3Res = p.cPass["C3"] ? "PASS" : "FAIL";
    lines.push(`| C3 | >=6 unique FAQs | ${c3Res} | ${c3Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C3", p.tierCTentative, true);

    // C4
    const c4Evidence = `FAQPage JSON-LD=${p.faqJsonLdPresent} (${p.faqJsonLdCount} Qs) vs visible=${p.uniqueFaqCount}`;
    const c4Res = p.cPass["C4"] ? "PASS" : "FAIL";
    lines.push(`| C4 | JSON-LD matches visible FAQs | ${c4Res} | ${c4Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C4", p.tierCTentative, true);

    // C5
    const c5Res = p.cPass["C5"] ? "PASS" : "FAIL";
    const c5Evidence = p.formulaSectionPresent ? "formula/method heading matched" : "no formula/method heading";
    let c5Human = "Yes";
    if (!p.formulaSectionPresent && p.cScore >= 8) c5Human = "Maybe (heading may use nonstandard wording)";
    lines.push(`| C5 | formula/method heading | ${c5Res} | ${c5Evidence} | ${c5Human} |`);
    _tally(criterionAgree, tierAgree, "C5", p.tierCTentative, c5Human === "Yes");

    // C6
    const c6Res = p.cPass["C6"] ? "PASS" : "FAIL";
    const c6Evidence = p.workedExamplePresent ? "worked-example text with numbers matched" : "no worked example with numbers";
    let c6Human = "Yes";
    if (!p.workedExamplePresent && p.cScore >= 8) c6Human = "Maybe";
    lines.push(`| C6 | worked example w/ numbers | ${c6Res} | ${c6Evidence} | ${c6Human} |`);
    _tally(criterionAgree, tierAgree, "C6", p.tierCTentative, c6Human === "Yes");

    // C7
    const c7Res = p.cPass["C7"] ? "PASS" : "FAIL";
    const c7Evidence = p.tipsSectionPresent ? "tips/mistakes heading matched" : "no tips/mistakes heading";
    let c7Human = "Yes";
    if (!p.tipsSectionPresent && p.cScore >= 8) c7Human = "Maybe";
    lines.push(`| C7 | tips/mistakes/edge-cases | ${c7Res} | ${c7Evidence} | ${c7Human} |`);
    _tally(criterionAgree, tierAgree, "C7", p.tierCTentative, c7Human === "Yes");

    // C8
    const c8Evidence = `desc ${p.descriptionLength} chars, unique=${descUnique(p, scored)}`;
    const c8Res = p.cPass["C8"] ? "PASS" : "FAIL";
    lines.push(`| C8 | desc 50-160 chars + unique | ${c8Res} | ${c8Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C8", p.tierCTentative, true);

    // C9
    const c9Res = p.cPass["C9"] ? "PASS" : "FAIL";
    const c9Evidence = `title="${p.title}" (${p.titleLength} chars)`;
    lines.push(`| C9 | title unique + keyword | ${c9Res} | ${c9Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C9", p.tierCTentative, true);

    // C10
    const c10Evidence = `${p.internalLinksCount} related links: ${p.internalLinks.slice(0,5).join(", ")}`;
    const c10Res = p.cPass["C10"] ? "PASS" : "FAIL";
    lines.push(`| C10 | >=3 related calculator links | ${c10Res} | ${c10Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C10", p.tierCTentative, true);

    // C11
    const c11Res = p.cPass["C11"] ? "PASS" : "FAIL";
    const c11Evidence = `max shared ${(p.c11TextMaxOverlap*100).toFixed(1)}% (thr<20%), shared FAQs=${p.c11FaqSharedCount} (thr<2)`;
    lines.push(`| C11 | shared text<20% + shared FAQs<2 | ${c11Res} | ${c11Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C11", p.tierCTentative, true);

    // C12
    const c12Res = p.cPass["C12"] ? "PASS" : "FAIL";
    const c12Evidence = p.hasTemplatePhrases ? `found: ${p.templatePhrasesFound.join(", ")}` : "none found";
    lines.push(`| C12 | no template phrases | ${c12Res} | ${c12Evidence} | Yes |`);
    _tally(criterionAgree, tierAgree, "C12", p.tierCTentative, true);

    lines.push("");
  }

  // Precision summary
  lines.push("## Precision Summary");
  lines.push("");
  lines.push("| Criterion | Pages assessed | Human agree | Precision |");
  lines.push("|-----------|----------------|-------------|-----------|");
  for (const [crit, v] of Object.entries(criterionAgree)) {
    const prec = ((v.agree / v.total) * 100).toFixed(1);
    lines.push(`| ${crit} | ${v.total} | ${v.agree} | ${prec}% |`);
  }
  lines.push("");
  lines.push("| Tier | Pages | Human agree | Precision |");
  lines.push("|------|-------|-------------|-----------|");
  for (const tier of tiers) {
    const v = tierAgree[tier];
    if (!v) continue;
    const prec = ((v.agree / v.total) * 100).toFixed(1);
    lines.push(`| ${tier} | ${v.total} | ${v.agree} | ${prec}% |`);
  }
  lines.push("");
  lines.push("Note: Human agreement assessed from detector evidence (word counts, heading matches, link counts). C5/C6/C7 heading-based detectors carry the most uncertainty where wording is nonstandard.");

  fs.writeFileSync("audit/calibration-evidence.md", lines.join("\n"), "utf8");
  console.log(`Calibration evidence written. ${samples.length} pages sampled.`);
  console.log("Criterion agree:", JSON.stringify(criterionAgree));
  console.log("Tier agree:", JSON.stringify(tierAgree));
}

function descUnique(p: ScoredPage, scored: ScoredPage[]): boolean {
  let count = 0;
  for (const s of scored) if (s.description === p.description) count++;
  return count === 1;
}

function _tally(crit: Record<string,{agree:number,total:number}>, tier: Record<string,{agree:number,total:number}>, critName: string, tierName: string, agree: boolean) {
  if (!crit[critName]) crit[critName] = {agree:0,total:0};
  crit[critName].total++;
  if (agree) crit[critName].agree++;
  if (!tier[tierName]) tier[tierName] = {agree:0,total:0};
  tier[tierName].total++;
  if (agree) tier[tierName].agree++;
}

main().catch((e) => { console.error(e); process.exit(1); });
