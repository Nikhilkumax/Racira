import * as fs from "fs";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3000";
const CONCURRENCY = 2;

interface T1Class {
  slug: string;
  cause: string;
}

interface ReClassResult {
  slug: string;
  category: string | null;
  subcategory: string | null;
  originalCause: string;
  loadOk: boolean;
  consoleErrors: string[];
  hasStandaloneError: boolean;
  errorText: string | null;
  hasValidResult: boolean;
  resultText: string | null;
  hasCalculateButton: boolean;
  resultAfterClick: boolean;
  classification: "a_neutral_empty" | "b_validation_too_early" | "c_real_error_crash" | "d_detector_false_positive" | "t1_pass";
  classificationReason: string;
}

function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0x100000000; };
}

// Improved error detection: standalone words/phrases only, not substrings
function hasStandaloneError(text: string): { found: boolean; match: string | null } {
  const patterns: [RegExp, string][] = [
    [/\bNaN\b/i, "NaN"],
    [/\bError\b/i, "Error"],
    [/Invalid input/i, "Invalid input"],
    [/Failed to calculate/i, "Failed to calculate"]
  ];
  for (const [re, name] of patterns) {
    const m = re.exec(text);
    if (m) return { found: true, match: name };
  }
  return { found: false, match: null };
}

function hasValidResult(text: string): { found: boolean; match: string | null } {
  // Valid result: dollar amounts, percentages with numbers, numbers with units
  const patterns: [RegExp, string][] = [
    [/\$\s*\d[\d,]*(?:\.\d+)?/, "dollar amount"],
    [/\d[\d,]*(?:\.\d+)?\s*%/, "percentage"],
    [/\d[\d,]*(?:\.\d+)?\s*(years|months|days|weeks|kg|lbs|bmi|points|mpg|kwh|px|cm|in)/i, "number with unit"],
    [/\bresult\b/i, "word result"],
    [/\bcalculated\b/i, "word calculated"],
    [/\btotal\b/i, "word total"],
    [/\bmonthly\b/i, "word monthly"],
    [/\bpayment\b/i, "word payment"]
  ];
  for (const [re, name] of patterns) {
    const m = re.exec(text);
    if (m) return { found: true, match: name };
  }
  return { found: false, match: null };
}

function classifyResult(
  loadOk: boolean,
  consoleErrors: string[],
  err: { found: boolean; match: string | null },
  res: { found: boolean; match: string | null },
  hasCalc: boolean,
  resultAfterClick: boolean
): { classification: ReClassResult["classification"]; reason: string } {
  if (!loadOk || consoleErrors.length > 0) {
    return { classification: "c_real_error_crash", reason: "Load failed or console errors" };
  }
  // If valid result is present on load, T1 passes
  if (res.found && !err.found) {
    return { classification: "t1_pass", reason: "Valid result present on load: " + res.match };
  }
  // If valid result present but also error text, it's a minor UI issue, not a crash
  if (res.found && err.found) {
    return { classification: "d_detector_false_positive", reason: "Valid result + error text coexist; detector false positive: " + err.match };
  }
  // No valid result, has error text
  if (err.found && !res.found) {
    return { classification: "c_real_error_crash", reason: "Error text without valid result: " + err.match };
  }
  // No error, no result - neutral empty state
  if (!err.found && !res.found && hasCalc) {
    if (resultAfterClick) {
      return { classification: "a_neutral_empty", reason: "Neutral empty state; produces result on Calculate click" };
    } else {
      return { classification: "b_validation_too_early", reason: "Neutral empty state; Calculate click produced no result" };
    }
  }
  return { classification: "d_detector_false_positive", reason: "Unhandled case" };
}

async function main() {
  const classes: Record<string, T1Class> = JSON.parse(fs.readFileSync("audit/t1-classification.json", "utf8"));
  const scored = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const errorFailures = Object.entries(classes).filter(([_, c]) => c.cause === "error_state_on_load").map(([slug]) => slug);
  console.log("Total error_state_on_load failures to re-classify: " + errorFailures.length);

  const sMap = new Map(scored.map((s: any) => [s.slug, s]));
  const existing: Record<string, ReClassResult> = fs.existsSync("audit/t1-reclassification.json")
    ? JSON.parse(fs.readFileSync("audit/t1-reclassification.json", "utf8"))
    : {};

  const todo = errorFailures.filter(s => !existing[s]);
  console.log("Already re-classified: " + Object.keys(existing).length + ", remaining: " + todo.length);

  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  let idx = 0;

  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= todo.length) break;
      const slug = todo[i];
      const s = sMap.get(slug);
      const url = `${BASE_URL}/calculator/${slug}`;
      console.log(`Re-classifying ${slug}...`);

      const page = await browser.newPage();
      const consoleErrors: string[] = [];
      page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });

      let loadOk = true;
      try {
        await page.setViewport({ width: 1280, height: 800 });
        await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
        await new Promise(r => setTimeout(r, 500));
      } catch (e) {
        loadOk = false;
        consoleErrors.push("load exception: " + String(e));
      }

      let err = { found: false, match: null };
      let res = { found: false, match: null };
      let hasCalc = false;
      let resultAfterClick = false;

      if (loadOk) {
        const evalData = await page.evaluate(() => {
          const main = document.querySelector("main");
          const text = main ? main.innerText : "";
          const btns = Array.from(document.querySelectorAll("button"));
          const hasCalc = btns.some(b => /calculate|compute|run|start/i.test(b.textContent || ""));
          return { text, hasCalc };
        });
        err = hasStandaloneError(evalData.text);
        res = hasValidResult(evalData.text);
        hasCalc = evalData.hasCalc;

        if (hasCalc) {
          try {
            await page.evaluate(() => {
              const btns = Array.from(document.querySelectorAll("button"));
              const b = btns.find(b => /calculate|compute|run|start/i.test(b.textContent || ""));
              if (b) (b as HTMLButtonElement).click();
            });
            await new Promise(r => setTimeout(r, 1500));
            const after = await page.evaluate(() => {
              const main = document.querySelector("main");
              const text = main ? main.innerText : "";
              return /\$\s*\d|\d[\d,]*(?:\.\d+)?\s*%|\bresult\b|\bcalculated\b|\btotal\b|\bmonthly\b|\bpayment\b/i.test(text);
            });
            resultAfterClick = after;
          } catch (e) {
            consoleErrors.push("click exception: " + String(e));
          }
        }
      }

      const { classification, reason } = classifyResult(loadOk, consoleErrors, err, res, hasCalc, resultAfterClick);

      existing[slug] = {
        slug,
        category: s ? s.category : null,
        subcategory: s ? s.subcategory : null,
        originalCause: "error_state_on_load",
        loadOk,
        consoleErrors,
        hasStandaloneError: err.found,
        errorText: err.match,
        hasValidResult: res.found,
        resultText: res.match,
        hasCalculateButton: hasCalc,
        resultAfterClick,
        classification,
        classificationReason: reason
      };

      fs.writeFileSync("audit/t1-reclassification.json", JSON.stringify(existing, null, 2), "utf8");
      await page.close();

      const done = Object.keys(existing).length;
      if (done % 25 === 0) console.log(`Progress: ${done}/${errorFailures.length} (${slug} -> ${classification})`);
    }
  }

  await Promise.all([worker(), worker()]);
  await browser.close();
  fs.writeFileSync("audit/t1-reclassification.json", JSON.stringify(existing, null, 2), "utf8");

  // Summary counts
  const counts: Record<string, number> = {};
  const byCat: Record<string, Record<string, number>> = {};
  for (const [slug, r] of Object.entries(existing)) {
    counts[r.classification] = (counts[r.classification] || 0) + 1;
    const cat = r.category || "UNKNOWN";
    if (!byCat[cat]) byCat[cat] = {};
    byCat[cat][r.classification] = (byCat[cat][r.classification] || 0) + 1;
  }
  console.log("\n=== Re-classification counts (all 389) ===");
  for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${k}: ${v}`);
  }
  console.log("\n=== By category ===");
  for (const cat of Object.keys(byCat).sort()) {
    console.log(`  ${cat}: ` + JSON.stringify(byCat[cat]));
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
