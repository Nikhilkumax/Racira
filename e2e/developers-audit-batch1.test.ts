import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.use({ viewport: { width: 375, height: 812 }, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const timestamp = (value: string) => [...value.slice(0, 10).toUpperCase()]
  .reduce((n, char) => n * 32 + alphabet.indexOf(char), 0);
const normal = (value: string) => value.replace(/\r\n/g, "\n");
let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
});
test.afterEach(async ({ page }) => {
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
async function open(page: Page, slug: string) {
  const response = await page.goto(`/developers/${slug}`, { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);
  expect(await response!.text()).toContain('class="seo-prose"');
  await page.waitForFunction(() => {
    const input = document.querySelector('input[type="number"]');
    return input && Object.keys(input).some(key => key.startsWith("__reactProps"));
  });
}

test("CSS Grid: known layout, bounds, and preview/export parity at 375px", async ({ page }, info) => {
  await open(page, "css-grid-generator");
  const cols = page.getByRole("spinbutton", { name: /^Cols/ });
  const rows = page.getByRole("spinbutton", { name: /^Rows/ });
  const gap = page.getByRole("spinbutton", { name: /^Gap/ });
  const preview = page.getByTestId("grid-preview");
  const css = page.getByTestId("grid-css");
  await expect(preview.locator(":scope > div")).toHaveCount(6);
  await expect(css).toHaveText("display: grid;\ngrid-template-columns: repeat(3, minmax(0, 1fr));\ngrid-template-rows: repeat(2, 48px);\ngap: 8px;");
  for (const [c, r, g] of [[1, 1, 0], [8, 6, 32], [3, 2, 8]]) {
    await cols.fill(String(c)); await rows.fill(String(r)); await gap.fill(String(g));
    await expect(preview.locator(":scope > div")).toHaveCount(c * r);
    const parity = await page.evaluate(() => {
      const preview = document.querySelector<HTMLElement>('[data-testid="grid-preview"]')!;
      const exportElement = document.createElement("div");
      exportElement.style.cssText = document.querySelector('[data-testid="grid-css"]')!.textContent!;
      const keys = ["display", "gridTemplateColumns", "gridTemplateRows", "gap"] as const;
      return { equal: keys.every(key => preview.style[key] === exportElement.style[key]),
        columnsValid: CSS.supports("grid-template-columns", exportElement.style.gridTemplateColumns),
        rowsValid: CSS.supports("grid-template-rows", exportElement.style.gridTemplateRows),
        gapValid: CSS.supports("gap", exportElement.style.gap),
        heights: [...preview.children].map(cell => cell.getBoundingClientRect().height) };
    });
    expect(parity.equal && parity.columnsValid && parity.rowsValid && parity.gapValid).toBe(true);
    expect(parity.heights.every(height => height === 48)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await page.screenshot({ path: info.outputPath(`grid-${c}-${r}-${g}-375.png`), fullPage: true });
  }
  for (const [field, values] of [[cols, ["", "-1", "0", "1.5", "9", "1000000000"]],
    [rows, ["", "0", "-1", "2.5", "7", "1000000000"]],
    [gap, ["", "-1", "1.5", "33", "1000000000"]]] as const) {
    for (const value of values) {
      await field.fill(value);
      await expect(page.locator(".racira-page-container.pt-3").getByRole("alert")).toContainText("must be a whole number");
      await expect(preview).toHaveCount(0);
      await expect(css).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    }
    await field.fill(field === gap ? "8" : "2");
  }
  await expect(preview).toBeVisible();
  await page.screenshot({ path: info.outputPath("grid-restored-375.png"), fullPage: true });
});

test("UUID/ULID: timestamp, format, complete case, counts and actual clipboard/download at 375px", async ({ page }, info) => {
  await open(page, "uuid-generator");
  const output = page.locator(".racira-page-container.pt-3 pre").first();
  const count = page.getByRole("spinbutton");
  const generate = page.getByRole("button", { name: "Generate", exact: true });
  async function select(index: number, name: string) {
    await page.getByRole("combobox").nth(index).click();
    await page.getByRole("option", { name, exact: true }).click();
    await expect(page.getByRole("combobox").nth(index)).toHaveText(name);
  }
  for (const kind of ["UUID v4", "ULID"]) for (const letterCase of ["lowercase", "UPPERCASE"]) for (const amount of [1, 1000]) {
    await select(0, kind); await select(1, letterCase); await count.fill(String(amount));
    const previous = await output.textContent();
    const before = Date.now();
    await generate.click();
    await expect(output).not.toHaveText(previous!);
    await expect(page.locator(".racira-page-container.pt-3")).toContainText(`${amount} ${kind === "ULID" ? "ulid" : "v4"} generated`);
    const text = normal((await output.textContent())!);
    const after = Date.now();
    const identifiers = text.split("\n");
    expect(identifiers).toHaveLength(amount);
    expect(new Set(identifiers).size).toBe(amount);
    for (const value of identifiers) {
      expect(value).toBe(letterCase === "lowercase" ? value.toLowerCase() : value.toUpperCase());
      if (kind === "ULID") {
        expect(value).toMatch(/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i);
        expect(timestamp(value)).toBeGreaterThanOrEqual(before);
        expect(timestamp(value)).toBeLessThanOrEqual(after);
      } else expect(value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }
    await page.getByRole("button", { name: "Copy output", exact: true }).click();
    expect(normal(await page.evaluate(() => navigator.clipboard.readText()))).toBe(text);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download", exact: true }).click()]);
    const path = info.outputPath(`${kind}-${letterCase}-${amount}.txt`);
    await download.saveAs(path);
    expect(normal(await readFile(path, "utf8"))).toBe(text);
    await page.getByRole("button", { name: "Regenerate", exact: true }).click();
    await expect(output).not.toHaveText(text);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  }
  for (const invalid of ["", "-1", "0", "1.5", "1001", "1000000000"]) {
    await count.fill(invalid); await generate.click();
    await expect(output).toHaveText("Count must be a whole number from 1 to 1000");
    const downloads: string[] = [];
    const listener = (download: { suggestedFilename(): string }) => downloads.push(download.suggestedFilename());
    page.on("download", listener);
    await page.evaluate(() => navigator.clipboard.writeText("unchanged"));
    await page.getByRole("button", { name: "Copy output", exact: true }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("unchanged");
    await page.getByRole("button", { name: "Download", exact: true }).click();
    await page.waitForTimeout(200);
    expect(downloads).toEqual([]);
    page.off("download", listener);
  }
  await count.fill("1"); await generate.click();
  await expect(output).toHaveText(/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/);
  await page.screenshot({ path: info.outputPath("ulid-375.png"), fullPage: true });
});
