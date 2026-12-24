import * as fs from "fs";
import * as path from "path";

interface RawPage {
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
}

interface ScoredPage extends RawPage {
  cPass: Record<string, boolean>;
  cScore: number; // 0-12
  c11TextMaxOverlap: number;
  c11FaqSharedCount: number;
  tierCTentative: "Gold-range" | "Silver-range" | "Bronze-range" | "Fail-range";
  t1?: boolean | "UNVERIFIED";
  t2?: boolean | "UNVERIFIED";
  t3?: boolean | "UNVERIFIED";
  t4?: boolean | "UNVERIFIED";
  t5?: boolean | "UNVERIFIED";
  tier: "Gold" | "Silver" | "Bronze" | "Fail" | "TENTATIVE";
  failingCriteria: string[];
}

function countWords(text: string): number {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

function shingleWords(text: string): Set<string> {
  const words = text.replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const set = new Set<string>();
  for (let i = 0; i < words.length - 2; i++) set.add(words.slice(i, i + 3).join(" "));
  return set;
}

function normalizeFaq(q: string, toolName: string): string {
  let t = q.toLowerCase();
  t = t.replace(/\d+/g, "<NUM>");
  if (toolName) {
    const clean = toolName.toLowerCase();
    if (clean.length >= 3) t = t.split(clean).join("<TOOL>");
  }
  t = t.replace(/calculator/g, "<TOOL>");
  t = t.replace(/\s+/g, " ").trim();
  return t;
}

const TEMPLATE_TITLE_WORDS = new Set([
  "calculator","free","online","tool","compute","estimate","calculate","the","and","a","an","of","for","with","to","in","on"
]);

function hasKeywordBeyondTemplate(title: string): boolean {
  const words = title.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter(Boolean);
  return words.some(w => !TEMPLATE_TITLE_WORDS.has(w) && w.length > 2);
}

async function main() {
  const raw: RawPage[] = JSON.parse(fs.readFileSync("audit/html-metrics.json", "utf8"));
  console.log(`Loaded ${raw.length} pages.`);

  // Build shingle sets + inverted index
  const shingles: Set<string>[] = raw.map(r => shingleWords(r.mainText));
  const invIndex = new Map<string, number[]>();
  shingles.forEach((set, idx) => {
    for (const s of set) {
      if (!invIndex.has(s)) invIndex.set(s, []);
      invIndex.get(s)!.push(idx);
    }
  });

  // C11 text max overlap per page (vs any other page)
  const c11TextMax: number[] = new Array(raw.length).fill(0);
  for (let i = 0; i < raw.length; i++) {
    const cand = new Set<number>();
    for (const s of shingles[i]) {
      const list = invIndex.get(s);
      if (list) for (const j of list) if (j !== i) cand.add(j);
    }
    let maxJ = 0;
    for (const j of cand) {
      // jaccard
      let inter = 0;
      const smaller = shingles[i].size <= shingles[j].size ? shingles[i] : shingles[j];
      const larger = shingles[i].size <= shingles[j].size ? shingles[j] : shingles[i];
      for (const x of smaller) if (larger.has(x)) inter++;
      const union = shingles[i].size + shingles[j].size - inter;
      const jac = inter / Math.max(1, union);
      if (jac > maxJ) maxJ = jac;
    }
    c11TextMax[i] = maxJ;
  }

  // C11 FAQ shared count per page
  // Build normalized faq -> set of page indices
  const normFaqToPages = new Map<string, Set<number>>();
  const pageNormFaqs: string[][] = raw.map((r, i) => {
    const toolName = r.slug;
    return r.faqQuestions.map(q => normalizeFaq(q, toolName));
  });
  pageNormFaqs.forEach((faqs, i) => {
    for (const f of faqs) {
      if (!normFaqToPages.has(f)) normFaqToPages.set(f, new Set());
      normFaqToPages.get(f)!.add(i);
    }
  });
  const c11FaqShared: number[] = raw.map((_, i) => {
    let shared = 0;
    for (const f of pageNormFaqs[i]) {
      if (normFaqToPages.get(f)!.size >= 2) shared++;
    }
    return shared;
  });

  // Description uniqueness + title uniqueness
  const descCounts = new Map<string, number>();
  const titleCounts = new Map<string, number>();
  raw.forEach(r => {
    descCounts.set(r.description, (descCounts.get(r.description) || 0) + 1);
    titleCounts.set(r.title, (titleCounts.get(r.title) || 0) + 1);
  });

  const scored: ScoredPage[] = raw.map((r, i) => {
    const c1: Record<string, boolean> = {};
    // C1 words >= 600
    c1["C1"] = r.mainContentWords >= 600;
    // C2 h2 >= 5
    c1["C2"] = r.h2Count >= 5;
    // C3 faqs >= 6
    c1["C3"] = r.uniqueFaqCount >= 6;
    // C4 faqJsonLd
    c1["C4"] = r.faqJsonLdPresent;
    // C5 formula
    c1["C5"] = r.formulaSectionPresent;
    // C6 worked example
    c1["C6"] = r.workedExamplePresent;
    // C7 tips
    c1["C7"] = r.tipsSectionPresent;
    // C8 desc 50-160 && unique
    c1["C8"] = r.descriptionLength >= 50 && r.descriptionLength <= 160 && (descCounts.get(r.description) || 0) === 1;
    // C9 title unique && keyword beyond template
    c1["C9"] = (titleCounts.get(r.title) || 0) === 1 && hasKeywordBeyondTemplate(r.title);
    // C10 internal links >= 3
    c1["C10"] = r.internalLinksCount >= 3;
    // C11 text overlap < 0.20 && faq shared < 2
    c1["C11"] = c11TextMax[i] < 0.20 && c11FaqShared[i] < 2;
    // C12 no template phrases
    c1["C12"] = !r.hasTemplatePhrases;

    const cScore = Object.values(c1).filter(Boolean).length;

    let tierCTentative: "Gold-range" | "Silver-range" | "Bronze-range" | "Fail-range";
    if (cScore >= 11) tierCTentative = "Gold-range";
    else if (cScore >= 8) tierCTentative = "Silver-range";
    else if (cScore >= 5) tierCTentative = "Bronze-range";
    else tierCTentative = "Fail-range";

    const failing: string[] = [];
    for (const [k, v] of Object.entries(c1)) if (!v) failing.push(k);

    return {
      ...r,
      cPass: c1,
      cScore,
      c11TextMaxOverlap: Math.round(c11TextMax[i] * 100) / 100,
      c11FaqSharedCount: c11FaqShared[i],
      tierCTentative,
      t1: "UNVERIFIED", t2: "UNVERIFIED", t3: "UNVERIFIED", t4: "UNVERIFIED", t5: "UNVERIFIED",
      tier: "TENTATIVE",
      failingCriteria: failing
    };
  });

  // Tentative tier (C-only) for reporting candidates
  const goldCandidates = scored.filter(s => s.tierCTentative === "Gold-range");
  const silverCandidates = scored.filter(s => s.tierCTentative === "Silver-range");
  console.log(`C-scores: Gold-range ${goldCandidates.length}, Silver-range ${silverCandidates.length}, Bronze-range ${scored.filter(s=>s.tierCTentative==="Bronze-range").length}, Fail-range ${scored.filter(s=>s.tierCTentative==="Fail-range").length}`);

  // Random sample of 200 from non-Gold/Silver for T-checks
  const others = scored.filter(s => s.tierCTentative !== "Gold-range" && s.tierCTentative !== "Silver-range");
  const shuffled = [...others].sort(() => 0.5 - Math.random());
  const sample200 = shuffled.slice(0, 200);

  const tCheckCandidates = [...goldCandidates, ...silverCandidates, ...sample200];
  console.log(`T-check candidates: ${tCheckCandidates.length} (${goldCandidates.length} gold + ${silverCandidates.length} silver + ${sample200.length} sample)`);

  fs.writeFileSync("audit/scored-results.json", JSON.stringify(scored, null, 2), "utf8");
  fs.writeFileSync("audit/t-check-candidates.json", JSON.stringify(tCheckCandidates.map(s => ({slug: s.slug, inSitemap: s.inSitemap, tierCTentative: s.tierCTentative, cScore: s.cScore, category: s.category, subcategory: s.subcategory}))), null, 2);
  console.log("Saved audit/scored-results.json and audit/t-check-candidates.json.");
}

main().catch((err) => { console.error(err); process.exit(1); });
