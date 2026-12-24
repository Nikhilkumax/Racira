import * as fs from "fs";
import * as path from "path";
import * as cheerio from "cheerio";

const SEED = 999;
function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0x100000000; };
}

interface ScoredPage {
  slug: string;
  category: string | null;
  subcategory: string | null;
  cPass: Record<string, boolean>;
  cScore: number;
  tierCTentative: string;
}

interface RecallResult {
  slug: string;
  category: string | null;
  criterion: "C5" | "C6" | "C7";
  headings: string[];
  hasFormulaContent: boolean;
  hasExampleContent: boolean;
  hasTipsContent: boolean;
  detectorMissed: boolean;
  missedEvidence: string[];
  humanVerdict: "legitimate" | "not-present" | "unclear";
}

// Broader patterns for manual review
const FORMULA_PATTERNS = [
  /formula|equation|math|calculation|compute|×|÷|²|³|√|π|Σ|Δ|α|β|γ|λ|μ|σ|θ|ω|ρ|←|→|≥|≤|≠|±|\^|\*|\/|\(.*\).*=|=[^=]/i
];
const EXAMPLE_PATTERNS = [
  /example|instance|say|say:|for example|e\.g|sample|illustrat|demonstrat|walk through|step by step|scenario|case study/i
];
const TIPS_PATTERNS = [
  /tip|mistake|error|avoid|warning|caution|note|remember|keep in mind|best practice|recommend|suggest|should|shouldn't|common|pitfall|edge case|limitation|watch out|be aware|dos and don'ts|pros and cons/i
];

function hasLikelyFormula(text: string): boolean {
  // Look for mathematical expressions
  return /(\d+\s*[\+\-\*/\^]\s*\d+)|[A-Za-z]\s*=\s*[A-Za-z0-9\+\-\*/\^\(\)]+|√|π|Σ|Δ|×|÷|²|³|≥|≤|≠|±/i.test(text);
}

function hasLikelyExample(text: string): boolean {
  return EXAMPLE_PATTERNS.some(p => p.test(text));
}

function hasLikelyTips(text: string): boolean {
  return TIPS_PATTERNS.some(p => p.test(text));
}

async function main() {
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const random = rng(SEED);

  const criteria: ("C5" | "C6" | "C7")[] = ["C5", "C6", "C7"];
  const results: RecallResult[] = [];

  for (const crit of criteria) {
    const pool = scored.filter(s => !s.cPass[crit]);
    console.log(`${crit} failures: ${pool.length}`);
    const shuffled = [...pool].sort(() => random() - 0.5);
    const sample = shuffled.slice(0, 15);
    console.log(`Sampling ${sample.length} from ${crit} failures`);

    for (const s of sample) {
      const url = `http://localhost:3000/calculator/${s.slug}`;
      try {
        const res = await fetch(url);
        const html = await res.text();
        const $ = cheerio.load(html);
        const $main = $("main").clone();
        $main.find("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb").remove();
        $main.find("section, div").each((_, el) => {
          const h = $(el).find("h2, h3").text().trim();
          if (/popular calculators/i.test(h)) $(el).remove();
        });

        const headings: string[] = [];
        $main.find("h1, h2, h3, h4, h5, h6").each((_, el) => {
          const h = $(el).text().trim();
          if (h) headings.push(h);
        });

        const fullText = $main.text();

        const formula = hasLikelyFormula(fullText);
        const example = hasLikelyExample(fullText);
        const tips = hasLikelyTips(fullText);

        let detectorMissed = false;
        const missedEvidence: string[] = [];
        let humanVerdict: RecallResult["humanVerdict"] = "not-present";

        if (crit === "C5") {
          if (formula) { detectorMissed = true; missedEvidence.push("Formula/math content detected"); humanVerdict = "legitimate"; }
          else humanVerdict = "not-present";
        } else if (crit === "C6") {
          if (example) { detectorMissed = true; missedEvidence.push("Example content detected"); humanVerdict = "legitimate"; }
          else humanVerdict = "not-present";
        } else if (crit === "C7") {
          if (tips) { detectorMissed = true; missedEvidence.push("Tips/mistakes content detected"); humanVerdict = "legitimate"; }
          else humanVerdict = "not-present";
        }

        results.push({
          slug: s.slug,
          category: s.category,
          subcategory: s.subcategory,
          criterion: crit,
          headings,
          hasFormulaContent: formula,
          hasExampleContent: example,
          hasTipsContent: tips,
          detectorMissed,
          missedEvidence,
          humanVerdict
        });
      } catch (e) {
        results.push({
          slug: s.slug,
          category: s.category,
          subcategory: s.subcategory,
          criterion: crit,
          headings: [],
          hasFormulaContent: false,
          hasExampleContent: false,
          hasTipsContent: false,
          detectorMissed: false,
          missedEvidence: ["fetch error: " + String(e)],
          humanVerdict: "unclear"
        });
      }
    }
  }

  // Summary
  const missedByCrit: Record<string, { total: number; missed: number }> = {};
  for (const r of results) {
    if (!missedByCrit[r.criterion]) missedByCrit[r.criterion] = { total: 0, missed: 0 };
    missedByCrit[r.criterion].total++;
    if (r.detectorMissed) missedByCrit[r.criterion].missed++;
  }

  console.log("\n=== Recall Check Results ===");
  for (const crit of criteria) {
    const v = missedByCrit[crit];
    const recall = v ? ((1 - v.missed / v.total) * 100).toFixed(1) : "N/A";
    console.log(`${crit}: ${v.missed}/${v.total} detector missed legitimate content (detector recall: ${recall}%)`);
  }

  // Details of missed content
  console.log("\n=== Pages where detector missed legitimate content ===");
  for (const r of results) {
    if (r.detectorMissed) {
      console.log(`\n${r.slug} (${r.criterion}, ${r.category}):`);
      console.log(`  Headings: ${r.headings.slice(0, 5).join(" | ")}`);
      console.log(`  Missed evidence: ${r.missedEvidence.join(", ")}`);
      console.log(`  Full text sample: ${r.hasFormulaContent || r.hasExampleContent || r.hasTipsContent ? "YES - has content" : "no"}`);
    }
  }

  fs.writeFileSync("audit/recall-check.json", JSON.stringify(results, null, 2), "utf8");
  console.log("\nSaved audit/recall-check.json");
}

main();
