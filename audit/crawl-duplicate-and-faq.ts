import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import * as cheerio from "cheerio";
import { LIVE_CALCULATORS } from "../src/domains/calculator/scope";

const BASE = "http://localhost:3000";
const CONCURRENCY = 16;

function sha256(s: string): string {
  return crypto.createHash("sha256").update(s).digest("hex");
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeText(text: string, toolNames: string[]): string {
  let t = text.replace(/\s+/g, " ").trim().toLowerCase();
  for (const name of toolNames) {
    const clean = name.trim().toLowerCase();
    if (clean.length >= 3) {
      t = t.replace(new RegExp(escapeRegExp(clean), "gi"), "<TOOL>");
    }
  }
  // Replace currency/numbers/percentages
  t = t.replace(/[$€£¥]?\s*\d[\d,]*(?:\.\d+)?%?/g, "<NUM>");
  t = t.replace(/\s+/g, " ").trim();
  return t;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

interface PageResult {
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  status: number;
  error?: string;
  hasFaqJsonLd: boolean;
  faqJsonLdCount: number;
  detailsCount: number;
  accordionCount: number;
  paragraphHashes: { hash: string; words: number; norm: string; raw: string }[];
  faqQuestions: { hash: string; norm: string; raw: string }[];
  totalParagraphWords: number;
}

async function fetchPage(calc: typeof LIVE_CALCULATORS[0]): Promise<PageResult> {
  const url = `${BASE}/calculator/${calc.slug}`;
  try {
    const res = await fetch(url);
    const html = await res.text();
    const $ = cheerio.load(html);

    // 1. JSON-LD FAQPage
    let hasFaqJsonLd = false;
    let faqJsonLdCount = 0;
    const jsonLdQuestions: string[] = [];
    $('script[type="application/ld+json"]').each((_, el) => {
      try {
        const raw = $(el).html() || "";
        const data = JSON.parse(raw);
        const items = Array.isArray(data) ? data : [data];
        for (const item of items) {
          if (item && item["@type"] === "FAQPage" && Array.isArray(item.mainEntity)) {
            hasFaqJsonLd = true;
            faqJsonLdCount += item.mainEntity.length;
            for (const q of item.mainEntity) {
              if (q && typeof q.name === "string") {
                jsonLdQuestions.push(q.name);
              }
            }
          }
        }
      } catch {
        // ignore invalid json-ld
      }
    });

    // 2. Visible <details> and accordion inside <main>
    const main = $("main");
    const detailsEls = main.find("details");
    const detailsCount = detailsEls.length;
    const accordionEls = main.find('button[aria-expanded]');
    const accordionCount = accordionEls.length;

    // Tool names for normalization
    const h1 = main.find("h1").first().text().trim();
    const toolNames = Array.from(
      new Set([
        calc.name || "",
        h1,
        calc.slug.replace(/-/g, " "),
      ].filter((x) => x.length >= 3))
    ).sort((a, b) => b.length - a.length);

    // 3. Paragraphs in <main>
    const paragraphHashes: { hash: string; words: number; norm: string; raw: string }[] = [];
    main.find("p").each((_, el) => {
      const raw = $(el).text().replace(/\s+/g, " ").trim();
      const words = countWords(raw);
      if (words === 0) return;
      const norm = normalizeText(raw, toolNames);
      paragraphHashes.push({ hash: sha256(norm), words, norm, raw });
    });

    // 4. FAQ questions (prefer visible details>summary or accordion, fallback/union with JSON-LD)
    const visibleQuestions: string[] = [];
    detailsEls.each((_, el) => {
      const q = $(el).find("summary").first().text().replace(/\s+/g, " ").trim();
      if (q) visibleQuestions.push(q);
    });
    if (visibleQuestions.length === 0 && accordionCount > 0) {
      accordionEls.each((_, el) => {
        const q = $(el).text().replace(/\s+/g, " ").trim();
        if (q) visibleQuestions.push(q);
      });
    }
    const qList = visibleQuestions.length > 0 ? visibleQuestions : jsonLdQuestions;
    const faqQuestions = qList.map((raw) => {
      const norm = normalizeText(raw, toolNames);
      return { hash: sha256(norm), norm, raw };
    });

    const totalParagraphWords = paragraphHashes.reduce((s, p) => s + p.words, 0);

    return {
      slug: calc.slug,
      name: calc.name || calc.slug,
      category: calc.category || "uncategorized",
      subcategory: calc.subcategory || "uncategorized",
      status: res.status,
      hasFaqJsonLd,
      faqJsonLdCount,
      detailsCount,
      accordionCount,
      paragraphHashes,
      faqQuestions,
      totalParagraphWords,
    };
  } catch (err: any) {
    return {
      slug: calc.slug,
      name: calc.name || calc.slug,
      category: calc.category || "uncategorized",
      subcategory: calc.subcategory || "uncategorized",
      status: 0,
      error: err?.message || String(err),
      hasFaqJsonLd: false,
      faqJsonLdCount: 0,
      detailsCount: 0,
      accordionCount: 0,
      paragraphHashes: [],
      faqQuestions: [],
      totalParagraphWords: 0,
    };
  }
}

async function main() {
  const start = Date.now();
  const total = LIVE_CALCULATORS.length;
  console.log(`Starting crawl of ${total} live calculator pages (concurrency=${CONCURRENCY})...`);

  const results: PageResult[] = new Array(total);
  let idx = 0;

  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= total) break;
      results[i] = await fetchPage(LIVE_CALCULATORS[i]);
      if ((i + 1) % 250 === 0) {
        console.log(`  Processed ${i + 1}/${total}...`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const elapsedSec = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`Crawled ${results.length}/${total} in ${elapsedSec}s`);

  const errors = results.filter((r) => r.status !== 200 || r.error);
  console.log(`Non-200 or errors: ${errors.length}`);

  // Item 3 FAQ totals by method
  const pagesWithFaqJsonLd = results.filter((r) => r.hasFaqJsonLd).length;
  const totalFaqJsonLd = results.reduce((s, r) => s + r.faqJsonLdCount, 0);
  const totalDetails = results.reduce((s, r) => s + r.detailsCount, 0);
  const pagesWithDetails = results.filter((r) => r.detailsCount > 0).length;
  const totalAccordion = results.reduce((s, r) => s + r.accordionCount, 0);
  const pagesWithAccordion = results.filter((r) => r.accordionCount > 0).length;

  console.log(`\nFAQ Breakdown across ${results.length} pages:`);
  console.log(`  Pages with FAQPage JSON-LD: ${pagesWithFaqJsonLd}`);
  console.log(`  Total FAQPage JSON-LD questions: ${totalFaqJsonLd}`);
  console.log(`  Total <details> elements in <main>: ${totalDetails} (across ${pagesWithDetails} pages)`);
  console.log(`  Total button[aria-expanded] in <main>: ${totalAccordion} (across ${pagesWithAccordion} pages)`);

  // Item 4: Count page occurrences per paragraph hash and FAQ question hash
  const paraPages = new Map<string, { pages: Set<string>; norm: string; sample: string }>();
  const faqPages = new Map<string, { pages: Set<string>; norm: string; sample: string }>();

  for (const r of results) {
    for (const p of r.paragraphHashes) {
      let entry = paraPages.get(p.hash);
      if (!entry) {
        entry = { pages: new Set(), norm: p.norm, sample: p.raw };
        paraPages.set(p.hash, entry);
      }
      entry.pages.add(r.slug);
    }
    for (const q of r.faqQuestions) {
      let entry = faqPages.get(q.hash);
      if (!entry) {
        entry = { pages: new Set(), norm: q.norm, sample: q.raw };
        faqPages.set(q.hash, entry);
      }
      entry.pages.add(r.slug);
    }
  }

  // Shared by 5 or more OTHER pages => total pages >= 6
  const sharedParaHashes = new Set<string>();
  for (const [h, info] of paraPages.entries()) {
    if (info.pages.size >= 6) {
      sharedParaHashes.add(h);
    }
  }

  // Per-page metrics & classification
  type ClassType = "A" | "B" | "C";
  const pageMetrics = results.map((r) => {
    const sharedWords = r.paragraphHashes
      .filter((p) => sharedParaHashes.has(p.hash))
      .reduce((s, p) => s + p.words, 0);
    const pctShared = r.totalParagraphWords > 0 ? (sharedWords / r.totalParagraphWords) * 100 : 0;
    let cls: ClassType = "A";
    if (pctShared > 60) cls = "C";
    else if (pctShared >= 20) cls = "B";
    return {
      slug: r.slug,
      category: r.category,
      subcategory: r.subcategory,
      totalParagraphWords: r.totalParagraphWords,
      sharedParagraphWords: sharedWords,
      pctShared: Number(pctShared.toFixed(2)),
      classification: cls,
    };
  });

  const classCounts = {
    A: pageMetrics.filter((p) => p.classification === "A").length,
    B: pageMetrics.filter((p) => p.classification === "B").length,
    C: pageMetrics.filter((p) => p.classification === "C").length,
  };
  console.log(`\nClassification counts (A <20%, B 20-60%, C >60%):`, classCounts);

  // Top 25 repeated paragraphs
  const top25Paragraphs = [...paraPages.entries()]
    .map(([hash, info]) => ({ hash, pageCount: info.pages.size, norm: info.norm, sample: info.sample }))
    .sort((a, b) => b.pageCount - a.pageCount)
    .slice(0, 25);

  // Top 25 repeated FAQ questions
  const top25Faqs = [...faqPages.entries()]
    .map(([hash, info]) => ({ hash, pageCount: info.pages.size, norm: info.norm, sample: info.sample }))
    .sort((a, b) => b.pageCount - a.pageCount)
    .slice(0, 25);

  // Group by category and subcategory
  const byCategory: Record<string, { count: number; sumPct: number; A: number; B: number; C: number }> = {};
  const bySubcategory: Record<string, { category: string; subcategory: string; count: number; sumPct: number; A: number; B: number; C: number }> = {};

  for (const p of pageMetrics) {
    if (!byCategory[p.category]) byCategory[p.category] = { count: 0, sumPct: 0, A: 0, B: 0, C: 0 };
    byCategory[p.category].count++;
    byCategory[p.category].sumPct += p.pctShared;
    byCategory[p.category][p.classification]++;

    const subKey = `${p.category}/${p.subcategory}`;
    if (!bySubcategory[subKey]) bySubcategory[subKey] = { category: p.category, subcategory: p.subcategory, count: 0, sumPct: 0, A: 0, B: 0, C: 0 };
    bySubcategory[subKey].count++;
    bySubcategory[subKey].sumPct += p.pctShared;
    bySubcategory[subKey][p.classification]++;
  }

  // Write CSV
  const csvHeader = "slug,category,subcategory,total_paragraph_words,shared_paragraph_words,pct_shared,classification";
  const csvLines = pageMetrics.map((p) =>
    [p.slug, p.category, p.subcategory, p.totalParagraphWords, p.sharedParagraphWords, p.pctShared, p.classification].join(",")
  );
  fs.writeFileSync(path.join(__dirname, "duplicate-content-by-page.csv"), [csvHeader, ...csvLines].join("\n"));

  // Write Summary JSON
  const summary = {
    processed: results.length,
    total,
    errors: errors.length,
    faqBreakdown: {
      pagesWithFaqJsonLd,
      totalFaqJsonLd,
      totalDetails,
      pagesWithDetails,
      totalAccordion,
      pagesWithAccordion,
    },
    classCounts,
    top25Paragraphs,
    top25Faqs,
    byCategory: Object.entries(byCategory).map(([cat, v]) => ({
      category: cat,
      count: v.count,
      avgPctShared: Number((v.sumPct / v.count).toFixed(2)),
      A: v.A,
      B: v.B,
      C: v.C,
    })).sort((a, b) => b.avgPctShared - a.avgPctShared),
    bySubcategory: Object.values(bySubcategory).map((v) => ({
      category: v.category,
      subcategory: v.subcategory,
      count: v.count,
      avgPctShared: Number((v.sumPct / v.count).toFixed(2)),
      A: v.A,
      B: v.B,
      C: v.C,
    })).sort((a, b) => b.avgPctShared - a.avgPctShared),
  };
  fs.writeFileSync(path.join(__dirname, "duplicate-content-summary.json"), JSON.stringify(summary, null, 2));
  console.log(`Wrote audit/duplicate-content-by-page.csv and audit/duplicate-content-summary.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
