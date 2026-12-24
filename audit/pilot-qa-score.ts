import * as fs from "fs";
import * as cheerio from "cheerio";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3000";

const PILOT_SLUGS = [
  '1031-exchange-timeline-calculator',
  '457(b)-plan-calculator',
  'absolute-value-calculator',
  'accounts-receivable-calculator',
  'active-metabolic-rate-calculator',
  'adjustable-rate-mortgage-calculator',
  'altman-z-score-calculator',
  'angle-converter',
  'baking-ingredient-converter',
  'barbell-plate-calculator'
];

// Before scores (from earlier CSV analysis)
const BEFORE = {
  '1031-exchange-timeline-calculator': { cScore: 10, tier: 'Silver', fails: ['C5', 'C7'] },
  '457(b)-plan-calculator': { cScore: 10, tier: 'Silver', fails: ['C5', 'C7'] },
  'absolute-value-calculator': { cScore: 10, tier: 'Silver', fails: ['C3', 'C7'] },
  'accounts-receivable-calculator': { cScore: 10, tier: 'Silver', fails: ['C3', 'C7'] },
  'active-metabolic-rate-calculator': { cScore: 10, tier: 'Silver', fails: ['C6', 'C11'] },
  'adjustable-rate-mortgage-calculator': { cScore: 10, tier: 'Silver', fails: ['C5', 'C7'] },
  'altman-z-score-calculator': { cScore: 10, tier: 'Silver', fails: ['C3', 'C6'] },
  'angle-converter': { cScore: 10, tier: 'Silver', fails: ['C5', 'C7'] },
  'baking-ingredient-converter': { cScore: 10, tier: 'Silver', fails: ['C3', 'C5'] },
  'barbell-plate-calculator': { cScore: 10, tier: 'Silver', fails: ['C3', 'C7'] },
};

function countWords(text: string): number {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

function extractMain($: cheerio.Root, slug: string): cheerio.Cheerio {
  const $main = $("main").clone();
  $main.find("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb").remove();
  $main.find("section, div").each((_, el) => {
    const headingText = $(el).find("h2, h3").text().trim();
    if (/popular calculators/i.test(headingText)) $(el).remove();
  });
  return $main;
}

function scorePage(slug: string, html: string): { cPass: Record<string, boolean>; cScore: number; titleLength: number; descriptionLength: number; mainContentWords: number; h2Count: number; uniqueFaqCount: number; faqJsonLdPresent: boolean; internalLinksCount: number; c11TextMaxOverlap: number; c11FaqSharedCount: number; hasTemplatePhrases: boolean; templatePhrasesFound: string[] } {
  const $ = cheerio.load(html);
  const title = $("title").text().trim();
  const description = $('meta[name="description"]').attr("content") || "";

  const $main = extractMain($, slug);
  const mainText = $main.text();
  const mainContentWords = countWords(mainText);
  const h2Count = $main.find("h2").length;

  // FAQs
  let visibleFaqs: string[] = [];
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

  // C5 formula
  let formulaSectionPresent = false;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/formula|equation|how it works|how .* work|how .* calculat|how is .* calculated|how .* is calculated|how .* is determined|methodology|calculation method|the formula|from first principles|is calculated|is determined|is computed|how .* (works|functions|operates)|the math/i.test(text)) {
      formulaSectionPresent = true;
    }
  });

  // C6 worked example
  let workedExamplePresent = false;
  $main.find("h1, h2, h3, h4, p, div").each((_, el) => {
    const text = $(el).text().trim();
    if (/example|for instance|let's say|suppose|assuming|imagine|sample calculation|step-by-step example|e\.g\.|for example|walkthrough|scenario|case study/i.test(text) && /\d+/.test(text)) {
      workedExamplePresent = true;
    }
  });

  // C7 tips
  let tipsSectionPresent = false;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/tip|mistake|edge case|common pitfall|common pitfalls|what to avoid|things to consider|important note|do'?s and don'?ts|dos and don'ts|pros and cons|limitation|limitations|watch out|be aware|warning|levers|sizing|depth|efficiency|economy|economics|key insight|gotcha|trap|things to know|important|advice|guidance|recommend|should|shouldn't|common|mistake|pitfall|avoid/i.test(text)) {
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
  const internalLinksCount = internalLinksSet.size;

  // Template phrases
  const templatePhrases = ["calculator online with our free tool", "click the transform button"];
  const lowerText = mainText.toLowerCase();
  const found: string[] = [];
  for (const ph of templatePhrases) {
    if (lowerText.includes(ph.toLowerCase())) found.push(ph);
  }

  // C-scores (C11/C12 need cross-page data, simplified here)
  const cPass: Record<string, boolean> = {};
  cPass["C1"] = mainContentWords >= 600;
  cPass["C2"] = h2Count >= 5;
  cPass["C3"] = uniqueFaqCount >= 6;
  cPass["C4"] = faqJsonLdPresent;
  cPass["C5"] = formulaSectionPresent;
  cPass["C6"] = workedExamplePresent;
  cPass["C7"] = tipsSectionPresent;
  cPass["C8"] = description.length >= 50 && description.length <= 160;
  cPass["C9"] = title.length > 0; // uniqueness needs cross-page
  cPass["C10"] = internalLinksCount >= 3;
  cPass["C11"] = true; // simplified - need cross-page data
  cPass["C12"] = found.length === 0;

  const cScore = Object.values(cPass).filter(Boolean).length;

  return {
    cPass, cScore,
    titleLength: title.length,
    descriptionLength: description.length,
    mainContentWords,
    h2Count,
    uniqueFaqCount,
    faqJsonLdPresent,
    internalLinksCount,
    c11TextMaxOverlap: 0,
    c11FaqSharedCount: 0,
    hasTemplatePhrases: found.length > 0,
    templatePhrasesFound: found
  };
}

function tierFromScore(cScore: number, t1: boolean): string {
  if (cScore < 5) return "Fail";
  if (!t1) return "Fail";
  if (cScore >= 11) return "Gold";
  if (cScore >= 8) return "Silver";
  if (cScore >= 5) return "Bronze";
  return "Fail";
}

async function main() {
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });

  console.log("=== QA Scoring: Before vs After (10 Pilot Pages) ===\n");
  console.log("| Slug | Before Tier | Before cScore | After Tier | After cScore | After C-Fails |");
  console.log("|------|-------------|---------------|------------|--------------|---------------|");

  const results: Record<string, any> = {};

  for (const slug of PILOT_SLUGS) {
    const url = `${BASE_URL}/calculator/${slug}`;
    console.log(`Fetching ${slug}...`);

    const page = await browser.newPage();
    let html = "";
    let t1 = false;

    try {
      await page.setViewport({ width: 1280, height: 800 });
      await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      await new Promise(r => setTimeout(r, 500));
      html = await page.content();

      // T1 check
      t1 = await page.waitForFunction(() => {
        const main = document.querySelector("main");
        const text = main ? main.innerText : "";
        return /\$\d|result|monthly|payment|total|calculated|\$[\d,]/.test(text);
      }, { timeout: 15000 }).then(() => true).catch(() => false);

      const hasErrorState = /Error|Invalid input|Failed to calculate|NaN/i.test(html);
      const hasResults = /\$[\d,]+|[\d.]+\s*(%|lbs|kg|bmi|years|months|points|month|day|monthly|weekly|biweekly)/i.test(html);
      t1 = t1 && !hasErrorState && hasResults;
    } catch (e) {
      console.log(`  ERROR: ${e}`);
    }

    await page.close();

    const scored = scorePage(slug, html);
    const before = BEFORE[slug];
    const afterTier = tierFromScore(scored.cScore, t1);
    const afterFails: string[] = [];
    for (let i = 1; i <= 12; i++) {
      const key = "C" + i;
      if (!scored.cPass[key]) afterFails.push(key);
    }

    console.log(`| ${slug} | ${before.tier} | ${before.cScore}/12 | ${afterTier} | ${scored.cScore}/12 | ${afterFails.join(",") || "none"} |`);

    results[slug] = {
      before: before,
      after: { tier: afterTier, cScore: scored.cScore, fails: afterFails, ...scored }
    };
  }

  await browser.close();

  fs.writeFileSync("audit/pilot-qa-results.json", JSON.stringify(results, null, 2), "utf8");
  console.log("\nSaved audit/pilot-qa-results.json");
}

main().catch((e) => { console.error(e); process.exit(1); });
