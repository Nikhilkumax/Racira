import * as fs from "fs";
import * as path from "path";
import puppeteer from "puppeteer";

const BASE_URL = "http://localhost:3000";
const SCREEN_DIR = "audit/t1-screens";
const SEED = 12345;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

interface T1Class {
  slug: string;
  cause: string;
  hasCalculateButton: boolean;
  resultAfterClick: boolean;
  errorStateOnLoad: boolean;
  emptyDefaults: boolean;
  consoleErrors: string[];
  notes: string[];
}

interface ScoredPage {
  slug: string;
  category: string | null;
  subcategory: string | null;
  cScore: number;
  tierCTentative: string;
  failingCriteria: string[];
  cPass: Record<string, boolean>;
  mainContentWords: number;
  uniqueFaqCount: number;
}

interface VerifyResult {
  slug: string;
  category: string | null;
  subcategory: string | null;
  originalCause: string;
  mainTextSnippet: string;
  hasErrorText: boolean;
  errorTextMatched: string | null;
  hasResultText: boolean;
  resultTextMatched: string | null;
  hasCalculateButton: boolean;
  resultAfterClick: boolean;
  consoleErrors: string[];
  loadOk: boolean;
  classification: "a_neutral_empty" | "b_validation_too_early" | "c_real_error_crash" | "d_detector_false_positive";
  classificationReason: string;
  screenshot: string;
}

function classify(
  hasErrorText: boolean,
  errorText: string | null,
  hasResultText: boolean,
  resultText: string | null,
  hasCalculateButton: boolean,
  resultAfterClick: boolean,
  consoleErrors: string[],
  loadOk: boolean,
  mainText: string
): { classification: VerifyResult["classification"]; reason: string } {
  const trimmed = mainText.replace(/\s+/g, " ").trim();

  // Real error/crash
  if (!loadOk || consoleErrors.length > 0) {
    return { classification: "c_real_error_crash", reason: "Load failed or console errors present" };
  }
  if (hasErrorText && errorText && /Error|Invalid input|Failed to calculate|NaN/i.test(errorText)) {
    return { classification: "c_real_error_crash", reason: "Error text detected on load: " + errorText };
  }

  // Neutral empty state: page has calculate button, no error text, no result yet
  if (!hasErrorText && !hasResultText && hasCalculateButton) {
    if (resultAfterClick) {
      return { classification: "a_neutral_empty", reason: "Empty default state (no result until Calculate clicked); produces result on click" };
    } else {
      return { classification: "b_validation_too_early", reason: "Empty default state; Calculate clicked but no result produced" };
    }
  }

  // Validation message too early (e.g. "Please fill in required fields")
  const validationPhrases = /required|please fill|enter value|missing field|invalid/i;
  if (validationPhrases.test(trimmed) && hasCalculateButton) {
    return { classification: "b_validation_too_early", reason: "Validation prompt shown on load: " + (errorText || trimmed.slice(0, 120)) };
  }

  // Detector false positive: no error text, no result, but detector flagged it (likely timing)
  if (!hasErrorText && !hasResultText) {
    return { classification: "d_detector_false_positive", reason: "No error/result text; likely detector timing false positive" };
  }

  // Has result text but t1 still failed (shouldn't happen, but handle)
  if (hasResultText && !hasErrorText) {
    return { classification: "d_detector_false_positive", reason: "Result text present but t1 failed; detector logic issue" };
  }

  return { classification: "c_real_error_crash", reason: "Unhandled error state" };
}

async function main() {
  const classes: Record<string, T1Class> = JSON.parse(fs.readFileSync("audit/t1-classification.json", "utf8"));
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));

  // Get error_state_on_load failures
  const errorFailures = Object.entries(classes).filter(([_, c]) => c.cause === "error_state_on_load").map(([slug]) => slug);
  console.log("Total error_state_on_load failures: " + errorFailures.length);

  // Sample 30 with seed, spread across categories
  const random = rng(SEED);
  const byCat: Record<string, string[]> = {};
  const sMap = new Map(scored.map(s => [s.slug, s]));
  for (const slug of errorFailures) {
    const s = sMap.get(slug);
    const cat = s ? (s.category || "UNKNOWN") : "UNKNOWN";
    if (!byCat[cat]) byCat[cat] = [];
    byCat[cat].push(slug);
  }

  console.log("Categories with failures:", Object.keys(byCat).length);
  for (const [cat, slugs] of Object.entries(byCat)) {
    console.log(`  ${cat}: ${slugs.length}`);
  }

  // Proportional sample: 30 total, spread across categories
  const total = errorFailures.length;
  const sample: string[] = [];
  const cats = Object.keys(byCat);
  const perCat = Math.floor(30 / cats.length);
  let remaining = 30;
  for (const cat of cats) {
    const n = Math.min(perCat, byCat[cat].length);
    const shuffled = [...byCat[cat]].sort(() => random() - 0.5).slice(0, n);
    sample.push(...shuffled);
    remaining -= n;
  }
  // Fill remaining from largest categories
  const leftover = errorFailures.filter(s => !sample.includes(s)).sort(() => random() - 0.5).slice(0, remaining);
  sample.push(...leftover);

  console.log("Sampled: " + sample.length + " pages");

  // Ensure screenshot directory exists
  if (!fs.existsSync(SCREEN_DIR)) fs.mkdirSync(SCREEN_DIR, { recursive: true });

  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  const results: VerifyResult[] = [];

  for (const slug of sample) {
    const s = sMap.get(slug);
    const cat = s ? s.category : null;
    const subcat = s ? s.subcategory : null;
    const url = `${BASE_URL}/calculator/${slug}`;
    console.log(`Verifying ${slug} (${cat})...`);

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

    let mainText = "";
    let hasErrorText = false;
    let errorText: string | null = null;
    let hasResultText = false;
    let resultText: string | null = null;
    let hasCalculateButton = false;
    let resultAfterClick = false;
    let safeSlug = slug.replace(/[^a-z0-9-]/gi, "_");

    if (loadOk) {
      const evalData = await page.evaluate(() => {
        const main = document.querySelector("main");
        const text = main ? main.innerText : "";
        const err = /Error|Invalid input|Failed to calculate|NaN/i.exec(text);
        const res = /\$[\d,]+|[\d.]+\s*(%|lbs|kg|bmi|years|months|points|month|day|monthly|weekly|biweekly)|result|monthly|payment|total|calculated/i.exec(text);
        const btns = Array.from(document.querySelectorAll("button"));
        const hasCalc = btns.some(b => /calculate|compute|run|start/i.test(b.textContent || ""));
        return { text, err: err ? err[0] : null, res: res ? res[0] : null, hasCalc };
      });
      mainText = evalData.text;
      errorText = evalData.err;
      hasErrorText = !!errorText;
      resultText = evalData.res;
      hasResultText = !!resultText;
      hasCalculateButton = evalData.hasCalc;

      // Click calculate and check
      if (hasCalculateButton) {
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
            return /\$[\d,]+|[\d.]+\s*(%|lbs|kg|bmi|years|months|points|month|day|monthly|weekly|biweekly)|result|monthly|payment|total|calculated/i.test(text);
          });
          resultAfterClick = after;
        } catch (e) {
          consoleErrors.push("click exception: " + String(e));
        }
      }

      // Screenshot
      const screenPath = path.join(SCREEN_DIR, safeSlug + ".png");
      await page.screenshot({ path: screenPath, fullPage: true });
    }

    const { classification, reason } = classify(hasErrorText, errorText, hasResultText, resultText, hasCalculateButton, resultAfterClick, consoleErrors, loadOk, mainText);

    results.push({
      slug,
      category: cat,
      subcategory: subcat,
      originalCause: "error_state_on_load",
      mainTextSnippet: mainText.replace(/\s+/g, " ").trim().slice(0, 300),
      hasErrorText,
      errorTextMatched: errorText,
      hasResultText,
      resultTextMatched: resultText,
      hasCalculateButton,
      resultAfterClick,
      consoleErrors,
      loadOk,
      classification,
      classificationReason: reason,
      screenshot: loadOk ? SCREEN_DIR + "/" + safeSlug + ".png" : "SKIPPED (load failed)"
    });

    await page.close();
  }

  await browser.close();

  // Counts
  const counts: Record<string, number> = {};
  for (const r of results) counts[r.classification] = (counts[r.classification] || 0) + 1;
  console.log("\n=== Sample classification counts ===");
  for (const [k, v] of Object.entries(counts)) console.log(`  ${k}: ${v}`);

  fs.writeFileSync("audit/t1-verification-sample.json", JSON.stringify(results, null, 2), "utf8");
  console.log("\nSaved audit/t1-verification-sample.json with " + results.length + " results.");
}

main().catch((e) => { console.error(e); process.exit(1); });
