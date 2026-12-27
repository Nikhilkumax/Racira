import fs from "fs";
import path from "path";

const allowSrc = fs.readFileSync("src/domains/colors/allowlist.ts", "utf8");
const KEEP_SLUGS = [...allowSrc.matchAll(/"([a-z0-9-]+)"/g)]
  .map((m) => m[1])
  .filter((s) => !["production", "development", "true"].includes(s));
const KEEP_SET = new Set(KEEP_SLUGS);

// Load all SEO source entries for the 120 live tools
const srcDir = "src/domains/colors/seo/source";
const seoMap = new Map();
for (const f of fs.readdirSync(srcDir).filter((x) => x.endsWith(".json")).sort()) {
  const arr = JSON.parse(fs.readFileSync(path.join(srcDir, f), "utf8"));
  for (const t of arr) {
    if (KEEP_SET.has(t.slug)) seoMap.set(t.slug, { ...t, sourceFile: f });
  }
}

// Load registry component mapping
const regSrc = fs.readFileSync("src/domains/colors/registry.ts", "utf8");
const compMap = new Map();
for (const m of regSrc.matchAll(/\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",[^}]*category:\s*"([^"]+)",[^}]*component:\s*([A-Za-z0-9_]+),\s*status:\s*"(live|soon)"/g)) {
  if (KEEP_SET.has(m[1])) {
    compMap.set(m[1], { name: m[2], category: m[3], component: m[4] });
  }
}

// Group by component to find near-duplicates among the 120
const byComp = new Map();
for (const slug of KEEP_SLUGS) {
  const c = compMap.get(slug)?.component || "(unknown)";
  if (!byComp.has(c)) byComp.set(c, []);
  byComp.get(c).push(slug);
}
const sharedComps = [...byComp.entries()].filter(([, arr]) => arr.length > 1);

// Check repeated FAQ questions across the 120
const faqQMap = new Map();
for (const [slug, seo] of seoMap.entries()) {
  for (const f of seo.faqs || []) {
    const q = (f.q || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (!faqQMap.has(q)) faqQMap.set(q, []);
    faqQMap.get(q).push(slug);
  }
}
const repeatedFaqs = [...faqQMap.entries()].filter(([, arr]) => arr.length > 1);

// Check Jaccard similarity across the 120
const words = (s) => new Set((s || "").toLowerCase().match(/[a-z0-9]+/g) || []);
const wordSets = new Map([...seoMap.entries()].map(([s, o]) => [s, words(o.content)]));
const highSim = [];
for (let i = 0; i < KEEP_SLUGS.length; i++) {
  for (let j = i + 1; j < KEEP_SLUGS.length; j++) {
    const a = wordSets.get(KEEP_SLUGS[i]);
    const b = wordSets.get(KEEP_SLUGS[j]);
    let inter = 0;
    for (const w of a) if (b.has(w)) inter++;
    const sim = inter / (a.size + b.size - inter);
    if (sim >= 0.45) {
      highSim.push({ a: KEEP_SLUGS[i], b: KEEP_SLUGS[j], sim: Number(sim.toFixed(3)) });
    }
  }
}
highSim.sort((x, y) => y.sim - x.sim);

// Check word counts & potential content flags
const contentStats = KEEP_SLUGS.map((slug, idx) => {
  const seo = seoMap.get(slug);
  const meta = compMap.get(slug);
  const contentWords = (seo?.content || "").trim().split(/\s+/).filter(Boolean).length;
  const totalWords = [
    seo?.intro || "",
    seo?.content || "",
    seo?.whenToUse || "",
    ...(seo?.howTo || []).map((h) => (typeof h === "string" ? h : h.step || "")),
    ...(seo?.faqs || []).flatMap((f) => [f.q || "", f.a || ""]),
  ]
    .join(" ")
    .replace(/\{\{[^|{}]+\|([^{}]+)\}\}/g, "$1")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return {
    idx: idx + 1,
    slug,
    name: meta?.name || slug,
    category: meta?.category || "",
    component: meta?.component || "",
    contentWords,
    totalWords,
    faqCount: (seo?.faqs || []).length,
    howToCount: (seo?.howTo || []).length,
  };
});

fs.writeFileSync(
  "audit-tmp/stage5-analysis.json",
  JSON.stringify({ sharedComps, repeatedFaqs, highSim: highSim.slice(0, 30), contentStats }, null, 2)
);
console.log({
  totalLive: KEEP_SLUGS.length,
  sharedCompGroups: sharedComps.length,
  repeatedFaqsCount: repeatedFaqs.length,
  highSimPairsAbove45Pct: highSim.length,
  topSimPairs: highSim.slice(0, 10),
  minContentWords: Math.min(...contentStats.map((x) => x.contentWords)),
  maxContentWords: Math.max(...contentStats.map((x) => x.contentWords)),
});
