import fs from "node:fs";

const BASE = "http://localhost:3099";

const expected = [
  "source-map-decoder", "promise-visualizer", "cron-expression-builder",
  "js-object-to-json", "swagger-to-postman-collection", "query-string-parser",
  "utf-8-encoder-decoder", "svg-clip-path-generator", "prisma-schema-formatter",
  "backslash-escape", "quoted-printable-encoder", "json-escape-unescape",
  "yaml-validator", "diff-merge-tool", "jwt-generator", "css-grid-generator",
  "esm-commonjs-converter", "clamp-calculator", "jwt-decoder", "regex-tester",
  "json-formatter", "json-validator", "json-diff", "json-to-typescript", "json-to-yaml",
  "yaml-to-json", "json-to-csv", "csv-to-json", "json-path-finder", "xml-formatter",
  "base64-encoder-decoder", "url-encoder-decoder", "url-parser", "hex-encoder-decoder",
  "hash-generator", "hmac-generator", "uuid-generator", "random-password-generator",
  "bcrypt-generator", "pkce-generator", "unix-timestamp-converter",
  "timezone-converter", "subnet-calculator", "sql-formatter", "markdown-to-html",
  "markdown-previewer", "html-to-markdown", "markdown-table-formatter",
  "box-shadow-generator", "case-converter", "line-sorter", "duplicate-line-remover",
  "url-slug-generator", "env-to-json-converter", "meta-tag-generator"
];

function toSlug(text) {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const regSrc = fs.readFileSync("src/domains/developers/registry.ts", "utf8");
const allowSrc = fs.readFileSync("src/domains/developers/allowlist.ts", "utf8");
const holdbackJson = JSON.parse(fs.readFileSync("src/lib/tools/holdback.json", "utf8"));
const devHoldback = new Set(holdbackJson.developers || []);

const groupsMatch = regSrc.match(/const groups: Record<string, Entry\[\]> = (\{[\s\S]*?\n\});/);
const groups = new Function(`return ${groupsMatch[1]};`)();
const builtMatch = regSrc.match(/const built = new Set\((\[[\s\S]*?\])\);/);
const built = new Set(JSON.parse(builtMatch[1]));
const allowMatch = allowSrc.match(/DEVELOPER_ALLOWLIST[^=]*=\s*\[([\s\S]*?)\]/);
const allowed = [...allowMatch[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
const allowSet = new Set(allowed);
const expectedSet = new Set(expected);

const allTools = [];
for (const [category, items] of Object.entries(groups)) {
  for (const [name, description] of items) {
    const slug = toSlug(name);
    allTools.push({
      name,
      slug,
      description,
      category,
      catSlug: toSlug(category),
      builtStatus: built.has(slug) ? "live" : "soon",
      allowed: allowSet.has(slug),
      isLive: built.has(slug) && allowSet.has(slug),
      isHeldBack: devHoldback.has(slug),
    });
  }
}

const liveTools = allTools.filter(t => t.isLive);
const demotedTools = allTools.filter(t => !t.isLive);

console.log("=== REGISTRY SUMMARY ===");
console.log("Total tools in registry:", allTools.length);
console.log("Built (status=live in registry.ts):", allTools.filter(t => t.builtStatus === "live").length);
console.log("Allowlisted:", allowed.length);
console.log("Live (built && allowlisted):", liveTools.length);
console.log("Demoted (!live):", demotedTools.length);
console.log("Held back in holdback.json:", [...devHoldback]);
console.log("Missing from expected 55:", expected.filter(s => !liveTools.some(t => t.slug === s)));
console.log("Extra in live vs expected 55:", liveTools.filter(t => !expectedSet.has(t.slug)).map(t => t.slug));

// Categories
const categories = Object.keys(groups).map(c => ({
  name: c,
  slug: toSlug(c),
  totalCount: groups[c].length,
  liveCount: allTools.filter(t => t.category === c && t.isLive).length,
}));
console.log("\n=== CATEGORIES ===");
for (const c of categories) {
  console.log(`  ${c.name} (${c.slug}): ${c.liveCount} live / ${c.totalCount} total`);
}

// Check EVERY demoted URL in batches of 20
console.log("\n=== CHECKING ALL DEMOTED URLs ===");
const demotedResults = [];
for (let i = 0; i < demotedTools.length; i += 20) {
  const batch = demotedTools.slice(i, i + 20);
  const res = await Promise.all(batch.map(async (t) => {
    const r = await fetch(`${BASE}/developers/${t.slug}`, { redirect: "manual" });
    const html = await r.text();
    const xRobots = r.headers.get("x-robots-tag") || "";
    const hasNoindexMeta = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html) || /noindex/i.test(xRobots);
    const hasComingSoon = /coming soon|under development/i.test(html);
    const has404 = r.status === 404 || /404\s*-\s*Page Not Found/i.test(html);
    const hasNoAdsAttr = /data-no-ads=["']true["']/i.test(html);
    const hasAdScript = /adsbygoogle|pagead2\.googlesyndication|google-adsense-account|data-ad-slot|data-ad-client/i.test(html);
    return {
      slug: t.slug,
      builtStatus: t.builtStatus,
      status: r.status,
      hasNoindexMeta,
      hasComingSoon,
      has404,
      hasNoAdsAttr,
      hasAdScript,
    };
  }));
  demotedResults.push(...res);
}

const byStatus = {};
for (const r of demotedResults) {
  const key = `${r.status}|noindex=${r.hasNoindexMeta}|soon=${r.hasComingSoon}|404=${r.has404}|noAds=${r.hasNoAdsAttr}|adScript=${r.hasAdScript}`;
  byStatus[key] = (byStatus[key] || 0) + 1;
}
console.log("Demoted URL breakdown:", byStatus);
const anomalies = demotedResults.filter(r => r.hasAdScript || !r.hasNoindexMeta || (!r.hasComingSoon && !r.has404));
console.log("Demoted anomalies:", anomalies.length, anomalies.slice(0, 10));

// Check ALL category URLs
console.log("\n=== CHECKING ALL CATEGORY URLs ===");
for (const c of categories) {
  const r = await fetch(`${BASE}/developers/${c.slug}`, { redirect: "manual" });
  const html = await r.text();
  const links = [...html.matchAll(/href=["']\/developers\/([^"'?#]+)["']/g)].map(m => m[1]);
  const demotedLinks = links.filter(l => !expectedSet.has(l) && !categories.some(cat => cat.slug === l));
  console.log(`  /developers/${c.slug} -> HTTP ${r.status}, live=${c.liveCount}, links=${links.length}, demotedLinks=${demotedLinks.length}`);
}

// Check /developers hub
console.log("\n=== CHECKING /developers HUB ===");
const hubRes = await fetch(`${BASE}/developers`);
const hubHtml = await hubRes.text();
const hubLinks = [...hubHtml.matchAll(/href=["']\/developers\/([^"'?#]+)["']/g)].map(m => m[1]);
const hubUniqueLinks = [...new Set(hubLinks)];
const hubDemotedLinks = hubUniqueLinks.filter(l => !expectedSet.has(l));
console.log("Hub HTTP:", hubRes.status);
console.log("Hub unique /developers/ links:", hubUniqueLinks.length);
console.log("Hub links not in expected 55:", hubDemotedLinks);
console.log("Hub mentions '55':", hubHtml.includes("55"));
// Check if any demoted slug appears in hubHtml at all (e.g. in RSC payload / SEARCH_REGISTRY)
const leakedInHub = demotedTools.filter(t => hubHtml.includes(`"slug":"${t.slug}"`) || hubHtml.includes(`/developers/${t.slug}`));
console.log("Demoted slugs leaked in hub HTML/RSC:", leakedInHub.map(t => t.slug));

// Check Sitemaps
console.log("\n=== CHECKING SITEMAPS ===");
const smIndexRes = await fetch(`${BASE}/sitemap.xml`);
const smIndexXml = await smIndexRes.text();
const devSitemaps = [...smIndexXml.matchAll(/<loc>([^<]*developers[^<]*)<\/loc>/g)].map(m => m[1]);
console.log("Developer sitemaps in sitemap.xml:", devSitemaps.length);
const sitemapUrls = [];
for (const smUrl of devSitemaps) {
  const path = smUrl.replace("https://racira.com", "");
  const r = await fetch(`${BASE}${path}`);
  const xml = await r.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  sitemapUrls.push(...locs);
}
const smSlugs = sitemapUrls.map(u => u.replace("https://racira.com/developers/", ""));
console.log("Total URLs in developer sitemaps:", smSlugs.length);
console.log("Demoted URLs in sitemaps:", smSlugs.filter(s => !expectedSet.has(s)));
console.log("Live URLs missing from sitemaps:", expected.filter(s => !smSlugs.includes(s)));

// Check Part 4: robots.txt, ads.txt, legal pages
console.log("\n=== PART 4: SITE CHECKS ===");
for (const p of ["/robots.txt", "/ads.txt", "/privacy-policy", "/terms-of-service", "/about", "/contact"]) {
  const r = await fetch(`${BASE}${p}`, { redirect: "manual" });
  const text = await r.text();
  const hasNoAds = /data-no-ads=["']true["']/i.test(text);
  const hasAdScript = /adsbygoogle|pagead2\.googlesyndication|google-adsense-account/i.test(text);
  console.log(`  ${p} -> HTTP ${r.status}, len=${text.length}, data-no-ads=${hasNoAds}, adScript=${hasAdScript}`);
}

// Save raw data for report
fs.writeFileSync("audit/developers-final/part1-part4-check.json", JSON.stringify({
  registry: {
    total: allTools.length,
    built: allTools.filter(t => t.builtStatus === "live").length,
    allowed: allowed.length,
    live: liveTools.length,
    demoted: demotedTools.length,
    heldBack: [...devHoldback],
  },
  categories,
  demotedBreakdown: byStatus,
  demotedAnomalies: anomalies,
  hubUniqueLinksCount: hubUniqueLinks.length,
  hubDemotedLinks,
  leakedInHub: leakedInHub.map(t => t.slug),
  sitemapCount: devSitemaps.length,
  sitemapUrlCount: smSlugs.length,
  demotedInSitemaps: smSlugs.filter(s => !expectedSet.has(s)),
  missingFromSitemaps: expected.filter(s => !smSlugs.includes(s)),
}, null, 2));
