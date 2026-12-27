import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();

  // 1. Game scoring logic checks
  const games = {};
  for (const slug of ["color-naming-challenge", "color-memory-test", "color-memory-game", "color-matching-game"]) {
    await p.goto(`${BASE}/colors/${slug}`, { waitUntil: "load" });
    await p.waitForTimeout(200);
    const card = p.locator(".racira-page-container > .rounded-xl").first();
    const initial = await card.innerText();
    // Click first enabled button inside card
    const btns = card.locator("button:not([disabled])");
    const btnCount = await btns.count();
    if (btnCount > 0) {
      await btns.first().click();
      await pageWait(p, 150);
    }
    const afterClick = await card.innerText();
    games[slug] = {
      btnCount,
      hasScoreLabel: /score|streak|round|memorize/i.test(initial),
      changedOnClick: initial !== afterClick,
      sample: initial.replace(/\s+/g, " ").slice(0, 180),
    };
  }

  // 2. Reference values check (Tailwind, Material, Bootstrap)
  const refs = {};
  for (const slug of ["tailwind-color-reference", "material-design-color-reference", "bootstrap-color-reference"]) {
    await p.goto(`${BASE}/colors/${slug}`, { waitUntil: "load" });
    await p.waitForTimeout(150);
    const txt = await p.locator(".racira-page-container > .rounded-xl").innerText();
    refs[slug] = { sample: txt.replace(/\s+/g, " ").slice(0, 220) };
  }

  // 3. Stage 6 AdSense script check (raw HTML vs client DOM + client-side navigation)
  const rawKeepHtml = await (await fetch(`${BASE}/colors/color-picker`)).text();
  const rawPrivacyHtml = await (await fetch(`${BASE}/privacy-policy`)).text();
  const raw404Html = await (await fetch(`${BASE}/colors/non-existent-hidden-tool-xyz`)).text();

  // Client DOM check on KEEP page
  await p.goto(`${BASE}/colors/color-picker`, { waitUntil: "load" });
  await p.waitForTimeout(300);
  const clientKeepHasScript = await p.evaluate(() => Boolean(document.querySelector('script[src*="adsbygoogle.js"]')));

  // Client-side navigation from KEEP page to /privacy-policy
  await p.locator('footer a[href="/privacy-policy"]').click();
  await p.waitForURL("**/privacy-policy");
  await p.waitForTimeout(300);
  const clientNavPrivacyHasScript = await p.evaluate(() => Boolean(document.querySelector('script[src*="adsbygoogle.js"]')));

  await b.close();

  const out = {
    games,
    refs,
    adsense: {
      rawKeepHtmlHasScript: rawKeepHtml.includes("adsbygoogle.js"),
      rawPrivacyHtmlHasScript: rawPrivacyHtml.includes("adsbygoogle.js"),
      raw404HtmlHasScript: raw404Html.includes("adsbygoogle.js"),
      clientKeepHasScript,
      clientNavPrivacyHasScript,
    },
  };
  fs.writeFileSync("audit-tmp/stage4-6-extra.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

async function pageWait(p, ms) {
  await p.waitForTimeout(ms);
}

main().catch((e) => { console.error(e); process.exit(1); });
