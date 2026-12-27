import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();

  // 1. Raw HTML checks
  const rawKeep = await (await fetch(`${BASE}/colors/color-picker`)).text();
  const rawHold = await (await fetch(`${BASE}/colors/tailwind-color-reference`)).text();
  const rawPrivacy = await (await fetch(`${BASE}/privacy-policy`)).text();
  const raw404 = await (await fetch(`${BASE}/colors/non-existent-hidden-tool-xyz`)).text();

  // 2. Client DOM checks
  await p.goto(`${BASE}/colors/color-picker`, { waitUntil: "load" });
  await p.waitForTimeout(250);
  const clientKeepHasScript = await p.evaluate(() => Boolean(document.querySelector('script[src*="adsbygoogle.js"]')));

  // Client-side nav from KEEP -> /privacy-policy
  await p.locator('footer a[href="/privacy-policy"]').click();
  await p.waitForURL("**/privacy-policy");
  await p.waitForTimeout(250);
  const clientNavPrivacyHasScript = await p.evaluate(() => Boolean(document.querySelector('script[src*="adsbygoogle.js"]')));

  // Direct load of HOLD page
  await p.goto(`${BASE}/colors/tailwind-color-reference`, { waitUntil: "load" });
  await p.waitForTimeout(250);
  const clientHoldHasScript = await p.evaluate(() => Boolean(document.querySelector('script[src*="adsbygoogle.js"]')));
  const clientHoldNoAdsAttr = await p.evaluate(() => Boolean(document.querySelector('[data-no-ads="true"]')));

  // Direct load of 404 page
  await p.goto(`${BASE}/colors/non-existent-hidden-tool-xyz`, { waitUntil: "load" });
  await p.waitForTimeout(250);
  const client404HasScript = await p.evaluate(() => Boolean(document.querySelector('script[src*="adsbygoogle.js"]')));

  await b.close();

  // 3. Trust pages, robots.txt, ads.txt
  const adsTxt = await (await fetch(`${BASE}/ads.txt`)).text();
  const robotsTxt = await (await fetch(`${BASE}/robots.txt`)).text();
  const trustStatuses = {};
  for (const tp of ["/privacy-policy", "/terms-of-service", "/about", "/contact", "/ads.txt", "/robots.txt"]) {
    const r = await fetch(`${BASE}${tp}`);
    trustStatuses[tp] = r.status;
  }

  // 4. Colors sitemap count
  const smIdx = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const colorSmLocs = [...smIdx.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => u.includes("/sitemaps/colors/"));
  let colorSitemapUrls = 0;
  for (const u of colorSmLocs) {
    const sm = await (await fetch(`${BASE}${new URL(u).pathname}`)).text();
    colorSitemapUrls += [...sm.matchAll(/<loc>/g)].length;
  }

  const out = {
    adsenseChecks: {
      rawKeepHasScript: rawKeep.includes("adsbygoogle.js"),
      rawHoldHasScript: rawHold.includes("adsbygoogle.js"),
      rawPrivacyHasScript: rawPrivacy.includes("adsbygoogle.js"),
      raw404HasScript: raw404.includes("adsbygoogle.js"),
      clientKeepHasScript,
      clientNavPrivacyHasScript,
      clientHoldHasScript,
      clientHoldNoAdsAttr,
      client404HasScript,
    },
    trustStatuses,
    adsTxt: adsTxt.trim(),
    robotsAllowsAdsTxt: !/Disallow:\s*\/ads\.txt/i.test(robotsTxt),
    colorSitemapFiles: colorSmLocs.length,
    colorSitemapUrls,
  };
  fs.writeFileSync("audit-tmp/stage6-verify.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
