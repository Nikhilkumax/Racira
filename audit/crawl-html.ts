import * as fs from "fs";
import * as path from "path";
import * as cheerio from "cheerio";

const BASE_URL = "http://localhost:3000";
const CONCURRENCY = 8;
const RETRIES = 2;

interface PageMetrics {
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

function countWords(text: string): number {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

function shingleWords(text: string): Set<string> {
  const words = text.replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const set = new Set<string>();
  for (let i = 0; i < words.length - 2; i++) {
    set.add(words.slice(i, i + 3).join(" "));
  }
  return set;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  const inter = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  return inter.size / union.size;
}

async function fetchWithRetry(url: string, retries: number): Promise<string> {
  let lastErr: any;
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url);
      return await res.text();
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastErr;
}

function extractMain($: cheerio.Root, slug: string): cheerio.Cheerio {
  const $main = $("main").clone();
  $main.find("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb").remove();
  $main.find("section, div").each((_, el) => {
    const headingText = $(el).find("h2, h3").text().trim();
    if (/popular calculators/i.test(headingText)) {
      $(el).remove();
    }
  });
  return $main;
}

function extractMetrics(slug: string, html: string, status: number): PageMetrics {
  const $ = cheerio.load(html);
  const title = $("title").text().trim();
  const description = $('meta[name="description"]').attr("content") || "";

  const $main = extractMain($, slug);
  const mainText = $main.text();
  const mainContentWords = countWords(mainText);
  const h2Count = $main.find("h2").length;

  // Visible FAQs
  const visibleFaqs: string[] = [];
  $main.find("details").each((_, el) => {
    const q = $(el).find("summary").text().trim();
    if (q) visibleFaqs.push(q);
  });
  if (visibleFaqs.length === 0) {
    $main.find("[data-radix-accordion-trigger], .faq-item, [class*='faq'] button, h3, h4").each((_, el) => {
      const q = $(el).text().trim();
      if (q && q.length > 5 && q.length < 200) visibleFaqs.push(q);
    });
  }
  const uniqueFaqCount = Array.from(new Set(visibleFaqs)).length;

  // FAQPage JSON-LD
  let faqJsonLdPresent = false;
  let faqJsonLdCount = 0;
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).html() || "";
      const data = JSON.parse(raw);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item && item["@type"] === "FAQPage" && Array.isArray(item.mainEntity)) {
          faqJsonLdPresent = true;
          faqJsonLdCount = item.mainEntity.length;
        }
      }
    } catch (e) {}
  });

  // Formula section
  let formulaSectionPresent = false;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/formula|equation|how it works|how .* work|how .* calculat|how is .* calculated|how .* is calculated|how .* is determined|methodology|calculation method|the formula|from first principles|is calculated|is determined|is computed|how .* (works|functions|operates)|the math/i.test(text)) {
      formulaSectionPresent = true;
    }
  });

  // Worked example
  let workedExamplePresent = false;
  $main.find("h1, h2, h3, h4, p, div").each((_, el) => {
    const text = $(el).text().trim();
    if (/example|for instance|let's say|suppose|assuming|imagine|sample calculation|step-by-step example|e\.g\.|for example|walkthrough|scenario|case study/i.test(text) && /\d+/.test(text)) {
      workedExamplePresent = true;
    }
  });

  // Tips section
  let tipsSectionPresent = false;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/tip|mistake|edge case|common pitfall|what to avoid|things to consider|important note|do'?s and don'?ts|pros and cons|limitation|watch out|be aware|warning|levers|sizing|depth|efficiency|economy|economics|key insight|gotcha|trap|things to know|important|advice|guidance|recommend|should|shouldn't|common|mistake|pitfall|avoid/i.test(text)) {
      tipsSectionPresent = true;
    }
  });

  // Internal links
  const internalLinksSet = new Set<string>();
  $main.find("a[href^='/calculator/']").each((_, el) => {
    const href = $(el).attr("href") || "";
    const match = href.match(/\/calculator\/([a-z0-9-]+)/);
    if (match && match[1] && match[1] !== slug) {
      internalLinksSet.add(match[1]);
    }
  });
  const internalLinks = Array.from(internalLinksSet);

  // Template phrases
  const templatePhrases = ["calculator online with our free tool", "click the transform button"];
  const lowerText = mainText.toLowerCase();
  const found: string[] = [];
  for (const ph of templatePhrases) {
    if (lowerText.includes(ph.toLowerCase())) found.push(ph);
  }

  return {
    slug,
    inSitemap: false, // filled later
    category: null,
    subcategory: null,
    status,
    title,
    titleLength: title.length,
    description,
    descriptionLength: description.length,
    mainContentWords,
    h2Count,
    uniqueFaqCount,
    faqQuestions: visibleFaqs,
    faqJsonLdPresent,
    faqJsonLdCount,
    workedExamplePresent,
    formulaSectionPresent,
    tipsSectionPresent,
    internalLinksCount: internalLinks.length,
    internalLinks,
    mainText,
    hasTemplatePhrases: found.length > 0,
    templatePhrasesFound: found
  };
}

async function main() {
  // 1. Build slug lists
  const allLines = fs.readFileSync("audit/discoverable-slugs.txt", "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const allDiscoverable = Array.from(new Set(allLines));
  const sitemapData = JSON.parse(fs.readFileSync("audit/sitemap-verification.json", "utf8"));
  const nonSitemapSlugs: string[] = sitemapData.discoverableMissingFromSitemap || [];
  const nonSitemapSet = new Set(nonSitemapSlugs);
  const sitemapSlugs = allDiscoverable.filter(s => !nonSitemapSet.has(s));
  console.log(`All discoverable (unique): ${allDiscoverable.length}`);
  console.log(`Sitemap slugs: ${sitemapSlugs.length}`);
  console.log(`Non-sitemap slugs: ${nonSitemapSlugs.length}`);

  // 2. Load category/subcategory from metadata CSV
  const catMap = new Map<string, { category: string; subcategory: string }>();
  function parseCsvLine(line: string): string[] {
    const fields: string[] = [];
    let i = 0;
    while (i < line.length) {
      if (line[i] === '"') {
        i++;
        let val = "";
        while (i < line.length) {
          if (line[i] === '"' && line[i + 1] === '"') { val += '"'; i += 2; continue; }
          if (line[i] === '"') { i++; break; }
          val += line[i++];
        }
        fields.push(val);
        if (i < line.length && line[i] === ",") i++;
      } else {
        const end = line.indexOf(",", i);
        if (end === -1) { fields.push(line.slice(i)); i = line.length; }
        else { fields.push(line.slice(i, end)); i = end + 1; }
      }
    }
    return fields;
  }

  const csv = fs.readFileSync("audit/calculator-metadata.csv", "utf8");
  const csvLines = csv.split(/\r?\n/).slice(1);
  for (const line of csvLines) {
    if (!line.trim()) continue;
    const cols = parseCsvLine(line);
    if (cols.length >= 10) {
      const slug = cols[0].trim();
      const category = cols[9].trim();
      const subcategory = cols[10].trim();
      if (slug) catMap.set(slug, { category, subcategory });
    }
  }

  // 3. Fetch HTML for all slugs
  const allSlugs = [...sitemapSlugs, ...nonSitemapSlugs];
  const results: PageMetrics[] = [];
  let idx = 0;

  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= allSlugs.length) break;
      const slug = allSlugs[i];
      const inSitemap = sitemapSlugs.includes(slug);
      const url = `${BASE_URL}/calculator/${slug}`;
      try {
        const html = await fetchWithRetry(url, RETRIES);
        const m = extractMetrics(slug, html, 200);
        m.inSitemap = inSitemap;
        const cat = catMap.get(slug);
        m.category = cat ? cat.category : null;
        m.subcategory = cat ? cat.subcategory : null;
        results.push(m);
        if (results.length % 100 === 0) console.log(`Fetched ${results.length}/${allSlugs.length}...`);
      } catch (e) {
        results.push({
          slug, inSitemap, category: null, subcategory: null, status: 0,
          error: String(e), title: "", titleLength: 0, description: "", descriptionLength: 0,
          mainContentWords: 0, h2Count: 0, uniqueFaqCount: 0, faqQuestions: [],
          faqJsonLdPresent: false, faqJsonLdCount: 0, workedExamplePresent: false,
          formulaSectionPresent: false, tipsSectionPresent: false, internalLinksCount: 0,
          internalLinks: [], mainText: "", hasTemplatePhrases: false, templatePhrasesFound: []
        });
      }
    }
  }

  const workers: Promise<void>[] = [];
  for (let w = 0; w < CONCURRENCY; w++) workers.push(worker());
  await Promise.all(workers);

  // Save
  fs.writeFileSync("audit/html-metrics.json", JSON.stringify(results, null, 2), "utf8");
  console.log(`Done. ${results.length} pages measured. Saved to audit/html-metrics.json.`);
  const failed = results.filter(r => r.error).length;
  console.log(`Failed fetches: ${failed}`);
}

main().catch((err) => {
  console.error("Crawl error:", err);
  process.exit(1);
});
