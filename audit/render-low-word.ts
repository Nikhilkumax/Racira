import * as fs from "fs";
import * as path from "path";
import puppeteer from "puppeteer";

const BASE = "http://localhost:3000";
const SLUGS = [
  "arm-vs-fixed-rate-calculator",
  "closing-cost-calculator",
  "construction-loan-interest-calculator",
  "dental-loan-calculator",
  "escrow-calculator",
  "graduated-payment-mortgage-calculator",
  "piggyback-loan-calculator",
  "working-capital-loan-calculator",
];

function countWords(text: string): number {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(" ").length : 0;
}

async function main() {
  const measured = JSON.parse(fs.readFileSync(path.join(__dirname, "calculator-metadata-measured.json"), "utf8")) as any[];
  const mMap = new Map(measured.map((m) => [m.slug, m.main_content_words]));

  const browser = await puppeteer.launch({
    headless: true,
    protocolTimeout: 120000,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const results: any[] = new Array(SLUGS.length);
  let idx = 0;

  async function worker() {
    const page = await browser.newPage();
    while (true) {
      const i = idx++;
      if (i >= SLUGS.length) break;
      const slug = SLUGS[i];
      const url = `${BASE}/calculator/${slug}`;
      try {
        await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
        await new Promise((r) => setTimeout(r, 500));
        const data = await page.evaluate(() => {
          const main = document.querySelector("main");
          const text = main ? main.innerText : "";
          const h2s = main ? main.querySelectorAll("h2").length : 0;
          const details = main ? main.querySelectorAll("details").length : 0;
          return { text, h2s, details };
        });
        const renderedWords = countWords(data.text);
        results[i] = {
          slug,
          ssrWords: mMap.get(slug),
          renderedWords,
          delta: renderedWords - (mMap.get(slug) || 0),
          h2s: data.h2s,
          details: data.details,
        };
      } catch (err: any) {
        results[i] = {
          slug,
          ssrWords: mMap.get(slug),
          renderedWords: null,
          error: err?.message || String(err),
        };
      }
    }
    await page.close();
  }

  await Promise.all([worker(), worker()]);
  await browser.close();

  console.table(results);
  fs.writeFileSync(path.join(__dirname, "low-word-rendered.json"), JSON.stringify(results, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
