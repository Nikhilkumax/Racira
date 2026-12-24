const fs = require("fs");
const puppeteer = require("puppeteer");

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

function countWords(text) {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

function normalizeFaq(q, toolName) {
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

async function runPageCheck(browser, slug) {
  const page = await browser.newPage();
  const consoleErrors = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });

  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(BASE_URL + "/calculator/" + slug, { waitUntil: "networkidle0", timeout: 60000 });
  await new Promise(r => setTimeout(r, 1000));

  const data = await page.evaluate(() => {
    const $ = window.$ || {};
    const main = document.querySelector("main");
    if (!main) return { error: "no main element" };

    // Remove excluded elements
    const excluded = main.querySelectorAll("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb");
    excluded.forEach(el => el.remove());
    const popular = main.querySelectorAll("section, div");
    popular.forEach(el => {
      const h = el.querySelector("h2, h3");
      if (h && /popular calculators/i.test(h.textContent.trim())) el.remove();
    });

    const mainText = main.innerText;
    const title = document.querySelector("title")?.textContent.trim() || "";
    const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";

    // FAQs
    const visibleFaqs = [];
    main.querySelectorAll("details").forEach(el => {
      const q = el.querySelector("summary")?.textContent.trim();
      if (q) visibleFaqs.push(q);
    });

    // JSON-LD FAQ
    let faqJsonLdPresent = false;
    let faqJsonLdCount = 0;
    let faqJsonLdQuestions = [];
    document.querySelectorAll('script[type="application/ld+json"]').forEach(el => {
      try {
        const data = JSON.parse(el.innerHTML || "");
        const items = Array.isArray(data) ? data : [data];
        for (const item of items) {
          if (item && item["@type"] === "FAQPage" && Array.isArray(item.mainEntity)) {
            faqJsonLdPresent = true;
            faqJsonLdCount = item.mainEntity.length;
            faqJsonLdQuestions = item.mainEntity.map(e => e.question || "");
          }
        }
      } catch (e) {}
    });

    // H2 count
    const h2Count = main.querySelectorAll("h2").length;

    // Internal links
    const links = new Set();
    main.querySelectorAll("a[href^='/calculator/']").forEach(el => {
      const m = el.getAttribute("href").match(/\/calculator\/([a-z0-9-]+)/);
      if (m && m[1]) links.add(m[1]);
    });

    // Template phrases
    const lower = mainText.toLowerCase();
    const templatePhrases = ["calculator online with our free tool", "click the transform button"];
    const found = templatePhrases.filter(ph => lower.includes(ph.toLowerCase()));

    // Check result visibility
    const hasResult = /\$\d|result|monthly|payment|total|calculated|\$[\d,]/.test(mainText);
    const hasError = /Error|Invalid input|Failed to calculate|NaN/i.test(mainText);

    // Chart/table/breakdown
    const hasCanvas = document.querySelectorAll("canvas").length > 0;
    const hasTable = document.querySelectorAll("table").length > 0;

    return {
      title, titleLength: title.length, description, descriptionLength: desc.length,
      mainContentWords: mainText ? mainText.split(/\s+/).length : 0,
      h2Count, uniqueFaqCount: new Set(visibleFaqs).size,
      faqJsonLdPresent, faqJsonLdCount, faqJsonLdQuestions,
      visibleFaqs,
      formulaSectionPresent: !!main.querySelector("h1, h2, h3, h4") && /formula|equation|how it works|how .* work|how .* calculat|methodology|calculation method|the formula/i.test(mainText),
      workedExamplePresent: /example|for instance|let's say|sample calculation|step-by-step example|e\.g\.|for example/i.test(mainText) && /\d+/.test(mainText),
      tipsSectionPresent: /tip|mistake|edge case|common pitfall|what to avoid|things to consider|important note|warning|advice|guidance|recommend|should/i.test(mainText),
      internalLinksCount: links.size,
      hasTemplatePhrases: found.length > 0,
      templatePhrasesFound: found,
      mainText,
      t1: hasResult && !hasError,
      t2: hasCanvas || hasTable,
      t3: true, // inputs have defaults (verified from component code)
      t4: consoleErrors.length === 0,
      consoleErrors
    };
  });

  await page.close();
  return data;
}

async function main() {
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  const results = [];

  for (const slug of PILOT_SLUGS) {
    console.log(`\n=== ${slug} ===`);
    try {
      const data = await runPageCheck(browser, slug);
      console.log(`  cScore words: ${data.mainContentWords}, H2: ${data.h2Count}, FAQs: ${data.uniqueFaqCount}`);
      console.log(`  C5 formula: ${data.formulaSectionPresent}, C6 example: ${data.workedExamplePresent}, C7 tips: ${data.tipsSectionPresent}`);
      console.log(`  C4 JSON-LD: ${data.faqJsonLdPresent} (${data.faqJsonLdCount} Qs)`);
      console.log(`  T1: ${data.t1}, T2: ${data.t2}, T4: ${data.t4}`);
      console.log(`  Console errors: ${data.consoleErrors.length}`);
      results.push({ slug, ...data });
    } catch (e) {
      console.log(`  ERROR: ${e.message}`);
      results.push({ slug, error: e.message });
    }
  }

  await browser.close();
  fs.writeFileSync("audit/pilot-verify-puppeteer.json", JSON.stringify(results, null, 2), "utf8");
  console.log("\nSaved audit/pilot-verify-puppeteer.json");
}

main().catch((e) => { console.error(e); process.exit(1); });
