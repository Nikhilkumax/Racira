/**
 * End-to-end interaction check for the 5 baker's-percentage calculators.
 *
 * Drives the real page in Chromium: types into the inputs, presses Calculate and
 * asserts the rendered result changes to the hand-computed value. Also asserts
 * the h1, the validation path (zero input disables Calculate and shows a
 * message) and that the console stays clean.
 *
 * Usage: node _scripts/calc-bakers-percent-ui-check.cjs [baseUrl]
 * Default baseUrl: http://127.0.0.1:3100
 */
const { chromium } = require("playwright-core");

const BASE = process.argv[2] || "http://127.0.0.1:3100";

const CASES = [
  {
    slug: "dough-hydration-percentage-calculator",
    h1: "Dough Hydration Percentage Calculator",
    set: [{ id: "flour", value: "1000" }],
    expect: "70.0%",
    expectAlso: "700",
    zeroId: "flour",
    advChild: "salt",
  },
  {
    slug: "flour-weight-calculator",
    h1: "Flour Weight Calculator",
    set: [
      { id: "loaves", value: "1" },
      { id: "loaf-weight", value: "1680" },
      { id: "hydration", value: "65" },
    ],
    expect: "1.00 kg",
    expectAlso: "650",
    zeroId: "loaves",
    advChild: "salt-pct",
  },
  {
    slug: "yeast-quantity-calculator",
    h1: "Yeast Quantity Calculator",
    set: [
      { id: "flour", value: "500" },
      { id: "yeast-pct", value: "1" },
    ],
    expect: "5.0 g",
    expectAlso: "1.61",
    zeroId: "flour",
    advChild: "pre-share",
  },
  {
    slug: "salt-to-recipe-ratio-calculator",
    h1: "Salt to Recipe Ratio Calculator",
    set: [
      { id: "flour", value: "500" },
      { id: "salt-pct", value: "1.8" },
    ],
    expect: "9.0 g",
    expectAlso: "1.5",
    zeroId: "flour",
    advChild: "hydration",
  },
  {
    slug: "sourdough-starter-hydration-calculator",
    h1: "Sourdough Starter Hydration Calculator",
    set: [{ id: "target-total", value: "300" }],
    expect: "136 + 136 g",
    expectAlso: "27",
    zeroId: "target-total",
    advChild: "ratio",
  },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => consoleErrors.push("pageerror: " + String(e).slice(0, 200)));

  let failures = 0;
  const report = [];

  for (const c of CASES) {
    const url = `${BASE}/calculator/${c.slug}`;
    await page.goto(url, { waitUntil: "networkidle" });
    // The component is lazy-loaded, so the prerendered inputs are inert until the
    // client chunk hydrates. Clicking before then is a silent no-op.
    await page.waitForFunction(
      (id) => {
        const el = document.querySelector(`#${id}`);
        return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps$"));
      },
      c.zeroId,
      { timeout: 30000 },
    );
    const h1 = (await page.locator("h1").first().textContent()) || "";
    let ok = h1.trim() === c.h1;

    // default render should already show a number, not a placeholder
    const before = (await page.locator(".bg-primary\\/10").first().innerText()).replace(/\s+/g, " ");

    // Gold Standard: advanced inputs live behind a collapsed disclosure.
    const advToggle = page.getByRole("button", { name: "Advanced Options", exact: false });
    const advPresent = (await advToggle.count()) > 0;
    const advChildHidden = advPresent ? !(await page.locator(`#${c.advChild}`).isVisible()) : false;
    if (advPresent) {
      await advToggle.first().click();
      await page.waitForTimeout(80);
    }
    const advChildShown = advPresent ? await page.locator(`#${c.advChild}`).isVisible() : false;
    const advOk = advPresent && advChildHidden && advChildShown;

    for (const s of c.set) {
      await page.fill(`#${s.id}`, s.value);
    }
    const calc = page.getByRole("button", { name: "Calculate", exact: true });
    await calc.click();
    await page.waitForTimeout(150);
    const after = (await page.locator(".bg-primary\\/10").first().innerText()).replace(/\s+/g, " ");

    const hasExpected = after.includes(c.expect);
    const hasAlso = after.includes(c.expectAlso) || (await page.locator("body").innerText()).includes(c.expectAlso);

    // validation: a zero input must disable Calculate and explain why
    await page.fill(`#${c.zeroId}`, "0");
    await page.waitForTimeout(100);
    const disabled = await calc.isDisabled();
    const bodyText = await page.locator("body").innerText();
    const warned = /above zero|Enter a/i.test(bodyText);

    ok = ok && hasExpected && hasAlso && disabled && warned && before !== after && advOk;
    if (!ok) failures++;

    report.push({
      slug: c.slug,
      h1: h1.trim() === c.h1 ? "ok" : `MISMATCH "${h1.trim()}"`,
      changed: before !== after ? "ok" : "NO CHANGE",
      expected: hasExpected ? "ok" : `MISSING "${c.expect}"`,
      expectedAlso: hasAlso ? "ok" : `MISSING "${c.expectAlso}"`,
      zeroDisabled: disabled ? "ok" : "NOT DISABLED",
      zeroWarned: warned ? "ok" : "NO MESSAGE",
      advanced: advOk ? "ok (collapsed, expands)" : "BROKEN ADVANCED DISCLOSURE",
      rendered: after.slice(0, 90),
    });
  }

  await browser.close();

  console.log("");
  for (const r of report) {
    console.log(
      `${r.slug}\n  h1=${r.h1} changed=${r.changed} expect=${r.expected} expectAlso=${r.expectedAlso} zeroDisabled=${r.zeroDisabled} zeroWarned=${r.zeroWarned} advanced=${r.advanced}\n  -> "${r.rendered}"`,
    );
  }
  console.log("");
  console.log("console errors:", consoleErrors.length ? consoleErrors : "none");
  if (failures || consoleErrors.length) {
    console.log(`UI CHECK FAILED (${failures} page failure(s), ${consoleErrors.length} console error(s))`);
    process.exit(1);
  }
  console.log("UI CHECK PASSED (5/5 pages, 0 console errors)");
})();
