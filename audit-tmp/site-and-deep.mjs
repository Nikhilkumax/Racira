import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";

// Minimal 2x2 PNG (top-left red #FF0000, top-right green #00FF00, bottom-left blue #0000FF, bottom-right white #FFFFFF)
// We'll generate it via browser canvas and save to audit-tmp/test-2x2.png if needed, or just use page.evaluate to create a PNG file.

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();

  // 1. Site-level AdSense checks
  const sitePages = [
    "/privacy-policy",
    "/terms-of-service",
    "/about",
    "/contact",
    "/ads.txt",
    "/robots.txt",
    "/sitemap.xml",
    "/colors",
    "/colors/pickers",
  ];
  const siteResults = {};
  for (const p of sitePages) {
    const resp = await page.goto(`${BASE}${p}`, { waitUntil: "domcontentloaded", timeout: 20000 });
    const status = resp ? resp.status() : 0;
    const text = await page.evaluate(() => document.body?.innerText?.slice(0, 500) || "");
    const title = await page.title();
    const hasAdSenseScript = await page.evaluate(() =>
      Boolean(document.querySelector('script[src*="adsbygoogle.js"], meta[name="google-adsense-account"]'))
    );
    const hasNoAdsAttr = await page.evaluate(() => Boolean(document.querySelector('[data-no-ads="true"]')));
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
    await page.setViewportSize({ width: 1280, height: 800 });
    siteResults[p] = { status, title, hasAdSenseScript, hasNoAdsAttr, mobileOverflow, preview: text.replace(/\s+/g, " ").slice(0, 200) };
  }

  // 2. Deep functional tests
  const deep = {};

const TOOL_CARD = ".racira-page-container > .rounded-xl";
  // A. color-format-converter
  await page.goto(`${BASE}/colors/color-format-converter`, { waitUntil: "domcontentloaded" });
  const convInput = page.locator(`${TOOL_CARD} input.font-mono`).first();
  await convInput.fill("#FF0000");
  await page.waitForTimeout(150);
  const convRedText = await page.locator(TOOL_CARD).first().innerText();
  await convInput.fill("#0F0");
  await page.waitForTimeout(150);
  const conv3Text = await page.locator(TOOL_CARD).first().innerText();
  await convInput.fill("#FF000080");
  await page.waitForTimeout(150);
  const conv8Text = await page.locator(TOOL_CARD).first().innerText();
  deep["color-format-converter"] = {
    redHasRgb255: convRedText.includes("rgb(255, 0, 0)"),
    redHasHsl0: convRedText.includes("hsl(0, 100%, 50%)"),
    hex3Works: conv3Text.includes("rgb(0, 255, 0)"),
    hex8Accepted: conv8Text.includes("FF000080") && !conv8Text.includes("rgb(0, 255, 0)"),
    redSample: convRedText.slice(0, 300),
  };

  // B. contrast-checker
  await page.goto(`${BASE}/colors/contrast-checker`, { waitUntil: "domcontentloaded" });
  const ccInputs = page.locator(`${TOOL_CARD} input.font-mono`);
  await ccInputs.nth(0).fill("#000000");
  await ccInputs.nth(1).fill("#FFFFFF");
  await page.waitForTimeout(150);
  const cc21 = await page.locator(TOOL_CARD).first().innerText();
  await ccInputs.nth(0).fill("#777777");
  await ccInputs.nth(1).fill("#FFFFFF");
  await page.waitForTimeout(150);
  const ccMid = await page.locator(TOOL_CARD).first().innerText();
  deep["contrast-checker"] = {
    blackOnWhite21: /21(\.00)?:1/.test(cc21),
    midGreyRatio: ccMid.match(/\d+\.\d+:1/)?.[0] || "not-found",
    cc21Sample: cc21.slice(0, 300),
  };

  // C. color-inverter
  await page.goto(`${BASE}/colors/color-inverter`, { waitUntil: "domcontentloaded" });
  await page.locator(`${TOOL_CARD} input.font-mono`).first().fill("#FF0000");
  await page.waitForTimeout(150);
  const invText = await page.locator(TOOL_CARD).first().innerText();
  deep["color-inverter"] = {
    redInvertedToCyan: /#00ffff/i.test(invText),
    sample: invText.slice(0, 250),
  };

  // D. color-name-lookup
  await page.goto(`${BASE}/colors/color-name-lookup`, { waitUntil: "domcontentloaded" });
  await page.locator(`${TOOL_CARD} input.font-mono`).first().fill("#FF0000");
  await page.waitForTimeout(150);
  const nameText = await page.locator(TOOL_CARD).first().innerText();
  deep["color-name-lookup"] = {
    isRed: /\bred\b/i.test(nameText) && /distance:\s*0\b/i.test(nameText),
    sample: nameText.slice(0, 250),
  };

  // E. color-format-validator
  await page.goto(`${BASE}/colors/color-format-validator`, { waitUntil: "domcontentloaded" });
  const valInput = page.locator(`${TOOL_CARD} input`).first();
  await valInput.fill("#FF0000");
  await page.waitForTimeout(100);
  const valRed = await page.locator(TOOL_CARD).first().innerText();
  await valInput.fill("#FF000080");
  await page.waitForTimeout(100);
  const val8 = await page.locator(TOOL_CARD).first().innerText();
  await valInput.fill("not-a-color");
  await page.waitForTimeout(100);
  const valBad = await page.locator(TOOL_CARD).first().innerText();
  await valInput.fill("");
  await page.waitForTimeout(100);
  const valEmpty = await page.locator(TOOL_CARD).first().innerText();
  deep["color-format-validator"] = {
    redValid: /valid/i.test(valRed),
    hex8Valid: /valid/i.test(val8) && !/invalid/i.test(val8),
    badInvalid: /invalid|not valid/i.test(valBad),
    emptyState: valEmpty.slice(0, 150),
  };

  // F. Check mismatched / misleading component tools
  for (const slug of [
    "pantone-to-hex-reference",
    "ral-to-hex-reference",
    "adobe-spectrum-color-reference",
    "github-primer-color-reference",
    "material-ui-color-exporter",
    "webcam-color-picker",
    "color-blindness-test",
    "munsell-color-system-reference",
  ]) {
    await page.goto(`${BASE}/colors/${slug}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(150);
    const txt = await page.locator(TOOL_CARD).first().innerText();
    deep[slug] = { preview: txt.replace(/\s+/g, " ").slice(0, 300) };
  }

  // G. Test image upload on image-color-picker
  await page.goto(`${BASE}/colors/image-color-picker`, { waitUntil: "domcontentloaded" });
  const pngBase64 = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 20;
    c.height = 20;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#FF0000";
    ctx.fillRect(0, 0, 20, 20);
    return c.toDataURL("image/png").split(",")[1];
  });
  fs.writeFileSync("audit-tmp/test-red.png", Buffer.from(pngBase64, "base64"));
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.count() > 0) {
    await fileInput.setInputFiles("audit-tmp/test-red.png");
    await page.waitForTimeout(300);
    const afterUpload = await page.locator(TOOL_CARD).first().innerText();
    const hasCanvas = (await page.locator(`${TOOL_CARD} canvas`).count()) > 0;
    deep["image-color-picker-upload"] = { hasCanvas, afterUpload: afterUpload.slice(0, 250) };
  }

  await browser.close();
  fs.writeFileSync("audit-tmp/site-and-deep.json", JSON.stringify({ siteResults, deep }, null, 2));
  console.log("Wrote audit-tmp/site-and-deep.json");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
