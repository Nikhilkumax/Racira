/**
 * calculator-baking-substitution.test.ts — functional verification of the
 * baking-substitution family (batch 8, everyday-life sub-registry).
 *
 * Each test drives the REAL tool with real input and asserts a known-correct
 * result, not just "the page loaded". The expected numbers are the same
 * independently-computed values recorded in
 * _scripts/calc-baking-substitution-verify.cjs, so a UI that silently renders a
 * sibling's engine fails here.
 *
 * Two things this file has to get right, both learned the hard way in batch 7:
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
 * server started from the same directory. Run `next start -p 3002` first so the
 * config reuses it, or point CALC_BASE at another origin:
 *   CALC_BASE=http://127.0.0.1:3100 npx playwright test e2e/calculator-baking-substitution.test.ts
 */
import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.CALC_BASE || "http://localhost:3002";

const calcButton = (page: Page) => page.getByRole("button", { name: "Calculate", exact: true });
const primaryCard = (page: Page) => page.locator(".bg-primary\\/10").first();

/** Wait until React has hydrated the lazy component (its inputs start inert). */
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

async function open(page: Page, slug: string, firstInputId: string, title: string) {
  await page.goto(`${BASE}/calculator/${slug}`, { waitUntil: "networkidle" });
  await waitForHydration(page, firstInputId);
  await expect(page.locator(".tool-wrapper h1")).toHaveText(title);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
}

test.describe("Baking substitution family (batch 8)", () => {
  test.setTimeout(90_000);

  test("butter-to-oil: 1 cup butter → ¾ cup oil (177 ml)", async ({ page }) => {
    await open(page, "butter-to-oil-substitution-calculator", "butter-amount", "Butter to Oil Substitution Calculator");

    await page.fill("#butter-amount", "1");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("¾ cup");
    await expect(primaryCard(page)).toContainText("177 ml");

    // The chart's metric column: 100 g butter → 78 ml oil.
    await page.getByRole("button", { name: "By weight (grams)", exact: true }).click();
    await page.fill("#butter-amount", "100");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("78 ml");

    // ½ cup (one stick) → 6 tbsp
    await page.getByRole("button", { name: "By volume (cups, tbsp)", exact: true }).click();
    await page.fill("#butter-amount", "0.5");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("6 tbsp");
  });

  test("shortening-to-butter: 113 g butter at 80% fat → 90.4 g shortening, and back", async ({ page }) => {
    await open(
      page,
      "shortening-to-butter-substitution-calculator",
      "fat-amount",
      "Shortening to Butter Substitution Calculator",
    );

    await page.fill("#fat-amount", "113");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("90.4 g");

    // reverse at the 80% butterfat default: 100 g shortening → 125 g butter
    await page.getByRole("button", { name: "Shortening → butter", exact: true }).click();
    await page.fill("#fat-amount", "100");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("125.0 g");
  });

  test("buttermilk: 2 cups → 2 tbsp acid + 1 cup + 14 tbsp milk", async ({ page }) => {
    await open(page, "buttermilk-substitution-calculator", "buttermilk-cups", "Buttermilk Substitution Calculator");

    await page.fill("#buttermilk-cups", "2");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("2 tbsp");
    await expect(primaryCard(page)).toContainText("1 cup + 14 tbsp");

    // every method is listed, scaled to the same 2 cups
    await expect(page.locator("body")).toContainText("Cream of tartar");
    await expect(page.locator("body")).toContainText("2½ tsp – 3½ tsp");
  });

  test("sugar-to-honey: 1 cup sugar at 350 °F → ¾ cup honey, 3 tbsp less liquid, ⅜ tsp soda, 325 °F", async ({
    page,
  }) => {
    await open(
      page,
      "sugar-to-honey-baking-substitution-calculator",
      "sugar-cups",
      "Sugar to Honey Baking Substitution Calculator",
    );

    await page.fill("#sugar-cups", "1");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("¾ cup");
    await expect(primaryCard(page)).toContainText("3 tbsp");

    const body = page.locator("body");
    await expect(body).toContainText("⅜ tsp");
    await expect(body).toContainText("325");
  });

  test("egg-substitution: 3 eggs → 3 tbsp flax + 9 tbsp water, switch to banana", async ({ page }) => {
    await open(page, "egg-substitution-amount-calculator", "eggs", "Egg Substitution Amount Calculator");

    await page.fill("#eggs", "3");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("3 tbsp");
    await expect(primaryCard(page)).toContainText("9 tbsp");

    // pick a different substitute from the advanced panel
    await page.getByRole("button", { name: "Advanced Options", exact: false }).first().click();
    await page.selectOption("#prefer", "banana");
    await calcButton(page).click();
    await expect(primaryCard(page)).toContainText("¾ cup");
  });

  test("validation and collapsed advanced options hold on all five", async ({ page }) => {
    const cases: { slug: string; firstInput: string; title: string; advChild: string }[] = [
      {
        slug: "butter-to-oil-substitution-calculator",
        firstInput: "butter-amount",
        title: "Butter to Oil Substitution Calculator",
        advChild: "butterfat",
      },
      {
        slug: "shortening-to-butter-substitution-calculator",
        firstInput: "fat-amount",
        title: "Shortening to Butter Substitution Calculator",
        advChild: "butterfat",
      },
      {
        slug: "buttermilk-substitution-calculator",
        firstInput: "buttermilk-cups",
        title: "Buttermilk Substitution Calculator",
        advChild: "method",
      },
      {
        slug: "sugar-to-honey-baking-substitution-calculator",
        firstInput: "sugar-cups",
        title: "Sugar to Honey Baking Substitution Calculator",
        advChild: "oven",
      },
      {
        slug: "egg-substitution-amount-calculator",
        firstInput: "eggs",
        title: "Egg Substitution Amount Calculator",
        advChild: "prefer",
      },
    ];

    for (const c of cases) {
      await open(page, c.slug, c.firstInput, c.title);

      // advanced inputs start collapsed, then expand on demand
      await expect(page.locator(`#${c.advChild}`)).toHaveCount(0);
      await page.getByRole("button", { name: "Advanced Options", exact: false }).first().click();
      await expect(page.locator(`#${c.advChild}`)).toBeVisible();

      // a zero input disables Calculate and explains why
      await page.fill(`#${c.firstInput}`, "0");
      await expect(calcButton(page)).toBeDisabled();
      await expect(page.locator("body")).toContainText(/above zero|Enter a/i);

      // and an absurd input is refused too
      await page.fill(`#${c.firstInput}`, "9999999");
      await expect(calcButton(page)).toBeDisabled();
    }
  });
});
