import fs from "fs";
import { calculatorRegistry } from "../../src/domains/calculator/registry";

const lazySrc = fs.readFileSync("src/app/calculator/lazyComponents.tsx", "utf8");
const slugToFile = new Map<string, string>();
for (const m of lazySrc.matchAll(/"([^"]+)":\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)) {
  const p = m[2].startsWith("@/") ? "src/" + m[2].slice(2) + ".tsx" : m[2];
  slugToFile.set(m[1], p);
}

const { realSlugs } = JSON.parse(fs.readFileSync("audits/calculator/classification_summary.json", "utf8"));
const regMap = new Map(calculatorRegistry.map((c) => [c.slug, c]));

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeTemplated(s: string, calcName: string, slug: string): string {
  let out = s
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]+\}/g, " <EXPR> ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  // Replace calculator name & slug-derived title with <CALC>
  const cleanName = calcName.toLowerCase().replace(/\bcalculator\b/g, "").trim();
  if (cleanName.length >= 3) {
    out = out.replace(new RegExp(escapeRegExp(cleanName), "g"), "<CALC>");
  }
  const slugWords = slug.replace(/-calculator$/, "").replace(/-/g, " ").trim();
  if (slugWords.length >= 3) {
    out = out.replace(new RegExp(escapeRegExp(slugWords), "g"), "<CALC>");
  }

  // Replace numbers (including decimals, percentages, currency) with <NUM>
  out = out.replace(/\$?\b\d+(?:[.,]\d+)?%?\b/g, "<NUM>");
  out = out.replace(/\s+/g, " ").trim();
  return out;
}

const paraToSlugs = new Map<string, string[]>();
const slugToParas = new Map<string, string[]>();

for (const slug of realSlugs) {
  const file = slugToFile.get(slug);
  if (!file || !fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, "utf8");
  const calcName = regMap.get(slug)?.name || slug;

  const paras: string[] = [];
  for (const m of src.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const norm = normalizeTemplated(m[1], calcName, slug);
    if (norm.split(" ").length >= 12) paras.push(norm);
  }
  for (const m of src.matchAll(/answer:\s*"([^"]{40,})"/g)) {
    const norm = normalizeTemplated(m[1], calcName, slug);
    if (norm.split(" ").length >= 12) paras.push(norm);
  }

  const uniqueParas = [...new Set(paras)];
  slugToParas.set(slug, uniqueParas);
  for (const p of uniqueParas) {
    const arr = paraToSlugs.get(p) || [];
    arr.push(slug);
    paraToSlugs.set(p, arr);
  }
}

const result: Record<string, { repeatedCount: number; totalParas: number; sampleSharedWith: string[]; samplePara: string }> = {};
let withRepeats = 0;
for (const slug of realSlugs) {
  const paras = slugToParas.get(slug) || [];
  let repeatedCount = 0;
  const sharedWith = new Set<string>();
  let samplePara = "";
  for (const p of paras) {
    const owners = paraToSlugs.get(p) || [];
    if (owners.length > 1) {
      repeatedCount++;
      if (!samplePara) samplePara = p.slice(0, 120);
      for (const o of owners) {
        if (o !== slug) sharedWith.add(o);
      }
    }
  }
  if (repeatedCount > 0) withRepeats++;
  result[slug] = {
    repeatedCount,
    totalParas: paras.length,
    sampleSharedWith: [...sharedWith].slice(0, 5),
    samplePara,
  };
}

console.log(`Templated comparison across ${realSlugs.length} real calculators: ${withRepeats} calculators have >=1 repeated templated paragraph.`);
fs.writeFileSync("audits/calculator/content_comparison_templated.json", JSON.stringify(result, null, 2));
