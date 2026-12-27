import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3099";

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  const card = p.locator(".racira-page-container > .rounded-xl").first();

  // 1. color-naming-challenge: click one of the 4 option buttons (skip Copy button)
  await p.goto(`${BASE}/colors/color-naming-challenge`, { waitUntil: "load" });
  await p.waitForTimeout(200);
  const optBtn = card.locator("button:not(:has-text('Copy')):not(:has-text('Skip'))").first();
  await optBtn.click();
  await p.waitForTimeout(150);
  const cncAfter = await card.innerText();

  // 2. color-memory-test: wait or click Skip
  await p.goto(`${BASE}/colors/color-memory-test`, { waitUntil: "load" });
  await p.waitForTimeout(200);
  await card.getByRole("button", { name: "Skip" }).click();
  await p.waitForTimeout(150);
  const cmtAfter = await card.innerText();

  // 3. color-matching-game: click first two color tiles (aria-label="Color tile 1", "Color tile 2")
  await p.goto(`${BASE}/colors/color-matching-game`, { waitUntil: "load" });
  await p.waitForTimeout(200);
  await card.locator('button[aria-label="Color tile 1"]').click();
  await card.locator('button[aria-label="Color tile 2"]').click();
  await p.waitForTimeout(150);
  const cmgAfter = await card.innerText();

  console.log(JSON.stringify({
    cncScoreUpdated: /Score\s+[01]\s*\/\s*1/.test(cncAfter),
    cmtScoreUpdated: /Score\s+0\s*\/\s*1/.test(cmtAfter),
    cmgFlips1: /Flips\s+1/.test(cmgAfter),
  }, null, 2));
  await b.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
