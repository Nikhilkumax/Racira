import fs from "fs";
import path from "path";
import { chromium } from "playwright";
import { calculatorRegistry } from "../../src/domains/calculator/registry";
import { canonicalSlug, isAliasSlug } from "../../src/domains/calculator/canonicalSlugs";

const PILOT_SLUGS = [
  "pmi-calculator",
  "mortgage-calculator",
  "compound-interest-calculator",
  "dti-calculator",
  "bmi-calculator",
  "calorie-calculator",
  "net-profit-margin-calculator",
  "times-interest-earned-calculator",
  "percentage-calculator",
  "quadratic-formula-calculator",
  "molarity-calculator",
  "reynolds-number-calculator",
  "age-calculator",
  "tip-calculator",
  "fuel-consumption-calculator",
  "podcast-hosting-cost-calculator",
  "delta-v-budget-calculator",
  "concrete-weight-calculator",
  "gpa-calculator",
  "solar-curtailment-loss-calculator",
];

// Parse lazyComponents.tsx
const lazySrc = fs.readFileSync(
  path.resolve("src/app/calculator/lazyComponents.tsx"),
  "utf8"
);
const slugToImport = new Map<string, string>();
for (const m of lazySrc.matchAll(/"([^"]+)":\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)) {
  slugToImport.set(m[1], m[2]);
}
const importToSlugs = new Map<string, string[]>();
for (const [slug, imp] of slugToImport.entries()) {
  const arr = importToSlugs.get(imp) || [];
  arr.push(slug);
  importToSlugs.set(imp, arr);
}

const contentComp = JSON.parse(
  fs.readFileSync(path.resolve("audits/calculator/content_comparison.json"), "utf8")
);

function isStrictFinanceFit(slug: string, name: string): "yes" | "no" {
  const text = `${slug} ${name}`.toLowerCase();
  // Only: EMI, PMI, SIP, CAGR, compound interest, inflation, loan payoff/prepayment,
  // flat vs reducing rate, credit card payoff, debt, rent vs buy, emergency fund.
  if (
    /\b(emi|pmi|sip|cagr|compound[- ]interest|inflation|loan[- ]payoff|prepayment|flat[- ]vs[- ]reducing|reducing[- ]rate|credit[- ]card[- ]payoff|debt|dti|rent[- ]vs[- ]buy|emergency[- ]fund)\b/.test(
      text
    )
  ) {
    return "yes";
  }
  return "no";
}

function detectBadTokens(text: string): string[] {
  const bad: string[] = [];
  if (/\bNaN\b/.test(text)) bad.push("NaN");
  if (/\bInfinity\b|-Infinity|∞/.test(text)) bad.push("Infinity");
  if (/\bundefined\b/.test(text)) bad.push("undefined");
  if (/Application error|Something went wrong|Unhandled Runtime Error/i.test(text)) {
    bad.push("RuntimeError");
  }
  return bad;
}

function hasValidationMessage(cardText: string): boolean {
  return /check your inputs|must be|cannot be|enter a valid|enter an|fix the highlighted|greater than|above zero|less than|between \d+ and \d+|invalid|required/i.test(
    cardText
  );
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

  const results: any[] = [];

  for (const slug of PILOT_SLUGS) {
    const page = await context.newPage();
    const reg = calculatorRegistry.find((c) => c.slug === slug);
    const category = reg?.category ?? "UNKNOWN";
    const name = reg?.name ?? slug;
    const url = `/calculator/${slug}`;
    const imp = slugToImport.get(slug) || slugToImport.get(canonicalSlug(slug)) || "";
    const componentPath = imp.startsWith("@/") ? "src/" + imp.slice(2) + ".tsx" : imp;

    const siblings = (importToSlugs.get(imp) || []).filter((s) => s !== slug);
    const logic = siblings.length > 1 ? "shared generic" : "own";
    let possibleDuplicateOf = "";
    if (isAliasSlug(slug)) {
      possibleDuplicateOf = canonicalSlug(slug);
    } else if (siblings.length > 0) {
      possibleDuplicateOf = siblings[0];
    }

    const financeFit = isStrictFinanceFit(slug, name);

    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const onPageError = (err: Error) => pageErrors.push(err.message);
    const onConsole = (msg: any) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    };
    page.on("pageerror", onPageError);
    page.on("console", onConsole);

    let loads = "FAIL";
    let contentWords = 0;
    const testResults: Record<string, string> = {
      default: "NOT_TESTED (load failed)",
      typical_realistic: "NOT_TESTED (load failed)",
      zero: "NOT_TESTED (load failed)",
      blank: "NOT_TESTED (load failed)",
      negative: "NOT_TESTED (load failed)",
      very_large: "NOT_TESTED (load failed)",
      long_decimal: "NOT_TESTED (load failed)",
    };
    const failures: string[] = [];
    const snippets: Record<string, string> = {};
    const fullResults: Record<string, string> = {};

    try {
      const resp = await page.goto(`http://localhost:3002${url}`, {
        waitUntil: "load",
        timeout: 30000,
      });
      const status = resp?.status() ?? 0;
      await page.waitForSelector(".tool-wrapper", { timeout: 15000 });
      await page.waitForFunction(
        () => {
          const w = document.querySelector(".tool-wrapper");
          if (!w) return false;
          const hasSkeleton = w.querySelector(".animate-pulse");
          const hasInteractive = w.querySelector("input, select, button");
          return !hasSkeleton || !!hasInteractive;
        },
        { timeout: 20000 }
      );
      await page.waitForTimeout(500);

      const bodyText = await page.evaluate(() => document.body.innerText || "");
      const hydrationErrs = [...pageErrors, ...consoleErrors].filter((e) =>
        /hydration|did not match|text content/i.test(e)
      );
      const otherErrs = pageErrors.filter(
        (e) => !/hydration|did not match|text content/i.test(e)
      );

      if (status >= 400 || /Application error|404/i.test(bodyText.slice(0, 300))) {
        loads = `FAIL (HTTP ${status})`;
      } else if (hydrationErrs.length > 0 || otherErrs.length > 0) {
        const msg = (hydrationErrs[0] || otherErrs[0]).split("\n")[0].slice(0, 120);
        loads = `FAIL (${msg})`;
      } else {
        loads = "PASS";
      }

      contentWords = await page.evaluate(() => {
        const w = document.querySelector(".tool-wrapper");
        if (!w) return 0;
        const clone = w.cloneNode(true) as HTMLElement;
        clone.querySelectorAll("input, select, textarea, script, style, svg").forEach((el) => el.remove());
        const txt = (clone.innerText || "").replace(/\s+/g, " ").trim();
        return txt ? txt.split(" ").length : 0;
      });

      const getResultAndCard = async () => {
        return page.evaluate(() => {
          const w = document.querySelector(".tool-wrapper");
          if (!w) return { fullText: "", resultText: "", cardText: "", calcDisabled: false };
          const card = w.querySelector(".card-calculator");
          const container = card?.parentElement || w;
          const resClone = container.cloneNode(true) as HTMLElement;
          if (card) {
            const c = resClone.querySelector(".card-calculator");
            if (c) c.remove();
          }
          resClone.querySelectorAll("script, style, svg, select, option").forEach((el) => el.remove());
          const resultText = (resClone.innerText || "").replace(/\s+/g, " ").trim();

          const cardText = card ? ((card as HTMLElement).innerText || "").replace(/\s+/g, " ").trim() : "";
          const calcBtn = Array.from(w.querySelectorAll("button")).find((b) =>
            /^(Calculate|Compute|Convert|Estimate|Solve)\b/i.test((b.innerText || "").trim())
          ) as HTMLButtonElement | undefined;
          const calcDisabled = calcBtn ? calcBtn.disabled : false;

          const fullClone = w.cloneNode(true) as HTMLElement;
          fullClone.querySelectorAll("script, style, svg").forEach((el) => el.remove());
          const fullText = (fullClone.innerText || "").replace(/\s+/g, " ").trim();

          return { fullText, resultText, cardText, calcDisabled };
        });
      };

      const clickCalcIfEnabled = async () => {
        const btns = page.locator(".tool-wrapper button:not([aria-expanded])");
        const count = await btns.count();
        for (let i = 0; i < count; i++) {
          const b = btns.nth(i);
          const txt = ((await b.innerText().catch(() => "")) || "").trim();
          if (/^(Calculate|Compute|Convert|Estimate|Solve)\b/i.test(txt)) {
            if ((await b.isVisible()) && (await b.isEnabled())) {
              await b.click({ timeout: 3000 }).catch(() => {});
              await page.waitForTimeout(200);
            }
            break;
          }
        }
      };

      const inputMeta = await page.evaluate(() => {
        const w = document.querySelector(".tool-wrapper");
        if (!w) return [];
        const inputs = Array.from(w.querySelectorAll("input, textarea")) as (HTMLInputElement | HTMLTextAreaElement)[];
        return inputs
          .filter((el) => {
            const type = (el.getAttribute("type") || "text").toLowerCase();
            return !["hidden", "checkbox", "radio", "range", "file"].includes(type);
          })
          .map((el, idx) => ({
            idx,
            type: (el.getAttribute("type") || "text").toLowerCase(),
            value: el.value,
          }));
      });

      const allDateInputs = inputMeta.length > 0 && inputMeta.every((m) => m.type === "date");

      // 1. Default test (do NOT fail default for initial load/hydration errors)
      {
        const errBefore = pageErrors.length;
        const { fullText, resultText } = await getResultAndCard();
        snippets.default = resultText.slice(0, 300);
        fullResults.default = resultText;
        const bad = detectBadTokens(fullText);
        if (bad.length > 0 || pageErrors.length > errBefore) {
          testResults.default = `FAIL (${bad.join(", ") || "runtime error"})`;
          failures.push(`default: ${bad.join(", ") || "runtime error"}`);
        } else {
          testResults.default = "PASS";
        }
      }

      if (inputMeta.length === 0) {
        for (const k of ["typical_realistic", "zero", "blank", "negative", "very_large", "long_decimal"]) {
          testResults[k] = "NOT_TESTED (no text/number inputs)";
        }
      } else {
        const setAllInputs = async (mode: "typical" | "zero" | "blank" | "negative" | "large" | "decimal") => {
          const locators = page.locator(
            '.tool-wrapper input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), .tool-wrapper textarea'
          );
          const count = await locators.count();
          for (let i = 0; i < count; i++) {
            const el = locators.nth(i);
            if (!(await el.isVisible()) || !(await el.isEnabled())) continue;
            const type = ((await el.getAttribute("type")) || "text").toLowerCase();
            if (type === "date") {
              if (mode === "typical") await el.fill(i === 0 ? "1992-03-10" : "2026-06-15");
              else if (mode === "blank") await el.fill("");
              continue;
            }
            if (mode === "typical") {
              const orig = inputMeta[i]?.value || "";
              const num = Number(orig);
              let val = "125";
              if (orig && !isNaN(num) && num > 0) {
                // Choose a distinct realistic value different from default
                if (num <= 10) val = String(Number((num + 2).toFixed(2)));
                else if (num <= 100) val = String(Math.round(num * 0.8) + 5);
                else val = String(Math.round(num * 1.15));
              }
              await el.fill(val);
            } else if (mode === "zero") {
              await el.fill("0");
            } else if (mode === "blank") {
              await el.fill("");
            } else if (mode === "negative") {
              await el.fill("-100");
            } else if (mode === "large") {
              await el.fill("999999999");
            } else if (mode === "decimal") {
              await el.fill("12.3456789123");
            }
          }
          await clickCalcIfEnabled();
          await page.waitForTimeout(200);
        };

        const runCase = async (
          key: string,
          mode: "typical" | "zero" | "blank" | "negative" | "large" | "decimal"
        ) => {
          if (allDateInputs && (mode === "zero" || mode === "negative" || mode === "large" || mode === "decimal")) {
            testResults[key] = "NOT_TESTED (date inputs only)";
            return "OK";
          }

          const errBefore = pageErrors.length;
          const timeoutPromise = new Promise<"TIMEOUT">((resolve) =>
            setTimeout(() => resolve("TIMEOUT"), 6000)
          );
          const workPromise = (async () => {
            await setAllInputs(mode);
            return await getResultAndCard();
          })();
          const res = await Promise.race([workPromise, timeoutPromise]);
          if (res === "TIMEOUT") {
            testResults[key] = "FAIL (Tab froze / timeout >6s)";
            failures.push(`${key}: Tab froze / timeout >6s`);
            return "FROZEN";
          }

          const { fullText, resultText, cardText, calcDisabled } = res;
          snippets[key] = resultText.slice(0, 300);
          fullResults[key] = resultText;

          const bad = detectBadTokens(fullText);
          const newErrs = pageErrors.slice(errBefore);
          if (bad.length > 0 || newErrs.length > 0) {
            const reason = [...bad, ...newErrs].join(", ");
            testResults[key] = `FAIL (${reason})`;
            failures.push(`${key}: ${reason}`);
            return "OK";
          }

          // Check typical_realistic changed output from default
          if (mode === "typical") {
            if (fullResults.default && resultText === fullResults.default) {
              testResults[key] = "REVIEW (output unchanged between default and typical)";
              failures.push(`${key}: output unchanged between default and typical`);
              return "OK";
            }
            testResults[key] = "PASS";
            return "OK";
          }

          // Check stale result when Calculate is disabled or invalid input leaves previous result unchanged
          const hasValMsg = hasValidationMessage(cardText) || hasValidationMessage(resultText);
          if (
            (calcDisabled || (mode !== "decimal" && !hasValMsg)) &&
            fullResults.typical_realistic &&
            resultText === fullResults.typical_realistic
          ) {
            testResults[key] = "FAIL (stale result left on screen)";
            failures.push(`${key}: stale result left on screen`);
            return "OK";
          }

          // Check silent clamping on negative (if negative output equals zero output without validation message)
          if (
            mode === "negative" &&
            !hasValMsg &&
            fullResults.zero &&
            resultText === fullResults.zero &&
            slug !== "percentage-calculator" &&
            slug !== "quadratic-formula-calculator"
          ) {
            testResults[key] = "FAIL (silently clamped negative input without message)";
            failures.push(`${key}: silently clamped negative input without message`);
            return "OK";
          }

          // Check impossible negative dollar/metric outputs on mortgage/etc.
          if ((mode === "negative" || mode === "large") && /Loan Amount\$-/.test(resultText)) {
            testResults[key] = "FAIL (impossible negative Loan Amount)";
            failures.push(`${key}: impossible negative Loan Amount`);
            return "OK";
          }

          testResults[key] = "PASS";
          return "OK";
        };

        for (const [key, mode] of [
          ["typical_realistic", "typical"],
          ["zero", "zero"],
          ["blank", "blank"],
          ["negative", "negative"],
          ["very_large", "large"],
          ["long_decimal", "decimal"],
        ] as const) {
          const status = await runCase(key, mode);
          if (status === "FROZEN") break;
        }
      }
    } catch (e: any) {
      loads = `FAIL (${e.message?.split("\n")[0] || "error"})`;
      failures.push(`load: ${loads}`);
    } finally {
      page.off("pageerror", onPageError);
      page.off("console", onConsole);
      await page.close().catch(() => {});
    }

    const compInfo = contentComp[slug] || contentComp[canonicalSlug(slug)];
    let contentFlag = "NOT_TESTED";
    if (contentWords === 0) contentFlag = "missing";
    else if (compInfo) {
      contentFlag = compInfo.repeatedCount > 0 ? `copied (${compInfo.repeatedCount} repeated paras)` : "specific";
    }

    console.log(
      `[${results.length + 1}/20] ${slug} | loads=${loads} | def=${testResults.default} typ=${testResults.typical_realistic} zero=${testResults.zero} blank=${testResults.blank} neg=${testResults.negative} large=${testResults.very_large} dec=${testResults.long_decimal} | words=${contentWords} | flag=${contentFlag}`
    );

    results.push({
      slug,
      url,
      category,
      componentPath,
      loads,
      ...testResults,
      failure_detail: failures.join("; "),
      logic,
      possible_duplicate_of: possibleDuplicateOf,
      content_words: contentWords,
      content_flag: contentFlag,
      finance_fit: financeFit,
      snippets,
    });
  }

  await browser.close();
  fs.writeFileSync("audits/calculator/pilot_v2_raw.json", JSON.stringify(results, null, 2));
  console.log("Saved audits/calculator/pilot_v2_raw.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
