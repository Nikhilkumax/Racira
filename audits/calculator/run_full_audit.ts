import fs from "fs";
import path from "path";
import { chromium, BrowserContext } from "playwright";
import { calculatorRegistry } from "../../src/domains/calculator/registry";
import { canonicalSlug, isAliasSlug } from "../../src/domains/calculator/canonicalSlugs";

const BATCH_SIZE = 100;
const CONCURRENCY = 4;

const { realSlugs } = JSON.parse(
  fs.readFileSync(path.resolve("audits/calculator/classification_summary.json"), "utf8")
) as { realSlugs: string[] };

const contentComp = JSON.parse(
  fs.readFileSync(path.resolve("audits/calculator/content_comparison_templated.json"), "utf8")
) as Record<string, { repeatedCount: number; totalParas: number }>;

const regMap = new Map(calculatorRegistry.map((c) => [c.slug, c]));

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

function isStrictFinanceFit(slug: string, name: string): "yes" | "no" {
  const text = `${slug} ${name}`.toLowerCase();
  if (
    /\b(emi|pmi|sip|cagr|compound[- ]interest|inflation|mortgage|loan|payoff|prepayment|flat[- ]vs[- ]reducing|reducing[- ]rate|credit[- ]card|debt|dti|rent[- ]vs[- ]buy|emergency[- ]fund)\b/.test(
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
  return /check your inputs|must be|cannot be|enter a valid|enter an|fix the highlighted|greater than|above zero|less than|between \d+ and \d+|invalid|required|cannot exceed|at least/i.test(
    cardText
  );
}

function extractFormulaHint(componentPath: string): string {
  if (!componentPath || !fs.existsSync(componentPath)) return "";
  try {
    const src = fs.readFileSync(componentPath, "utf8");
    const lines = src
      .split("\n")
      .map((l) => l.trim())
      .filter(
        (l) =>
          (l.startsWith("const ") || l.startsWith("return ")) &&
          /[*/+\-÷×]|Math\./.test(l) &&
          !l.includes("className") &&
          !l.includes("useState") &&
          !l.includes("parseFloat") &&
          !l.includes("parseInt") &&
          !l.includes("toLocaleString") &&
          !l.includes("Number.isFinite") &&
          l.length < 120
      )
      .slice(0, 3);
    return lines.join(" ; ").slice(0, 220);
  } catch {
    return "";
  }
}

function csvEscape(v: string | number): string {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

interface AuditRow {
  slug: string;
  url: string;
  category: string;
  component_path: string;
  loads: string;
  test_default: string;
  test_typical_realistic: string;
  test_zero: string;
  test_blank: string;
  test_negative: string;
  test_very_large: string;
  test_long_decimal: string;
  failure_detail: string;
  severity: "none" | "minor" | "medium" | "critical";
  logic: string;
  possible_duplicate_of: string;
  content_words: number;
  content_flag: string;
  formula_as_implemented: string;
  gsc_clicks: string;
  gsc_impressions: string;
  gsc_position: string;
  finance_fit: "yes" | "no";
  priority: string;
  suggested_bucket: string;
  notes: string;
}

async function auditOne(context: BrowserContext, slug: string): Promise<AuditRow> {
  const page = await context.newPage();
  const reg = regMap.get(slug);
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
  const financeFit = isStrictFinanceFit(slug, name);
  const priority =
    gsc.clicks && Number(gsc.clicks) > 0
      ? "P1"
      : financeFit === "yes"
      ? "P2"
      : category.toUpperCase() === "HEALTH"
      ? "P3"
      : "P4";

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
  let maxSeverity: "none" | "minor" | "medium" | "critical" = "none";
  const bumpSeverity = (s: "minor" | "medium" | "critical") => {
    const rank = { none: 0, minor: 1, medium: 2, critical: 3 };
    if (rank[s] > rank[maxSeverity]) maxSeverity = s;
  };

  const fullResults: Record<string, string> = {};

  try {
    const resp = await page.goto(`http://localhost:3002${url}`, {
      waitUntil: "load",
      timeout: 25000,
    });
    const status = resp?.status() ?? 0;
    await page.waitForSelector(".tool-wrapper", { timeout: 12000 });
    await page.waitForFunction(
      () => {
        const w = document.querySelector(".tool-wrapper");
        if (!w) return false;
        const hasSkeleton = w.querySelector(".animate-pulse");
        const hasInteractive = w.querySelector("input, select, button");
        return !hasSkeleton || !!hasInteractive;
      },
      { timeout: 15000 }
    );
    await page.waitForTimeout(300);

    const bodyText = await page.evaluate(() => document.body.innerText || "");
    const hydrationErrs = [...pageErrors, ...consoleErrors].filter((e) =>
      /hydration|did not match|text content|#418|#423|#425/i.test(e)
    );
    const otherErrs = pageErrors.filter(
      (e) => !/hydration|did not match|text content|#418|#423|#425/i.test(e)
    );

    if (status >= 400 || /Application error|404/i.test(bodyText.slice(0, 300))) {
      loads = `FAIL (HTTP ${status})`;
      bumpSeverity("critical");
      failures.push(`loads: HTTP ${status}`);
    } else if (otherErrs.length > 0) {
      const msg = otherErrs[0].split("\n")[0].slice(0, 120);
      loads = `FAIL (${msg})`;
      bumpSeverity("critical");
      failures.push(`loads: ${msg}`);
    } else if (hydrationErrs.length > 0) {
      const msg = hydrationErrs[0].split("\n")[0].slice(0, 120);
      loads = `FAIL (${msg})`;
      bumpSeverity("medium");
      failures.push(`loads: hydration (${msg})`);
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
            await b.click({ timeout: 2500 }).catch(() => {});
            await page.waitForTimeout(150);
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

    // 1. Default test
    {
      const errBefore = pageErrors.length;
      const { fullText, resultText } = await getResultAndCard();
      fullResults.default = resultText;
      const bad = detectBadTokens(fullText);
      if (bad.length > 0 || pageErrors.length > errBefore) {
        const reason = bad.join(", ") || "runtime error";
        testResults.default = `FAIL (${reason})`;
        failures.push(`default: ${reason}`);
        bumpSeverity("critical");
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
        await page.waitForTimeout(150);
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
          bumpSeverity("critical");
          return "FROZEN";
        }

        const { fullText, resultText, cardText, calcDisabled } = res;
        fullResults[key] = resultText;

        const bad = detectBadTokens(fullText);
        const newErrs = pageErrors.slice(errBefore);
        if (bad.length > 0 || newErrs.length > 0) {
          const reason = [...bad, ...newErrs].join(", ");
          testResults[key] = `FAIL (${reason})`;
          failures.push(`${key}: ${reason}`);
          bumpSeverity("critical");
          return "OK";
        }

        if (mode === "typical") {
          if (fullResults.default && resultText === fullResults.default) {
            testResults[key] = "REVIEW (output unchanged between default and typical)";
            failures.push(`${key}: output unchanged between default and typical`);
            bumpSeverity("medium");
            return "OK";
          }
          testResults[key] = "PASS";
          return "OK";
        }

        const hasValMsg = hasValidationMessage(cardText) || hasValidationMessage(resultText);

        // Stale result check
        if (
          (calcDisabled || (mode !== "decimal" && !hasValMsg)) &&
          fullResults.typical_realistic &&
          resultText === fullResults.typical_realistic
        ) {
          if (hasValMsg) {
            testResults[key] = "FAIL (minor: stale result with validation message)";
            failures.push(`${key}: stale result with validation message`);
            bumpSeverity("minor");
          } else {
            testResults[key] = "FAIL (medium: stale result with no message)";
            failures.push(`${key}: stale result with no message`);
            bumpSeverity("medium");
          }
          return "OK";
        }

        // Silent clamping on negative
        if (
          mode === "negative" &&
          !hasValMsg &&
          fullResults.zero &&
          resultText === fullResults.zero &&
          !slug.includes("percentage") &&
          !slug.includes("quadratic") &&
          !slug.includes("slope")
        ) {
          testResults[key] = "FAIL (medium: input silently changed without message)";
          failures.push(`${key}: input silently changed without message`);
          bumpSeverity("medium");
          return "OK";
        }

        // Impossible negative loan amount
        if ((mode === "negative" || mode === "large") && /Loan Amount\$-/.test(resultText)) {
          testResults[key] = "FAIL (critical: impossible negative Loan Amount)";
          failures.push(`${key}: impossible negative Loan Amount`);
          bumpSeverity("critical");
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
    const msg = (e.message || "error").split("\n")[0].slice(0, 120);
    loads = `FAIL (${msg})`;
    failures.push(`load: ${msg}`);
    bumpSeverity("critical");
  } finally {
    page.off("pageerror", onPageError);
    page.off("console", onConsole);
    await page.close().catch(() => {});
  }

  const compInfo = contentComp[slug] || contentComp[canonicalSlug(slug)];
  let contentFlag = "NOT_TESTED";
  if (contentWords === 0) contentFlag = "missing";
  else if (compInfo) {
    contentFlag = compInfo.repeatedCount > 0 ? `copied (${compInfo.repeatedCount} templated paras)` : "specific";
  }

  let suggestedBucket = "keep-candidate — passes functional checks";
  if (possibleDuplicateOf && isAliasSlug(slug)) {
    suggestedBucket = `merge — alias of /calculator/${possibleDuplicateOf}`;
  } else if (maxSeverity === "critical") {
    suggestedBucket = "small-update — fix critical failure (crash/freeze/NaN/Infinity/impossible output)";
  } else if (maxSeverity === "medium") {
    suggestedBucket = "small-update — fix medium issue (hydration/stale result without message/silent clamp)";
  } else if (contentWords > 0 && contentWords < 350) {
    suggestedBucket = "small-update — expand thin content (<350 words)";
  } else if (maxSeverity === "minor") {
    suggestedBucket = "keep-candidate — passes with minor issue (stale result behind visible validation)";
  }

  return {
    slug,
    url,
    category,
    component_path: componentPath,
    loads,
    test_default: testResults.default,
    test_typical_realistic: testResults.typical_realistic,
    test_zero: testResults.zero,
    test_blank: testResults.blank,
    test_negative: testResults.negative,
    test_very_large: testResults.very_large,
    test_long_decimal: testResults.long_decimal,
    failure_detail: failures.join("; "),
    severity: maxSeverity,
    logic,
    possible_duplicate_of: possibleDuplicateOf,
    content_words: contentWords,
    content_flag: contentFlag,
    formula_as_implemented: extractFormulaHint(componentPath),
    gsc_clicks: gsc.clicks,
    gsc_impressions: gsc.impressions,
    gsc_position: gsc.position,
    finance_fit: financeFit,
    priority,
    suggested_bucket: suggestedBucket,
    notes: maxSeverity === "none" ? "" : failures.slice(0, 2).join("; "),
  };
}

const HEADERS = [
  "slug",
  "url",
  "category",
  "component_path",
  "loads",
  "test_default",
  "test_typical_realistic",
  "test_zero",
  "test_blank",
  "test_negative",
  "test_very_large",
  "test_long_decimal",
  "failure_detail",
  "severity",
  "logic",
  "possible_duplicate_of",
  "content_words",
  "content_flag",
  "formula_as_implemented",
  "gsc_clicks",
  "gsc_impressions",
  "gsc_position",
  "finance_fit",
  "priority",
  "suggested_bucket",
  "notes",
];

function writeCsv(rowsMap: Map<string, AuditRow>) {
  const lines = [HEADERS.join(",")];
  for (const slug of realSlugs) {
    const r = rowsMap.get(slug);
    if (!r) continue;
    lines.push(
      [
        r.slug,
        r.url,
        r.category,
        r.component_path,
        r.loads,
        r.test_default,
        r.test_typical_realistic,
        r.test_zero,
        r.test_blank,
        r.test_negative,
        r.test_very_large,
        r.test_long_decimal,
        r.failure_detail,
        r.severity,
        r.logic,
        r.possible_duplicate_of,
        r.content_words,
        r.content_flag,
        r.formula_as_implemented,
        r.gsc_clicks,
        r.gsc_impressions,
        r.gsc_position,
        r.finance_fit,
        r.priority,
        r.suggested_bucket,
        r.notes,
      ]
        .map(csvEscape)
        .join(",")
    );
  }
  fs.writeFileSync(path.resolve("audits/calculator/audit.csv"), lines.join("\n"), "utf8");
}

async function main() {
  const progressPath = path.resolve("audits/calculator/audit_progress.jsonl");
  const completed = new Map<string, AuditRow>();

  if (fs.existsSync(progressPath)) {
    const lines = fs.readFileSync(progressPath, "utf8").split(/\r?\n/).filter(Boolean);
    for (const l of lines) {
      try {
        const obj = JSON.parse(l) as AuditRow;
        completed.set(obj.slug, obj);
      } catch {}
    }
    console.log(`Resuming from ${completed.size} already-audited calculators.`);
  }

  const remaining = realSlugs.filter((s) => !completed.has(s));
  console.log(`Total real: ${realSlugs.length}, Remaining: ${remaining.length}`);
  if (remaining.length === 0) {
    writeCsv(completed);
    console.log("All 1,635 calculators already audited. CSV updated.");
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

  for (let start = 0; start < remaining.length; start += BATCH_SIZE) {
    const batch = remaining.slice(start, start + BATCH_SIZE);
    const batchNum = Math.floor((completed.size) / BATCH_SIZE) + 1;
    const t0 = Date.now();
    let idx = 0;

    async function worker() {
      while (true) {
        const i = idx++;
        if (i >= batch.length) break;
        const slug = batch[i];
        const row = await auditOne(context, slug);
        completed.set(slug, row);
        fs.appendFileSync(progressPath, JSON.stringify(row) + "\n", "utf8");
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    writeCsv(completed);
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`Batch ${batchNum} saved (${completed.size}/${realSlugs.length} done in ${secs}s)`);
  }

  await browser.close();
  console.log("Full audit complete! Saved audits/calculator/audit.csv");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
