import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3099";

const REDIRECTS = {
  "wcag-21-aa-checker": "/colors/contrast-checker",
  "wcag-21-aaa-checker": "/colors/contrast-checker",
  "large-text-contrast-checker": "/colors/contrast-checker",
  "contrast-ratio-calculator": "/colors/contrast-checker",
  "deuteranopia-simulator": "/colors/color-blindness-simulator",
  "protanopia-simulator": "/colors/color-blindness-simulator",
  "tritanopia-simulator": "/colors/color-blindness-simulator",
  "achromatopsia-simulator": "/colors/color-blindness-simulator",
  "nearest-named-color-finder": "/colors/color-name-lookup",
};

async function main() {
  // 1. Check 9 redirects via fetch (manual redirect)
  const redirectResults = [];
  for (const [fromSlug, expectedLoc] of Object.entries(REDIRECTS)) {
    const res = await fetch(`${BASE}/colors/${fromSlug}`, { redirect: "manual" });
    redirectResults.push({
      from: `/colors/${fromSlug}`,
      status: res.status,
      location: res.headers.get("location"),
      ok: res.status === 307 && (res.headers.get("location") || "").endsWith(expectedLoc),
    });
  }

  // 2. Check demoted Coming Soon pages (deuteranomaly-simulator, color-picker-with-history)
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const soonResults = [];
  for (const slug of ["deuteranomaly-simulator", "protanomaly-simulator", "color-picker-with-history"]) {
    const resp = await page.goto(`${BASE}/colors/${slug}`, { waitUntil: "domcontentloaded" });
    const data = await page.evaluate(() => ({
      robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") || "",
      hasNoAds: Boolean(document.querySelector('[data-no-ads="true"]')),
      hasAdSenseScript: Boolean(document.querySelector('script[src*="adsbygoogle.js"], meta[name="google-adsense-account"]')),
      hasComingSoonBadge: (document.body.innerText || "").includes("Coming Soon"),
    }));
    soonResults.push({ slug, status: resp?.status(), ...data });
  }

  // 3. Check /colors landing page title & H1
  await page.goto(`${BASE}/colors`, { waitUntil: "domcontentloaded" });
  const landing = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector("h1")?.innerText?.trim() || "",
  }));
  await browser.close();

  // 4. Check colors sitemaps via /sitemap.xml
  const idxRes = await fetch(`${BASE}/sitemap.xml`);
  const idxXml = await idxRes.text();
  const colorSitemapLocs = [...idxXml.matchAll(/<loc>(https?:\/\/[^<]+sitemap-colors-[^<]+)<\/loc>/g)].map((m) => m[1]);
  const allColorUrls = new Set();
  for (const loc of colorSitemapLocs) {
    const pathPart = new URL(loc).pathname;
    const smRes = await fetch(`${BASE}${pathPart}`);
    const smXml = await smRes.text();
    for (const u of smXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      allColorUrls.add(u[1]);
    }
  }

  console.log(JSON.stringify({
    redirectResults,
    allRedirectsOk: redirectResults.every((r) => r.ok),
    soonResults,
    landing,
    colorSitemapCount: colorSitemapLocs.length,
    colorSitemapUrlTotal: allColorUrls.size,
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
