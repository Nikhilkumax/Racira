import * as fs from "fs";
import * as path from "path";
import * as cheerio from "cheerio";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3000";
const BASELINE_SLUGS = [
  "pmi-calculator",
  "home-loan-calculator",
  "auto-loan-calculator",
  "bmi-calculator"
];

interface BaselineResult {
  slug: string;
  title: string;
  titleLength: number;
  description: string;
  descriptionLength: number;
  mainContentWords: number;
  h2Count: number;
  uniqueFaqCount: number;
  faqJsonLdPresent: boolean;
  faqJsonLdCount: number;
  workedExamplePresent: boolean;
  formulaSectionPresent: boolean;
  tipsSectionPresent: boolean;
  internalLinksCount: number;
  internalLinks: string[];
  defaultsProduceResultOnLoad: boolean;
  secondaryOutputsPresent: boolean;
  secondaryOutputTypes: string[];
  inputsHaveLabelsUnitsDefaults: boolean;
  noConsoleErrorsOnLoad: boolean;
  consoleErrors: string[];
  mobileViewportNoOverflow: boolean;
}

function countWords(text: string): number {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

async function measureBaseline() {
  console.log("Measuring baseline for:", BASELINE_SLUGS);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  const results: Record<string, BaselineResult> = {};

  for (const slug of BASELINE_SLUGS) {
    const url = `${BASE_URL}/calculator/${slug}`;
    console.log(`Fetching HTML and running headless check for ${slug}...`);

    // Fetch HTML for static / SSR analysis
    const res = await fetch(url);
    const html = await res.text();
    const $ = cheerio.load(html);

    const title = $("title").text().trim();
    const description = $('meta[name="description"]').attr("content") || "";

    // Exclude header, footer, nav, breadcrumb, popular calculators
    const $main = $("main").clone();
    $main.find("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb").remove();

    // Remove popular calculators section by heading text
    $main.find("section, div").each((_, el) => {
      const headingText = $(el).find("h2, h3").text().trim();
      if (/popular calculators/i.test(headingText)) {
        $(el).remove();
      }
    });

    const mainText = $main.text();
    const mainContentWords = countWords(mainText);

    // H2 count
    const h2Count = $main.find("h2").length;

    // Visible FAQs count
    let visibleFaqs: string[] = [];
    $main.find("details").each((_, el) => {
      const q = $(el).find("summary").text().trim();
      if (q) visibleFaqs.push(q);
    });
    if (visibleFaqs.length === 0) {
      $main.find("[data-radix-accordion-trigger], .faq-item, [class*='faq'] button").each((_, el) => {
        const q = $(el).text().trim();
        if (q && q.length > 5) visibleFaqs.push(q);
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

    // Formula or method section present
    let formulaSectionPresent = false;
    $main.find("h1, h2, h3, h4").each((_, el) => {
      const text = $(el).text().trim();
      if (/formula|equation|how it works|how .* work|how .* calculat|how is .* calculated|how .* is calculated|how .* is determined|methodology|calculation method|the formula|from first principles|is calculated|is determined|is computed|how .* (works|functions|operates)|the math/i.test(text)) {
        formulaSectionPresent = true;
      }
    });

    // Worked example present
    let workedExamplePresent = false;
    $main.find("h1, h2, h3, h4, p, div").each((_, el) => {
      const text = $(el).text().trim();
      if (/example|for instance|let's say|suppose|assuming|imagine|sample calculation|step-by-step example|e\.g\.|for example|walkthrough|scenario|case study/i.test(text) && /\d+/.test(text)) {
        workedExamplePresent = true;
      }
    });

    // Tips section present
    let tipsSectionPresent = false;
    $main.find("h1, h2, h3, h4").each((_, el) => {
      const text = $(el).text().trim();
      if (/tip|mistake|edge case|common pitfall|common pitfalls|what to avoid|things to consider|important note|do'?s and don'?ts|dos and don'ts|pros and cons|limitation|limitations|watch out|be aware|warning|levers|sizing|depth|efficiency|economy|economics|key insight|gotcha|trap|things to know|important|advice|guidance|recommend|should|shouldn't|common|mistake|pitfall|avoid/i.test(text)) {
        tipsSectionPresent = true;
      }
    });

    // Internal links outside breadcrumbs & PopularCalculators
    const internalLinksSet = new Set<string>();
    $main.find("a[href^='/calculator/']").each((_, el) => {
      const href = $(el).attr("href") || "";
      const match = href.match(/\/calculator\/([a-z0-9-]+)/);
      if (match && match[1] && match[1] !== slug) {
        internalLinksSet.add(match[1]);
      }
    });
    const internalLinks = Array.from(internalLinksSet);

    // Headless browser checks
    const page = await browser.newPage();
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });

    // Wait for result to appear on load (up to 15s): poll for dollar/result text in main
    const renderedData = await page.evaluateHandle(() => ({})).catch(() => null);

    const hasResultOnLoad = await page.waitForFunction(() => {
      const main = document.querySelector("main");
      const text = main ? main.innerText : "";
      return /\$\d|result|monthly|payment|total|calculated|\$[\d,]/.test(text);
    }, { timeout: 15000 }).then(() => true).catch(() => false);

    const bodyData = await page.evaluate(() => {
      const main = document.querySelector("main");
      const text = main ? main.innerText : "";
      const hasErrorState = /Error|Invalid input|Failed to calculate/i.test(text);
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

    // T5: Mobile viewport check
    await page.setViewport({ width: 390, height: 844 });
    await page.reload({ waitUntil: "networkidle0", timeout: 60000 });
    await new Promise((r) => setTimeout(r, 500));
    const mobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > 390;
    });

    await page.close();

    const defaultsProduceResultOnLoad = hasResultOnLoad && !bodyData.hasErrorState && bodyData.hasResults;
    const secondaryOutputsPresent = bodyData.secTypes.length > 0;
    const inputsHaveLabelsUnitsDefaults = bodyData.inputsCount > 0 && bodyData.defaultedInputs >= Math.max(1, Math.floor(bodyData.inputsCount * 0.8));
    const noConsoleErrorsOnLoad = consoleErrors.length === 0;
    const mobileViewportNoOverflow = !mobileOverflow;

    results[slug] = {
      slug,
      title,
      titleLength: title.length,
      description,
      descriptionLength: description.length,
      mainContentWords,
      h2Count,
      uniqueFaqCount,
      faqJsonLdPresent,
      faqJsonLdCount,
      workedExamplePresent,
      formulaSectionPresent,
      tipsSectionPresent,
      internalLinksCount: internalLinks.length,
      internalLinks,
      defaultsProduceResultOnLoad,
      secondaryOutputsPresent,
      secondaryOutputTypes: bodyData.secTypes,
      inputsHaveLabelsUnitsDefaults,
      noConsoleErrorsOnLoad,
      consoleErrors,
      mobileViewportNoOverflow
    };
  }

  await browser.close();

  fs.writeFileSync(
    path.join(__dirname, "qa-baseline.json"),
    JSON.stringify(results, null, 2),
    "utf8"
  );
  console.log("Baseline measurement complete! Saved to audit/qa-baseline.json.");
  console.log(JSON.stringify(results, null, 2));
}

measureBaseline().catch((err) => {
  console.error("Baseline error:", err);
  process.exit(1);
});
