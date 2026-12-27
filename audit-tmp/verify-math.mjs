import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const TOOL_CARD = ".racira-page-container > .rounded-xl";
  const out = {};

  // 1. color-format-converter
  await page.goto(`${BASE}/colors/color-format-converter`, { waitUntil: "load" });
  await page.waitForTimeout(400);
  const convInput = page.locator(`${TOOL_CARD} input.font-mono`).first();
  await convInput.fill("#FF0000");
  await page.waitForTimeout(200);
  const redText = await page.locator(TOOL_CARD).first().innerText();
  await convInput.fill("#0F0");
  await page.waitForTimeout(200);
  const green3Text = await page.locator(TOOL_CARD).first().innerText();
  await convInput.fill("#FF000080");
  await page.waitForTimeout(200);
  const hex8Text = await page.locator(TOOL_CARD).first().innerText();
  out["color-format-converter"] = {
    redRgb: redText.includes("rgb(255, 0, 0)"),
    redHsl: redText.includes("hsl(0, 100%, 50%)"),
    redCmyk: redText.includes("cmyk(0%, 100%, 100%, 0%)"),
    redInt: redText.includes("16711680"),
    green3Rgb: green3Text.includes("rgb(0, 255, 0)"),
    hex8Ignored: hex8Text.includes("rgb(0, 255, 0)") && !hex8Text.includes("0.5"),
  };

  // 2. wcag-21-aa-checker & wcag-21-aaa-checker
  for (const slug of ["wcag-21-aa-checker", "wcag-21-aaa-checker", "wcag-30-apca-checker"]) {
    await page.goto(`${BASE}/colors/${slug}`, { waitUntil: "load" });
    await page.waitForTimeout(300);
    const inputs = page.locator(`${TOOL_CARD} input.font-mono`);
    await inputs.nth(0).fill("#000000");
    await inputs.nth(1).fill("#FFFFFF");
    await page.waitForTimeout(200);
    const t21 = await page.locator(TOOL_CARD).first().innerText();
    await inputs.nth(0).fill("#777777");
    await inputs.nth(1).fill("#FFFFFF");
    await page.waitForTimeout(200);
    const tMid = await page.locator(TOOL_CARD).first().innerText();
    out[slug] = {
      blackWhite: t21.replace(/\s+/g, " ").slice(0, 200),
      midGrey: tMid.replace(/\s+/g, " ").slice(0, 200),
    };
  }

  // 3. opacity-calculator & alpha-color-generator
  for (const slug of ["opacity-calculator", "alpha-color-generator"]) {
    await page.goto(`${BASE}/colors/${slug}`, { waitUntil: "load" });
    await page.waitForTimeout(300);
    const t = await page.locator(TOOL_CARD).first().innerText();
    out[slug] = { initial: t.replace(/\s+/g, " ").slice(0, 250) };
  }

  // 4. css-filter-generator (check canonical & robots)
  await page.goto(`${BASE}/colors/css-filter-generator`, { waitUntil: "load" });
  out["css-filter-generator-meta"] = await page.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
    robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") || "",
  }));

  await browser.close();
  fs.writeFileSync("audit-tmp/verify-math.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
