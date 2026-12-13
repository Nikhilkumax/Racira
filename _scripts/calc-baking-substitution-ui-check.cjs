/**
 * Browser check for the baking-substitution family (batch 8).
 *
 * Covers what the Playwright test does not: console errors, page-level
 * horizontal overflow at desktop and mobile widths, the collapsed state of
 * Advanced Options on first paint, and that a huge value never renders NaN,
 * Infinity or undefined.
 *
 * Usage:  node _scripts/calc-baking-substitution-ui-check.cjs [baseUrl]
 * Requires a production server already running (next start) at baseUrl.
 */
const { chromium } = require("playwright");

const BASE = process.argv[2] || process.env.CALC_BASE || "http://127.0.0.1:3002";

const PAGES = [
  { slug: "butter-to-oil-substitution-calculator", id: "butter-amount", adv: "butterfat", fill: "3", expect: ["3", "oil"] },
  { slug: "shortening-to-butter-substitution-calculator", id: "fat-amount", adv: "butterfat", fill: "226", expect: ["226"] },
  { slug: "buttermilk-substitution-calculator", id: "buttermilk-cups", adv: "method", fill: "2", expect: ["2 tbsp"] },
  { slug: "sugar-to-honey-baking-substitution-calculator", id: "sugar-cups", adv: "oven", fill: "2", expect: ["1½ cups"] },
  { slug: "egg-substitution-amount-calculator", id: "eggs", adv: "prefer", fill: "6", expect: ["6"] },
];

const badText = /(NaN|Infinity|undefined)/;

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  const notes = [];

  for (const p of PAGES) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const consoleErrors = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));

    const res = await page.goto(`${BASE}/calculator/${p.slug}`, { waitUntil: "networkidle" });
    if (res.status() !== 200) problems.push(`${p.slug}: HTTP ${res.status()}`);

    // wait for the lazy component to hydrate
    await page
      .waitForFunction(
        (id) => {
          const el = document.querySelector(`#${id}`);
          return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps$"));
        },
        p.id,
        { timeout: 30000 },
      )
      .catch(() => problems.push(`${p.slug}: never hydrated`));

    // component-level h1 present and matching the page heading
    const compH1 = await page.locator(".tool-wrapper h1").first().textContent();
    const visibleH1 = await page.locator("h1:visible").first().textContent();
    if (!compH1) problems.push(`${p.slug}: no component-level h1`);
    if (compH1 && visibleH1 && compH1.trim() !== visibleH1.trim()) {
      problems.push(`${p.slug}: h1 mismatch "${compH1}" vs "${visibleH1}"`);
    }

    // Advanced Options is collapsed on load
    const advOnLoad = await page.locator(`#${p.adv}`).count();
    if (advOnLoad !== 0) problems.push(`${p.slug}: advanced input visible before expanding`);

    await page.fill(`#${p.id}`, p.fill);
    await page.getByRole("button", { name: "Calculate", exact: true }).click();
    await page.waitForTimeout(150);
    const bodyText = await page.locator("body").innerText();
    if (badText.test(bodyText)) problems.push(`${p.slug}: rendered NaN/Infinity/undefined`);
    for (const want of p.expect) {
      if (!bodyText.includes(want)) problems.push(`${p.slug}: expected "${want}" in results`);
    }

    // absurd input must not produce NaN/Infinity either
    await page.fill(`#${p.id}`, "9999999");
    await page.waitForTimeout(120);
    const afterHuge = await page.locator("body").innerText();
    if (badText.test(afterHuge)) problems.push(`${p.slug}: huge input rendered NaN/Infinity/undefined`);
    const disabled = await page.getByRole("button", { name: "Calculate", exact: true }).isDisabled();
    if (!disabled) notes.push(`${p.slug}: Calculate NOT disabled on 9999999 (guard is range-based)`);

    // no horizontal overflow at desktop width
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) problems.push(`${p.slug}: horizontal overflow ${overflow}px at 1440`);

    // and none at mobile width
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(150);
    const overflowMobile = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (overflowMobile > 1) problems.push(`${p.slug}: horizontal overflow ${overflowMobile}px at 390`);

    if (consoleErrors.length) problems.push(`${p.slug}: console errors -> ${consoleErrors.slice(0, 3).join(" | ")}`);
    console.log(
      `  ${problems.length === 0 ? "ok  " : "····"} ${p.slug}  h1="${(compH1 || "").trim()}"  overflow1440=${overflow}  overflow390=${overflowMobile}  consoleErrors=${consoleErrors.length}`,
    );
    await page.close();
  }

  await browser.close();

  console.log("");
  notes.forEach((n) => console.log("note: " + n));
  if (problems.length) {
    console.error(`FAILED with ${problems.length} problem(s):`);
    problems.forEach((p) => console.error("  ✗ " + p));
    process.exit(1);
  }
  console.log(`OK — ${PAGES.length}/${PAGES.length} pages: 200, hydrated, h1 match, no console errors, no overflow at 1440 or 390, no NaN/Infinity`);
})();
