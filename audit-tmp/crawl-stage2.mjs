import fs from "fs";

const BASE = "http://127.0.0.1:3099";

// Load allowlist & registry from inventory.json
const inv = JSON.parse(fs.readFileSync("audit-tmp/inventory.json", "utf8"));
const allowlistSrc = fs.readFileSync("src/domains/colors/allowlist.ts", "utf8");
const allowedSlugs = new Set([...allowlistSrc.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]));
const allSlugs = inv.tools.map((t) => t.slug);
const hiddenSlugs = allSlugs.filter((s) => !allowedSlugs.has(s));

const REDIRECT_SLUGS = new Set([
  "wcag-21-aa-checker",
  "wcag-21-aaa-checker",
  "large-text-contrast-checker",
  "contrast-ratio-calculator",
  "deuteranopia-simulator",
  "protanopia-simulator",
  "tritanopia-simulator",
  "achromatopsia-simulator",
  "nearest-named-color-finder",
]);

const CATEGORY_SLUGS = [
  "color-pickers",
  "palette-tools",
  "color-accessibility",
  "color-analysis",
  "manipulation",
  "gradient-tools",
  "design-effects",
  "css-and-developer-output",
  "design-system-references",
  "color-data-and-export",
  "fun-and-creative",
  "color-theory",
];

async function main() {
  const hiddenSet = new Set(hiddenSlugs);
  const brokenLinks = [];

  // 1. Check /colors hub, 12 category pages, and all 120 live tool pages for links to hidden slugs
  const pagesToCrawl = [
    "/",
    "/colors",
    ...CATEGORY_SLUGS.map((c) => `/colors/${c}`),
    ...[...allowedSlugs].map((s) => `/colors/${s}`),
  ];

  for (const p of pagesToCrawl) {
    const res = await fetch(`${BASE}${p}`, { redirect: "manual" });
    if (res.status !== 200) {
      brokenLinks.push({ page: p, error: `Expected 200, got ${res.status}` });
      continue;
    }
    const html = await res.text();
    for (const m of html.matchAll(/href="\/colors\/([a-z0-9-]+)"/g)) {
      const target = m[1];
      if (hiddenSet.has(target)) {
        brokenLinks.push({ page: p, linksToHidden: target });
      }
    }
  }

  // 2. Check all 138 hidden slugs: 9 should 307, 129 should 404
  const hidden404Failures = [];
  const redirectFailures = [];
  for (const s of hiddenSlugs) {
    const res = await fetch(`${BASE}/colors/${s}`, { redirect: "manual" });
    if (REDIRECT_SLUGS.has(s)) {
      if (res.status !== 307) redirectFailures.push({ slug: s, status: res.status });
    } else {
      if (res.status !== 404) hidden404Failures.push({ slug: s, status: res.status });
    }
  }

  // 3. Check a non-existent category returns 404
  const fakeCatRes = await fetch(`${BASE}/colors/non-existent-category`, { redirect: "manual" });

  // 4. Check sitemap count
  const smIdx = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const smLocs = [...smIdx.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => u.includes("/sitemaps/colors/"));
  let smTotal = 0;
  for (const u of smLocs) {
    const sm = await (await fetch(`${BASE}${new URL(u).pathname}`)).text();
    smTotal += [...sm.matchAll(/<loc>/g)].length;
  }

  const report = {
    allowedCount: allowedSlugs.size,
    hiddenCount: hiddenSlugs.length,
    pagesCrawled: pagesToCrawl.length,
    brokenLinksToHidden: brokenLinks,
    hidden404Failures,
    redirectFailures,
    fakeCategoryStatus: fakeCatRes.status,
    colorsSitemapFiles: smLocs.length,
    colorsSitemapUrls: smTotal,
  };
  fs.writeFileSync("audit-tmp/stage2-crawl.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
