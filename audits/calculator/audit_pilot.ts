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

// Load GSC if present
const gscMap = new Map<string, { clicks: string; impressions: string; position: string }>();
const gscPath = path.resolve("audits/calculator/gsc.csv");
if (fs.existsSync(gscPath)) {
  const lines = fs.readFileSync(gscPath, "utf8").split(/\r?\n/).filter(Boolean);
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length >= 4) {
      gscMap.set(cols[0].trim(), {
        clicks: cols[1].trim(),
        impressions: cols[2].trim(),
        position: cols[3].trim(),
      });
    }
  }
}

function csvEscape(v: string | number): string {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function isFinanceFit(category: string, slug: string, name: string): "yes" | "no" {
  const cat = category.toUpperCase();
  if (cat === "FINANCE" || cat === "BUSINESS") return "yes";
  const text = `${slug} ${name}`.toLowerCase();
  if (/\b(tax|loan|mortgage|salary|income|cost|budget|invest|retire|debt|interest|profit|margin|roi|price|fee|pay|wage|savings|credit|insurance|hosting-cost)\b/.test(text)) {
    return "yes";
  }
  return "no";
}

function getPriority(clicks: string, financeFit: "yes" | "no", category: string): string {
  if (clicks && Number(clicks) > 0) return "P1";
  if (financeFit === "yes") return "P2";
  if (category.toUpperCase() === "HEALTH") return "P3";
  return "P4";
}

function detectBadTokens(text: string): string[] {
  const bad: string[] = [];
  if (/\bNaN\b/.test(text)) bad.push("NaN");
  if (/\bInfinity\b|-Infinity/.test(text)) bad.push("Infinity");
  if (/\bundefined\b/.test(text)) bad.push("undefined");
  if (/Application error|Something went wrong|Unhandled Runtime Error/i.test(text)) {
    bad.push("RuntimeError");
  }
  return bad;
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

    const gsc = gscMap.get(url) || gscMap.get(`https://racira.com${url}`) || { clicks: "", impressions: "", position: "" };
    const financeFit = isFinanceFit(category, slug, name);
    const priority = getPriority(gsc.clicks, financeFit, category);

    const pageErrors: string[] = [];
    const onPageError = (err: Error) => pageErrors.push(err.message);
    page.on("pageerror", onPageError);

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

    try {
      const resp = await page.goto(`http://localhost:3002${url}`, {
        waitUntil: "load",
        timeout: 30000,
      });
      const status = resp?.status() ?? 0;
      // Wait for skeleton to disappear or calculator inputs/card to appear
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
      await page.waitForTimeout(800);

      const bodyText = await page.evaluate(() => document.body.innerText || "");
      if (status >= 400 || pageErrors.length > 0 || /Application error|404/i.test(bodyText.slice(0, 300))) {
        loads = `FAIL (HTTP ${status}${pageErrors.length ? "; " + pageErrors[0] : ""})`;
      } else {
        loads = "PASS";
      }

      // Measure content words inside .tool-wrapper (prose + FAQ, excluding inputs/selects)
      contentWords = await page.evaluate(() => {
        const w = document.querySelector(".tool-wrapper");
        if (!w) return 0;
        const clone = w.cloneNode(true) as HTMLElement;
        clone.querySelectorAll("input, select, textarea, script, style, svg").forEach((el) => el.remove());
        const txt = (clone.innerText || "").replace(/\s+/g, " ").trim();
        return txt ? txt.split(" ").length : 0;
      });

      // Helper to read calculator area text (excluding FAQ/PopularCalculators to focus on calculator output)
      const getCalcText = async () => {
        return page.evaluate(() => {
          const w = document.querySelector(".tool-wrapper");
          if (!w) return "";
          const clone = w.cloneNode(true) as HTMLElement;
          clone.querySelectorAll("script, style, svg").forEach((el) => el.remove());
          // Remove FAQ / Popular sections if identifiable
          const text = clone.innerText || "";
          return text;
        });
      };

      const clickCalcIfPresent = async () => {
        const btns = page.locator(
          '.tool-wrapper button:not([aria-expanded])'
        );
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

      // Inspect inputs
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
            tag: el.tagName.toLowerCase(),
            type: (el.getAttribute("type") || "text").toLowerCase(),
            value: el.value,
            id: el.id || "",
          }));
      });

      // Helper to read calculator result area text (the sibling result panel next to .card-calculator)
      const getResultSnippet = async () => {
        return page.evaluate(() => {
          const w = document.querySelector(".tool-wrapper");
          if (!w) return "";
          const card = w.querySelector(".card-calculator");
          const container = card?.parentElement || w;
          const clone = container.cloneNode(true) as HTMLElement;
          if (card) {
            const c = clone.querySelector(".card-calculator");
            if (c) c.remove();
          }
          clone.querySelectorAll("script, style, svg, select, option").forEach((el) => el.remove());
          const txt = (clone.innerText || "").replace(/\s+/g, " ").trim();
          return txt.slice(0, 400);
        });
      };

      // 1. Default test
      {
        const txt = await getCalcText();
        const snip = await getResultSnippet();
        const bad = detectBadTokens(txt);
        if (bad.length > 0 || pageErrors.length > 0) {
          testResults.default = `FAIL (${[...bad, ...pageErrors].join(", ")})`;
          failures.push(`default: ${[...bad, ...pageErrors].join(", ")}`);
        } else {
          testResults.default = "PASS";
        }
        (testResults as any).default_snippet = snip;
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
              if (mode === "typical") await el.fill("1995-05-15");
              else if (mode === "blank") await el.fill("");
              // skip zero/negative/large/decimal on date inputs
              continue;
            }
            if (mode === "typical") {
              const orig = inputMeta[i]?.value || "";
              const val = orig && !isNaN(Number(orig)) && Number(orig) > 0 ? orig : "100";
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
          await clickCalcIfPresent();
          await page.waitForTimeout(200);
        };

        const runCase = async (
          key: string,
          mode: "typical" | "zero" | "blank" | "negative" | "large" | "decimal"
        ) => {
          const errBefore = pageErrors.length;
          const timeoutPromise = new Promise<"TIMEOUT">((resolve) =>
            setTimeout(() => resolve("TIMEOUT"), 6000)
          );
          const workPromise = (async () => {
            await setAllInputs(mode);
            const txt = await getCalcText();
            const snip = await getResultSnippet();
            return { txt, snip };
          })();
          const res = await Promise.race([workPromise, timeoutPromise]);
          if (res === "TIMEOUT") {
            testResults[key] = "FAIL (Tab froze / timeout >6s)";
            failures.push(`${key}: Tab froze / timeout >6s`);
            return "FROZEN";
          }
          const { txt, snip } = res;
          const bad = detectBadTokens(txt);
          const newErrs = pageErrors.slice(errBefore);
          if (bad.length > 0 || newErrs.length > 0) {
            const reason = [...bad, ...newErrs].join(", ");
            testResults[key] = `FAIL (${reason})`;
            failures.push(`${key}: ${reason}`);
          } else {
            testResults[key] = "PASS";
          }
          (testResults as any)[`${key}_snippet`] = snip;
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
      await page.close().catch(() => {});
    }

    console.log(
      `[${results.length + 1}/20] ${slug} | loads=${loads} | def=${testResults.default} typ=${testResults.typical_realistic} zero=${testResults.zero} blank=${testResults.blank} neg=${testResults.negative} large=${testResults.very_large} dec=${testResults.long_decimal} | words=${contentWords}`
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
      gsc_clicks: gsc.clicks,
      gsc_impressions: gsc.impressions,
      gsc_position: gsc.position,
      finance_fit: financeFit,
      priority,
    });
  }

  await browser.close();
  fs.writeFileSync(
    path.resolve("audits/calculator/pilot_raw.json"),
    JSON.stringify(results, null, 2)
  );
  console.log("Saved audits/calculator/pilot_raw.json");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
