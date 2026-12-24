import fs from "fs";
import path from "path";

// Parse lazyComponents.tsx
const lazySrc = fs.readFileSync("src/app/calculator/lazyComponents.tsx", "utf8");
const slugToFile = new Map<string, string>();
for (const m of lazySrc.matchAll(/"([^"]+)":\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)) {
  const p = m[2].startsWith("@/") ? "src/" + m[2].slice(2) + ".tsx" : m[2];
  slugToFile.set(m[1], p);
}

const { realSlugs } = JSON.parse(fs.readFileSync("audits/calculator/classification_summary.json", "utf8"));

// Extract prose paragraphs (<p>...</p> and FAQ answer strings) from each real component
const paraToSlugs = new Map<string, string[]>();
const slugToParas = new Map<string, string[]>();

function normalizePara(s: string): string {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]+\}/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

for (const slug of realSlugs) {
  const file = slugToFile.get(slug);
  if (!file || !fs.existsSync(file)) continue;
  const src = fs.readFileSync(file, "utf8");

  const paras: string[] = [];
  // Match <p ...>...</p>
  for (const m of src.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const norm = normalizePara(m[1]);
    if (norm.split(" ").length >= 12) paras.push(norm);
  }
  // Match answer: "..."
  for (const m of src.matchAll(/answer:\s*"([^"]{40,})"/g)) {
    const norm = normalizePara(m[1]);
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

const repeatedBySlug: Record<string, { repeatedCount: number; totalParas: number; sampleSharedWith: string[]; samplePara: string }> = {};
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
  repeatedBySlug[slug] = {
    repeatedCount,
    totalParas: paras.length,
    sampleSharedWith: [...sharedWith].slice(0, 5),
    samplePara,
  };
}

const withRepeats = Object.entries(repeatedBySlug).filter(([, v]) => v.repeatedCount > 0);
console.log(`Compared ${realSlugs.length} real calculators. Calculators with >=1 repeated paragraph (>=12 words): ${withRepeats.length}`);
fs.writeFileSync("audits/calculator/content_comparison.json", JSON.stringify(repeatedBySlug, null, 2));
