import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";
const inventory = JSON.parse(fs.readFileSync("audit-tmp/inventory.json", "utf8"));
const tools = inventory.tools;

const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || "25", 10);
const START_IDX = parseInt(process.env.START_IDX || "0", 10);
const END_IDX = Math.min(tools.length, START_IDX + BATCH_SIZE);

async function auditTool(context, tool) {
  const url = `${BASE}/colors/${tool.slug}`;
  const result = {
    idx: tool.idx,
    slug: tool.slug,
    name: tool.name,
    url: `/colors/${tool.slug}`,
    status: 0,
    consoleErrors: [],
    pageErrors: [],
    hydrationErrors: [],
    networkCalls: [],
    title: "",
    description: "",
    canonical: "",
    robots: "",
    h1: "",
    seoPresent: false,
    seoRenderedWords: 0,
    seoWidthMatch: false,
    seoWidthDiff: 0,
    seoHasBorder: false,
    mobileOverflowPx: 0,
    hasColorInput: false,
    normalHexWorks: null,
    hex3Works: null,
    hex8Works: null,
    emptyInputCrash: false,
    invalidInputCrash: false,
    copyButtonTested: false,
    copyButtonWorks: null,
    actionButtonTested: false,
    actionButtonWorks: null,
  };

  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error") {
      result.consoleErrors.push(text);
    }
    if (/hydrat/i.test(text)) {
      result.hydrationErrors.push(text);
    }
  });
  page.on("pageerror", (err) => {
    result.pageErrors.push(err.message);
  });
  page.on("request", (req) => {
    const reqUrl = req.url();
    if (reqUrl.startsWith(BASE)) {
      if (reqUrl.includes("/api/")) {
        result.networkCalls.push(reqUrl);
      }
    } else if (!reqUrl.startsWith("data:") && !reqUrl.startsWith("blob:") && !reqUrl.includes("tabler-icons") && !reqUrl.includes("fonts.g")) {
      result.networkCalls.push(reqUrl);
    }
  });

  try {
    const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });
    result.status = resp ? resp.status() : 0;
    await page.waitForTimeout(300);

    // Metadata & H1 & SEO layout
    const meta = await page.evaluate(() => {
      const title = document.title || "";
      const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
      const robots = document.querySelector('meta[name="robots"]')?.getAttribute("content") || "";
      const h1 = document.querySelector("h1")?.innerText?.trim() || "";

      const toolCard = document.querySelector(".racira-page-container > .rounded-xl.border");
      const seoSec = document.querySelector(".racira-page-container > section.mt-10");
      const seoProse = seoSec?.querySelector(".seo-prose");
      let seoPresent = Boolean(seoSec && seoProse);
      let seoRenderedWords = 0;
      let seoWidthDiff = 0;
      let seoWidthMatch = false;
      let seoHasBorder = false;

      if (seoSec && seoProse) {
        const text = (seoProse.textContent || "").trim();
        seoRenderedWords = text ? text.split(/\s+/).length : 0;
        const secRect = seoSec.getBoundingClientRect();
        const cardRect = toolCard ? toolCard.getBoundingClientRect() : null;
        if (cardRect) {
          seoWidthDiff = Math.round(Math.abs(secRect.width - cardRect.width));
          seoWidthMatch = seoWidthDiff <= 2;
        }
        const cs = getComputedStyle(seoSec);
        const bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth);
        seoHasBorder = bw > 0;
      }

      return { title, desc, canonical, robots, h1, seoPresent, seoRenderedWords, seoWidthMatch, seoWidthDiff, seoHasBorder };
    });

    Object.assign(result, {
      title: meta.title,
      description: meta.description,
      canonical: meta.canonical,
      robots: meta.robots,
      h1: meta.h1,
      seoPresent: meta.seoPresent,
      seoRenderedWords: meta.seoRenderedWords,
      seoWidthMatch: meta.seoWidthMatch,
      seoWidthDiff: meta.seoWidthDiff,
      seoHasBorder: meta.seoHasBorder,
    });

    // Mobile 375px check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(100);
    result.mobileOverflowPx = await page.evaluate(() => {
      return Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
    });

    // Back to desktop for interaction tests
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(100);

    // Check ColorField / text input interaction
    const toolCard = page.locator(".racira-page-container > .rounded-xl").first();
    const hexInput = toolCard.locator('input.font-mono, input[type="text"]').first();
    if (await hexInput.count() > 0 && await hexInput.isVisible()) {
      result.hasColorInput = true;
      const beforeText = await toolCard.innerText();
      await hexInput.fill("#FF0000");
      await page.waitForTimeout(100);
      const afterRed = await toolCard.innerText();
      result.normalHexWorks = afterRed !== beforeText || afterRed.includes("FF0000") || afterRed.includes("255");

      // 3-digit hex
      await hexInput.fill("#0F0");
      await page.waitForTimeout(100);
      const after3 = await toolCard.innerText();
      result.hex3Works = after3 !== afterRed || after3.toLowerCase().includes("00ff00") || after3.includes("0, 255, 0");

      // 8-digit hex
      await hexInput.fill("#FF000080");
      await page.waitForTimeout(100);
      const after8 = await toolCard.innerText();
      result.hex8Works = after8.includes("FF000080") && (after8 !== after3);

      // Empty
      await hexInput.fill("");
      await page.waitForTimeout(100);
      result.emptyInputCrash = result.pageErrors.length > 0;

      // Invalid
      await hexInput.fill("not-a-color-xyz");
      await page.waitForTimeout(100);
      result.invalidInputCrash = result.pageErrors.length > 0;
    }

    // Copy button test
    const copyBtn = toolCard.locator('button:has-text("Copy")').first();
    if (await copyBtn.count() > 0 && await copyBtn.isVisible()) {
      result.copyButtonTested = true;
      try {
        await copyBtn.click({ timeout: 2000 });
        await page.waitForTimeout(100);
        const btnText = await copyBtn.innerText();
        result.copyButtonWorks = /copied/i.test(btnText) || result.pageErrors.length === 0;
      } catch {
        result.copyButtonWorks = false;
      }
    }

    // Action button (Random / Shuffle / Generate / Reset)
    const actionBtn = toolCard.locator('button:has-text("Random"), button:has-text("Shuffle"), button:has-text("Generate"), button:has-text("Reset"), button:has-text("Roll")').first();
    if (await actionBtn.count() > 0 && await actionBtn.isVisible()) {
      result.actionButtonTested = true;
      try {
        const before = await toolCard.innerText();
        await actionBtn.click({ timeout: 2000 });
        await page.waitForTimeout(100);
        const after = await toolCard.innerText();
        result.actionButtonWorks = (before !== after) || result.pageErrors.length === 0;
      } catch {
        result.actionButtonWorks = false;
      }
    }
  } catch (err) {
    result.pageErrors.push(String(err));
  } finally {
    await page.close();
  }
  return result;
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const slice = tools.slice(START_IDX, END_IDX);
  const results = [];

  // Run 4 at a time
  for (let i = 0; i < slice.length; i += 4) {
    const chunk = slice.slice(i, i + 4);
    const res = await Promise.all(chunk.map((t) => auditTool(context, t)));
    results.push(...res);
  }

  await browser.close();
  const outPath = `audit-tmp/batch-${START_IDX}-${END_IDX}.json`;
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`Wrote ${results.length} results to ${outPath}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
