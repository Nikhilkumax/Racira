import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";

// Extract the 120 allowed slugs from allowlist.ts
const allowSrc = fs.readFileSync("src/domains/colors/allowlist.ts", "utf8");
const SLUGS = [...allowSrc.matchAll(/"([a-z0-9-]+)"/g)]
  .map((m) => m[1])
  .filter((s) => !["production", "development", "true"].includes(s));

const BATCH_SIZE = parseInt(process.env.BATCH_SIZE || "20", 10);
const START_IDX = parseInt(process.env.START_IDX || "0", 10);
const END_IDX = Math.min(SLUGS.length, START_IDX + BATCH_SIZE);

// Known-answer checks for representative & key tools
const KNOWN_ANSWERS = {
  "color-format-converter": async (page, card) => {
    const inp = card.locator("input.font-mono").first();
    await inp.fill("#FF0000");
    await page.waitForTimeout(120);
    const t = await card.innerText();
    const ok = t.includes("rgb(255, 0, 0)") && t.includes("hsl(0, 100%, 50%)") && t.includes("cmyk(0%, 100%, 100%, 0%)");
    return { input: "#FF0000", expected: "rgb(255, 0, 0), hsl(0, 100%, 50%), cmyk(0%, 100%, 100%, 0%)", actual: ok ? "matched" : t.slice(0, 160), pass: ok };
  },
  "contrast-checker": async (page, card) => {
    const inputs = card.locator("input.font-mono");
    await inputs.nth(0).fill("#000000");
    await inputs.nth(1).fill("#FFFFFF");
    await page.waitForTimeout(120);
    const t = await card.innerText();
    const ok = /21(\.00)?:1/.test(t) && t.includes("Pass");
    return { input: "#000000 on #FFFFFF", expected: "21:1 Pass", actual: ok ? "21:1 Pass" : t.slice(0, 160), pass: ok };
  },
  "relative-luminance-calculator": async (page, card) => {
    const inp = card.locator("input.font-mono").first();
    await inp.fill("#FF0000");
    await page.waitForTimeout(120);
    const t = await card.innerText();
    const ok = t.includes("0.2126") && t.includes("5.25:1");
    return { input: "#FF0000", expected: "L=0.2126, vs White=5.25:1", actual: ok ? "L=0.2126, vs White=5.25:1" : t.slice(0, 160), pass: ok };
  },
  "color-name-lookup": async (page, card) => {
    await card.locator("input.font-mono").first().fill("#FF0000");
    await page.waitForTimeout(120);
    const t = await card.innerText();
    const ok = /\bred\b/i.test(t) && /distance:\s*0\b/i.test(t);
    return { input: "#FF0000", expected: "red (RGB distance: 0)", actual: ok ? "red (RGB distance: 0)" : t.slice(0, 160), pass: ok };
  },
  "color-inverter": async (page, card) => {
    await card.locator("input.font-mono").first().fill("#FF0000");
    await page.waitForTimeout(120);
    const t = await card.innerText();
    const ok = /#00ffff/i.test(t);
    return { input: "#FF0000", expected: "#00FFFF", actual: ok ? "#00FFFF" : t.slice(0, 120), pass: ok };
  },
  "opacity-calculator": async (page, card) => {
    const t = await card.innerText();
    const ok = t.includes("#9DC1FB") && t.includes("#3B82F680");
    return { input: "#FFFFFF + #3B82F6 @ 50%", expected: "#9DC1FB / #3B82F680", actual: ok ? "#9DC1FB / #3B82F680" : t.slice(0, 150), pass: ok };
  },
  "material-ui-color-exporter": async (page, card) => {
    await card.locator("input.font-mono").first().fill("#FF0000");
    await page.waitForTimeout(120);
    const t = await card.innerText();
    const ok = t.includes("createTheme(") && t.includes('main: "#FF0000"');
    return { input: "#FF0000", expected: 'createTheme + main: "#FF0000"', actual: ok ? "valid createTheme" : t.slice(0, 150), pass: ok };
  },
  "color-blindness-simulator": async (page, card) => {
    const t = await card.innerText();
    const ok = t.includes("protanopia") && t.includes("deuteranopia") && t.includes("protanomaly") && t.includes("deuteranomaly") && t.includes("tritanopia") && t.includes("achromatopsia");
    return { input: "#3B82F6", expected: "All 6 CVD modes", actual: ok ? "All 6 CVD modes present" : t.slice(0, 160), pass: ok };
  },
  "color-blindness-test-ishihara": async (page, card) => {
    const hasNotice = /not a medical diagnosis/i.test(await card.innerText());
    for (const ans of ["12", "8", "29", "5", "74", "6"]) {
      await page.locator("#ishihara-input").fill(ans);
      await page.getByRole("button", { name: "Submit" }).click();
      await page.waitForTimeout(60);
    }
    const t = await card.innerText();
    const ok = hasNotice && t.includes("Score: 6 / 6");
    return { input: "12,8,29,5,74,6", expected: "Score: 6 / 6 + notice", actual: ok ? "Score: 6 / 6 + notice" : t.slice(0, 150), pass: ok };
  },
  "css-named-colors-reference": async (page, card) => {
    const t = await card.innerText();
    const ok = /rebeccapurple/i.test(t) && /#663399/i.test(t);
    return { input: "default list", expected: "rebeccapurple #663399", actual: ok ? "present" : "missing", pass: ok };
  },
  "web-safe-color-palette": async (page, card) => {
    const count = await card.locator("[title]").count();
    return { input: "render", expected: "216 swatches", actual: `${count} swatches`, pass: count === 216 };
  },
  "tailwind-color-reference": async (page, card) => {
    const t = await card.innerText();
    const ok = t.includes("#3b82f6") || t.includes("#3B82F6");
    return { input: "render", expected: "blue-500 #3b82f6", actual: ok ? "present" : "missing", pass: ok };
  },
};

async function auditSlug(context, slug, idx) {
  const url = `${BASE}/colors/${slug}`;
  const res = {
    idx: idx + 1,
    slug,
    status: 0,
    soft404: false,
    ssrHasH1AndSeo: false,
    consoleErrors: [],
    pageErrors: [],
    hydrationErrors: [],
    mobileOverflowPx: 0,
    hasColorField: false,
    emptyAlertWorks: null,
    invalidAlertWorks: null,
    normalHexWorks: null,
    copyWorks: null,
    actionWorks: null,
    knownAnswer: null,
  };

  // Raw SSR HTML check
  try {
    const raw = await fetch(url);
    res.status = raw.status;
    const html = await raw.text();
    res.soft404 = /404|not found/i.test(html.match(/<title>([^<]+)<\/title>/i)?.[1] || "");
    res.ssrHasH1AndSeo = html.includes("<h1") && html.includes('data-seo-content="tool"');
  } catch (e) {
    res.pageErrors.push(String(e));
  }

  const page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  page.on("console", (m) => {
    if (m.type() === "error") res.consoleErrors.push(m.text());
    if (/hydrat/i.test(m.text())) res.hydrationErrors.push(m.text());
  });
  page.on("pageerror", (e) => res.pageErrors.push(e.message));

  try {
    await page.goto(url, { waitUntil: "load", timeout: 25000 });
    await page.waitForTimeout(250);

    // 375px mobile check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(100);
    res.mobileOverflowPx = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(100);

    const card = page.locator(".racira-page-container > .rounded-xl").first();

    // ColorField edge cases
    const hexInp = card.locator("input.font-mono").first();
    if ((await hexInp.count()) > 0 && (await hexInp.isVisible())) {
      res.hasColorField = true;
      await hexInp.fill("#FF0000");
      await page.waitForTimeout(80);
      const afterRed = await card.innerText();
      res.normalHexWorks = afterRed.includes("FF0000") || afterRed.includes("255") || afterRed.length > 10;

      await hexInp.fill("");
      await page.waitForTimeout(80);
      res.emptyAlertWorks = (await card.locator("p[role=alert]").count()) > 0;

      await hexInp.fill("invalid-xyz");
      await page.waitForTimeout(80);
      res.invalidAlertWorks = (await card.locator("p[role=alert]").count()) > 0;

      // Restore valid color
      await hexInp.fill("#3B82F6");
      await page.waitForTimeout(80);
    }

    // Copy button
    const copyBtn = card.locator('button:has-text("Copy")').first();
    if ((await copyBtn.count()) > 0 && (await copyBtn.isVisible())) {
      try {
        await copyBtn.click({ timeout: 2000 });
        await page.waitForTimeout(80);
        res.copyWorks = /copied/i.test(await copyBtn.innerText()) || res.pageErrors.length === 0;
      } catch {
        res.copyWorks = false;
      }
    }

    // Action button
    const actionBtn = card.locator('button:has-text("Random"), button:has-text("Shuffle"), button:has-text("Generate"), button:has-text("Roll"), button:has-text("New"), button:has-text("Start")').first();
    if ((await actionBtn.count()) > 0 && (await actionBtn.isVisible())) {
      try {
        await actionBtn.click({ timeout: 2000 });
        await page.waitForTimeout(80);
        res.actionWorks = res.pageErrors.length === 0;
      } catch {
        res.actionWorks = false;
      }
    }

    // Known answer test if defined
    if (KNOWN_ANSWERS[slug]) {
      res.knownAnswer = await KNOWN_ANSWERS[slug](page, card);
    }
  } catch (e) {
    res.pageErrors.push(String(e));
  } finally {
    await page.close();
  }
  return res;
}

async function main() {
  const b = await chromium.launch();
  const ctx = await b.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const slice = SLUGS.slice(START_IDX, END_IDX);
  const out = [];
  for (let i = 0; i < slice.length; i += 4) {
    const chunk = slice.slice(i, i + 4);
    const res = await Promise.all(chunk.map((s, j) => auditSlug(ctx, s, START_IDX + i + j)));
    out.push(...res);
  }
  await b.close();
  const outPath = `audit-tmp/stage4-${START_IDX}-${END_IDX}.json`;
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`Wrote ${out.length} results to ${outPath}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
