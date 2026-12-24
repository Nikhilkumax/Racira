import * as fs from "fs";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3000";
const CONCURRENCY = 2;

const failSlugs: string[] = JSON.parse(fs.readFileSync("audit/t1-fail-slugs.json", "utf8"));

interface Classification {
  slug: string;
  cause: "result_only_after_calculate" | "error_state_on_load" | "empty_defaults" | "crash" | "other";
  hasCalculateButton: boolean;
  resultAfterClick: boolean;
  errorStateOnLoad: boolean;
  emptyDefaults: boolean;
  consoleErrors: string[];
  notes: string[];
}

async function classify(page: puppeteer.Page, url: string, slug: string): Promise<Classification> {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
  const notes: string[] = [];

  let resultAfterClick = false;
  let hasCalculateButton = false;
  let errorStateOnLoad = false;
  let emptyDefaults = true;

  await page.setViewport({ width: 1280, height: 800 });
  let loadOk = true;
  try {
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
  } catch (e) {
    loadOk = false;
    notes.push("load error: " + String(e));
  }

  if (loadOk) {
    await new Promise((r) => setTimeout(r, 500));

    // error state on load
    errorStateOnLoad = await page.evaluate(() => {
      const main = document.querySelector("main");
      const text = main ? main.innerText : "";
      return /Error|Invalid input|Failed to calculate|NaN/i.test(text);
    });

    // defaults emptiness
    const inputsInfo = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll("input, select"));
      let nonEmpty = 0;
      inputs.forEach(inp => {
        const v = (inp as HTMLInputElement).value;
        if (v !== undefined && v !== "") nonEmpty++;
      });
      return { count: inputs.length, nonEmpty };
    });
    emptyDefaults = inputsInfo.nonEmpty === 0;

    // calculate button
    hasCalculateButton = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("button"));
      return btns.some(b => /calculate|compute|run|start/i.test(b.textContent || ""));
    });

    // click calculate and check result
    if (hasCalculateButton) {
      try {
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll("button"));
          const b = btns.find(b => /calculate|compute|run|start/i.test(b.textContent || ""));
          if (b) (b as HTMLButtonElement).click();
        });
        await new Promise((r) => setTimeout(r, 1500));
        resultAfterClick = await page.evaluate(() => {
          const main = document.querySelector("main");
          const text = main ? main.innerText : "";
          return /\$\d|result|monthly|payment|total|calculated|\$[\d,]/.test(text);
        });
      } catch (e) {
        notes.push("click error: " + String(e));
      }
    }
  }

  // classify
  let cause: Classification["cause"] = "other";
  if (!loadOk || consoleErrors.length > 0) cause = "crash";
  else if (errorStateOnLoad) cause = "error_state_on_load";
  else if (hasCalculateButton && resultAfterClick) cause = "result_only_after_calculate";
  else if (emptyDefaults && !hasCalculateButton) cause = "empty_defaults";
  else if (emptyDefaults) cause = "empty_defaults";
  else cause = "other";

  return { slug, cause, hasCalculateButton, resultAfterClick, errorStateOnLoad, emptyDefaults, consoleErrors, notes };
}

async function main() {
  const outPath = "audit/t1-classification.json";
  const existing: Record<string, Classification> = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, "utf8")) : {};
  const todo = failSlugs.filter(s => !existing[s]);
  console.log(`T1 failures: ${failSlugs.length}; already classified: ${Object.keys(existing).length}; remaining: ${todo.length}`);

  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= todo.length) break;
      const slug = todo[i];
      try {
        const page = await browser.newPage();
        const c = await classify(page, `${BASE_URL}/calculator/${slug}`, slug);
        existing[slug] = c;
        fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
        await page.close();
        const done = Object.keys(existing).length;
        if (done % 25 === 0) console.log(`Progress: ${done}/${failSlugs.length} (${slug} -> ${c.cause})`);
      } catch (e) {
        existing[slug] = { slug, cause: "other", hasCalculateButton: false, resultAfterClick: false, errorStateOnLoad: false, emptyDefaults: true, consoleErrors: [], notes: ["exception: " + String(e)] };
        fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
        console.log(`ERROR ${slug}: ${e}`);
      }
    }
  }
  await Promise.all([worker(), worker()]);
  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(existing, null, 2), "utf8");
  console.log("T1 classification complete:", Object.keys(existing).length);
}

main().catch((e) => { console.error(e); process.exit(1); });
