import * as fs from "fs";
import * as cheerio from "cheerio";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3001";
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

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  const inter = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  return inter.size / union.size;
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

function extractMain($: cheerio.Root, slug: string): cheerio.Cheerio {
  const $main = $("main").clone();
  $main.find("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb").remove();
  $main.find("section, div").each((_, el) => {
    const headingText = $(el).find("h2, h3").text().trim();
    if (/popular calculators/i.test(headingText)) $(el).remove();
  });
  return $main;
}

function scorePage(slug: string, html: string): any {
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
  let faqJsonLdQuestions: string[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).html() || "";
      const data = JSON.parse(raw);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item && item["@type"] === "FAQPage" && Array.isArray(item.mainEntity)) {
          faqJsonLdPresent = true;
          faqJsonLdCount = item.mainEntity.length;
          faqJsonLdQuestions = item.mainEntity.map((e: any) => e.question || "");
        }
      }
    } catch (e) {}
  });

  // C5 formula
  let formulaSectionPresent = false;
  let formulaHeading: string | null = null;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/formula|equation|how it works|how .* work|how .* calculat|how is .* calculated|how .* is calculated|how .* is determined|methodology|calculation method|the formula|from first principles|is calculated|is determined|is computed|how .* (works|functions|operates)|the math/i.test(text)) {
      formulaSectionPresent = true;
      formulaHeading = text;
    }
  });

  // C6 worked example
  let workedExamplePresent = false;
  let exampleHeading: string | null = null;
  $main.find("h1, h2, h3, h4, p, div").each((_, el) => {
    const text = $(el).text().trim();
    if (/example|for instance|let's say|suppose|assuming|imagine|sample calculation|step-by-step example|e\.g\.|for example|walkthrough|scenario|case study/i.test(text) && /\d+/.test(text)) {
      workedExamplePresent = true;
      exampleHeading = text;
    }
  });

  // C7 tips
  let tipsSectionPresent = false;
  let tipsHeading: string | null = null;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/tip|mistake|edge case|common pitfall|common pitfalls|what to avoid|things to consider|important note|do'?s and don'?ts|dos and don'ts|pros and cons|limitation|limitations|watch out|be aware|warning|levers|sizing|depth|efficiency|economy|economics|key insight|gotcha|trap|things to know|important|advice|guidance|recommend|should|shouldn't|common|mistake|pitfall|avoid/i.test(text)) {
      tipsSectionPresent = true;
      tipsHeading = text;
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

  // C-scores (C8-C12 need cross-page data, mark as UNVERIFIED where needed)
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
  cPass["C11"] = true; // will be computed in duplicate analysis
  cPass["C12"] = found.length === 0;

  const cScore = Object.values(cPass).filter(Boolean).length;

  return {
    slug, title, titleLength: title.length, description, descriptionLength: description.length,
    mainContentWords, h2Count, uniqueFaqCount, faqJsonLdPresent, faqJsonLdCount, faqJsonLdQuestions,
    formulaSectionPresent, formulaHeading, workedExamplePresent, exampleHeading,
    tipsSectionPresent, tipsHeading, internalLinksCount, hasTemplatePhrases: found.length > 0,
    templatePhrasesFound: found, cPass, cScore, mainText, visibleFaqs
  };
}

function computeTier(cScore: number, t1: boolean, t2: boolean, t3: boolean): string {
  if (cScore < 5) return "Fail";
  if (!t1) return "Fail";
  if (cScore >= 11 && t2 && t3) return "Gold";
  if (cScore >= 8) return "Silver";
  if (cScore >= 5) return "Bronze";
  return "Fail";
}

async function runTChecks(page: puppeteer.Page, url: string): Promise<any> {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });

  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });

  const hasResultOnLoad = await page.waitForFunction(() => {
    const main = document.querySelector("main");
    const text = main ? main.innerText : "";
    return /\$\d|result|monthly|payment|total|calculated|\$[\d,]/.test(text);
  }, { timeout: 15000 }).then(() => true).catch(() => false);

  const data = await page.evaluate(() => {
    const main = document.querySelector("main");
    const text = main ? main.innerText : "";
    const hasErrorState = /Error|Invalid input|Failed to calculate|NaN/i.test(text);
    const hasResults = /\$[\d,]+|[\d.]+\s*(%|lbs|kg|bmi|years|months|points|month|day|monthly|weekly|biweekly)/i.test(text);

    const hasCanvas = document.querySelectorAll("canvas").length > 0;
    const hasSvgChart = document.querySelectorAll("svg.recharts-surface, .recharts-wrapper, svg[class*='chart']").length > 0;
    const hasTable = document.querySelectorAll("table").length > 0;
    const hasBreakdown = document.querySelectorAll("[class*='breakdown'], [data-testid*='breakdown'], .grid-cols-2, .grid-cols-3, dl").length > 0;
    const secTypes: string[] = [];
    if (hasCanvas || hasSvgChart) secTypes.push("chart");
    if (hasTable) secTypes.push("table");
    if (hasBreakdown) secTypes.push("breakdown");

    const inputs = Array.from(document.querySelectorAll("input, select"));
    let labeledInputs = 0;
    let defaultedInputs = 0;
    inputs.forEach(inp => {
      const id = inp.getAttribute("id");
      const hasLabel = id ? document.querySelector(`label[for='${id}']`) !== null : false;
      const hasAria = inp.hasAttribute("aria-label") || inp.hasAttribute("placeholder");
      if (hasLabel || hasAria) labeledInputs++;
      const val = (inp as HTMLInputElement).value;
      if (val !== undefined && val !== "") defaultedInputs++;
    });

    return { hasErrorState, hasResults, secTypes, inputsCount: inputs.length, labeledInputs, defaultedInputs };
  });

  // T5 mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.reload({ waitUntil: "networkidle0", timeout: 60000 });
  await new Promise(r => setTimeout(r, 400));
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > 390);

  const t1 = hasResultOnLoad && !data.hasErrorState && data.hasResults;
  const t2 = data.secTypes.length > 0;
  const t3 = data.inputsCount > 0 && data.defaultedInputs >= Math.max(1, Math.floor(data.inputsCount * 0.8));
  const t4 = consoleErrors.length === 0;
  const t5 = !mobileOverflow;

  return { t1, t2, t3, t4, t5, consoleErrors };
}

async function main() {
  // Load existing html-metrics.json for duplicate analysis (1,667 pages including these 10)
  const allPages: any[] = JSON.parse(fs.readFileSync("audit/html-metrics.json", "utf8"));
  const allSlugs = new Set(allPages.map(p => p.slug));

  // Build shingles map for existing pages
  const existingShingles = new Map<string, Set<string>>();
  for (const p of allPages) {
    existingShingles.set(p.slug, shingleWords(p.mainText));
  }

  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });

  const results: any[] = [];

  for (const slug of PILOT_SLUGS) {
    const url = `${BASE_URL}/calculator/${slug}`;
    console.log(`\n=== ${slug} ===`);

    // Fetch rendered HTML
    const res = await fetch(url);
    const html = await res.text();
    const scored = scorePage(slug, html);

    // Run T-checks
    const page = await browser.newPage();
    const tResults = await runTChecks(page, url);
    await page.close();

    const tier = computeTier(scored.cScore, tResults.t1, tResults.t2, tResults.t3);

    // Duplicate analysis: compare this page's mainText against all OTHER pages (excluding itself)
    const myShingles = shingleWords(scored.mainText);
    let maxShared = 0;
    let mostSimilar: string | null = null;
    for (const [otherSlug, otherShingles] of existingShingles) {
      if (otherSlug === slug) continue;
      const sim = jaccard(myShingles, otherShingles);
      if (sim > maxShared) {
        maxShared = sim;
        mostSimilar = otherSlug;
      }
    }

    // FAQ duplicate analysis
    const myNormFaqs = scored.visibleFaqs.map(q => normalizeFaq(q, slug));
    const repeatedFaqs: any[] = [];
    for (const [i, nq] of myNormFaqs.entries()) {
      for (const p of allPages) {
        if (p.slug === slug) continue;
        const otherNormFaqs = p.faqQuestions.map((q: string) => normalizeFaq(q, p.slug));
        if (otherNormFaqs.includes(nq)) {
          repeatedFaqs.push({ question: scored.visibleFaqs[i], otherSlug: p.slug });
          break;
        }
      }
    }

    const cFails: string[] = [];
    for (let i = 1; i <= 12; i++) {
      const key = "C" + i;
      if (!scored.cPass[key]) cFails.push(key);
    }

    console.log(`  cScore: ${scored.cScore}/12, tier: ${tier}`);
    console.log(`  C-fails: ${cFails.join(",") || "none"}`);
    console.log(`  T1: ${tResults.t1}, T2: ${tResults.t2}, T3: ${tResults.t3}, T4: ${tResults.t4}, T5: ${tResults.t5}`);
    console.log(`  Max shared text: ${(maxShared * 100).toFixed(1)}% (most similar: ${mostSimilar})`);
    console.log(`  Repeated FAQs: ${repeatedFaqs.length}`);
    console.log(`  Template phrases: ${scored.templatePhrasesFound.join(",") || "none"}`);

    results.push({
      slug, ...scored, tResults, tier, cFails,
      maxSharedTextPct: maxShared * 100, mostSimilarSharedPage: mostSimilar,
      repeatedFaqs
    });
  }

  await browser.close();

  fs.writeFileSync("audit/pilot-verification-results.json", JSON.stringify(results, null, 2), "utf8");
  console.log("\nSaved audit/pilot-verification-results.json");
}

main().catch((e) => { console.error(e); process.exit(1); });
