/**
 * calculator-bakers-percent.test.ts — functional verification of the
 * baker's-percentage family (batch 7, everyday-life sub-registry).
 *
 * Each test drives the REAL tool with real input and asserts a known-correct
 * result, not just "the page loaded". The expected numbers are the same
 * hand-computed values recorded in _scripts/calc-bakers-percent-verify.cjs.
 *
 * Two things this file has to get right, both learned the hard way:
 *
 * 1. HYDRATION. These components arrive through next/dynamic, so the prerendered
 *    HTML is inert until the client chunk executes. Clicking before then is a
 *    silent no-op, so every page waits for React to attach props to the first
 *    input before it interacts (`waitForHydration`).
 * 2. TWO h1s. ToolView renders the page-level <h1>{tool.name}</h1> and the
 *    component renders its own; [slug]/page.tsx then hides the component one with
 *    `.tool-wrapper h1:first-of-type { display: none }`. So there are two <h1>
 *    nodes but exactly ONE visible heading — assert the visible one by role and
 *    the component one inside .tool-wrapper.
 *
 * Playwright's webServer starts `npm run dev` on port 3002 when nothing is
 * listening there, and next dev rewrites .next — which breaks a production
 * server started from the same directory. Run a `next start` (or a real dev
 * server) on 3002 first so it is reused, or point CALC_BASE at another origin:
 *   CALC_BASE=http://127.0.0.1:3100 npx playwright test e2e/calculator-bakers-percent.test.ts
 */
import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.CALC_BASE || "http://localhost:3002";

const calcButton = (page: Page) => page.getByRole("button", { name: "Calculate", exact: true });
const primaryCard = (page: Page) => page.locator(".bg-primary\\/10").first();

/** Wait until React has hydrated the component (it is lazy-loaded, so the inputs start inert). */
async function waitForHydration(page: Page, firstInputId: string) {
  await page.waitForFunction(
    (id) => {
      const el = document.querySelector(`#${id}`);
      if (!el) return false;
      return Object.keys(el).some((k) => k.startsWith("__reactProps$"));
    },
    firstInputId,
    { timeout: 30_000 },
  );
}

async function open(page: Page, slug: string, firstInputId: string) {
  await page.goto(`${BASE}/calculator/${slug}`, { waitUntil: "networkidle" });
  await waitForHydration(page, firstInputId);
}

test.describe("Baker's percentage family (batch 7)", () => {
  test.setTimeout(90_000);

  test("dough-hydration-percentage-calculator: 1000 g flour at 70% → 700 g water", async ({ page }) => {
    await open(page, "dough-hydration-percentage-calculator", "flour");
    await expect(page.locator(".tool-wrapper h1")).toHaveText("Dough Hydration Percentage Calculator");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dough Hydration Percentage Calculator");

    await page.fill("#flour", "1000");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("70.0%");
    await expect(primaryCard(page)).toContainText("700 g");

    // the other direction: 375 g water over 500 g flour = 75%
    await page.getByRole("button", { name: "Hydration from water", exact: true }).click();
    await page.fill("#flour", "500");
    await page.fill("#water", "375");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("75.0%");
  });

  test("flour-weight-calculator: 1680 g dough at 65% → 1.00 kg flour", async ({ page }) => {
    await open(page, "flour-weight-calculator", "loaves");
    await expect(page.locator(".tool-wrapper h1")).toHaveText("Flour Weight Calculator");

    await page.fill("#loaves", "1");
    await page.fill("#loaf-weight", "1680");
    await page.fill("#hydration", "65");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("1.00 kg");
    await expect(page.locator("body")).toContainText("650");
  });

  test("yeast-quantity-calculator: 500 g flour at 1% → 5 g = 1.61 tsp instant", async ({ page }) => {
    await open(page, "yeast-quantity-calculator", "flour");
    await expect(page.locator(".tool-wrapper h1")).toHaveText("Yeast Quantity Calculator");

    await page.fill("#flour", "500");
    await page.fill("#yeast-pct", "1");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("5.0 g");
    await expect(primaryCard(page)).toContainText("1.61 tsp");

    // conversion direction: 10 g instant → 30.3 g fresh (10 / 0.33)
    await page.getByRole("button", { name: "Convert an amount", exact: true }).click();
    await page.fill("#amount", "10");
    await page.selectOption("#from-kind", "instant");
    await page.selectOption("#to-kind", "fresh");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("30.3");
  });

  test("salt-to-recipe-ratio-calculator: 500 g flour at 1.8% → 9 g = 1.5 tsp", async ({ page }) => {
    await open(page, "salt-to-recipe-ratio-calculator", "flour");
    await expect(page.locator(".tool-wrapper h1")).toHaveText("Salt to Recipe Ratio Calculator");

    await page.fill("#flour", "500");
    await page.fill("#salt-pct", "1.8");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("9.0 g");
    await expect(primaryCard(page)).toContainText("1.50 tsp");
    // 9 g measured in Morton (5.333 g/tsp) and Diamond Crystal (2.667 g/tsp)
    await expect(page.locator("body")).toContainText("1.69");
    await expect(page.locator("body")).toContainText("3.38");
  });

  test("sourdough-starter-hydration-calculator: 300 g fed 1:5:5 → 27 g seed + 136/136 g", async ({ page }) => {
    await open(page, "sourdough-starter-hydration-calculator", "target-total");
    await expect(page.locator(".tool-wrapper h1")).toHaveText("Sourdough Starter Hydration Calculator");

    await page.fill("#target-total", "300");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("136 + 136 g");
    await expect(primaryCard(page)).toContainText("27 g of starter");

    // 100 g starter at 100% → 65% is 50 g flour / 50 g water → 32.5 g water, so −17.5 g
    await page.getByRole("button", { name: "Change its hydration", exact: true }).click();
    await page.fill("#starter-total", "100");
    await page.fill("#from-pct", "100");
    await page.fill("#to-pct", "65");
    await calcButton(page).click();
    await expect(page.locator("body")).toContainText("17.5");
  });

  test("validation and collapsed advanced options hold on all five", async ({ page }) => {
    const cases: { slug: string; firstInput: string; zeroId: string; advChild: string }[] = [
      { slug: "dough-hydration-percentage-calculator", firstInput: "flour", zeroId: "flour", advChild: "salt" },
      { slug: "flour-weight-calculator", firstInput: "loaves", zeroId: "loaves", advChild: "salt-pct" },
      { slug: "yeast-quantity-calculator", firstInput: "flour", zeroId: "flour", advChild: "pre-share" },
      { slug: "salt-to-recipe-ratio-calculator", firstInput: "flour", zeroId: "flour", advChild: "hydration" },
      { slug: "sourdough-starter-hydration-calculator", firstInput: "target-total", zeroId: "target-total", advChild: "ratio" },
    ];

    for (const c of cases) {
      await open(page, c.slug, c.firstInput);

      // advanced inputs start collapsed, then expand on demand
      await expect(page.locator(`#${c.advChild}`)).toHaveCount(0);
      await page.getByRole("button", { name: "Advanced Options", exact: false }).first().click();
      await expect(page.locator(`#${c.advChild}`)).toBeVisible();

      // a zero input disables Calculate and explains why
      await page.fill(`#${c.zeroId}`, "0");
      await expect(calcButton(page)).toBeDisabled();
      await expect(page.locator("body")).toContainText(/above zero|not possible|Enter a/i);

      // and an absurd input is refused too
      await page.fill(`#${c.zeroId}`, "9999999");
      await expect(calcButton(page)).toBeDisabled();
    }
  });
});
