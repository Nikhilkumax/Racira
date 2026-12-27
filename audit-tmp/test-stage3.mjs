import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3098";

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on("console", (m) => {
    if (m.type() === "error" || /hydrat/i.test(m.text())) errs.push(m.text());
  });
  p.on("pageerror", (e) => errs.push(e.message));

  // 1. ColorConverter hydration + 8-digit HEX + ColorField alerts
  await p.goto(`${BASE}/colors/color-format-converter`, { waitUntil: "load" });
  await p.waitForTimeout(400);
  const inp = p.locator(".racira-page-container > .rounded-xl input.font-mono").first();
  await inp.fill("#FF000080");
  await p.waitForTimeout(150);
  const hex8Out = await p.locator(".racira-page-container > .rounded-xl").innerText();
  await inp.fill("");
  await p.waitForTimeout(100);
  const emptyAlert = await p.locator("p[role=alert]").innerText();
  await inp.fill("xyz");
  await p.waitForTimeout(100);
  const badAlert = await p.locator("p[role=alert]").innerText();

  // 2. ContrastChecker rejects 8-digit HEX with clear message
  await p.goto(`${BASE}/colors/contrast-checker`, { waitUntil: "load" });
  await p.waitForTimeout(200);
  await p.locator(".racira-page-container > .rounded-xl input.font-mono").first().fill("#FF000080");
  await p.waitForTimeout(100);
  const ccAlert = await p.locator("p[role=alert]").innerText();

  console.log(JSON.stringify({
    errs,
    hex8HasRgba: hex8Out.includes("rgba(255, 0, 0, 0.5)"),
    hex8HasOklchAlpha: hex8Out.includes("/ 0.502)"),
    emptyAlert,
    badAlert,
    ccAlert,
  }, null, 2));
  await b.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
