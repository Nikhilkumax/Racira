import * as fs from "fs";
import * as path from "path";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3000";
const CONCURRENCY = 2;

interface TCand {
  slug: string;
  inSitemap: boolean;
  tierCTentative: string;
  cScore: number;
  category: string | null;
  subcategory: string | null;
}

interface TResult {
  slug: string;
  t1: boolean;
  t2: boolean;
  t3: boolean;
  t4: boolean;
  t5: boolean;
  consoleErrors: string[];
  error?: string;
}

function countWords(text: string): number {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

async function runTCheck(page: puppeteer.Page, url: string, slug: string): Promise<TResult> {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });

  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });

  // Wait for result on load (up to 15s)
  const hasResultOnLoad = await page.waitForFunction(() => {
    const main = document.querySelector("main");
    const text = main ? main.innerText : "";
    return /\$\d|result|monthly|payment|total|calculated|\$[\d,]/.test(text);
  }, { timeout: 15000 }).then(() => true).catch(() => false);

  const data = await page.evaluate(() => {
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

  // T5 mobile
  await page.setViewport({ width: 390, height: 844 });
  await page.reload({ waitUntil: "networkidle0", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 400));
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > 390);

  const t1 = hasResultOnLoad && !data.hasErrorState && data.hasResults;
  const t2 = data.secTypes.length > 0;
  const t3 = data.inputsCount > 0 && data.defaultedInputs >= Math.max(1, Math.floor(data.inputsCount * 0.8));
  const t4 = consoleErrors.length === 0;
  const t5 = !mobileOverflow;

  return { slug, t1, t2, t3, t4, t5, consoleErrors };
}

async function main() {
  const cands: TCand[] = JSON.parse(fs.readFileSync("audit/t-check-candidates.json", "utf8"));
  const existing: Record<string, TResult> = {};
  const outPath = "audit/t-results.json";
  if (fs.existsSync(outPath)) {
    try { Object.assign(existing, JSON.parse(fs.readFileSync(outPath, "utf8"))); } catch (e) {}
  }

  const todo = cands.filter(c => !existing[c.slug]);
  console.log(`T-checks: ${cands.length} total, ${Object.keys(existing).length} done, ${todo.length} remaining.`);

  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });

  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= todo.length) break;
      const c = todo[i];
      const url = `${BASE_URL}/calculator/${c.slug}`;
      try {
        const page = await browser.newPage();
        const r = await runTCheck(page, url, c.slug);
        existing[c.slug] = r;
        fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
        await page.close();
        const done = Object.keys(existing).length;
        if (done % 25 === 0) console.log(`Progress: ${done}/${cands.length} (${c.slug})`);
      } catch (e) {
        existing[c.slug] = { slug: c.slug, t1: false, t2: false, t3: false, t4: false, t5: false, consoleErrors: [], error: String(e) };
        fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
        console.log(`ERROR ${c.slug}: ${e}`);
      }
    }
  }

  await Promise.all([worker(), worker()]);
  await browser.close();

  fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
  console.log(`T-checks complete. ${Object.keys(existing).length} results saved to ${outPath}.`);
}

main().catch((err) => { console.error("T-check error:", err); process.exit(1); });
