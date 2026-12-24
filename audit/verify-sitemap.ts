import * as fs from "fs";
import * as path from "path";
import * as cheerio from "cheerio";
import { calculatorRegistry } from "../src/domains/calculator/registry";
import { isAliasSlug } from "../src/domains/calculator/canonicalSlugs";
import { isTierHidden, isTierHeldBack } from "../src/lib/tools/guideTiers";
import { LIVE_CALCULATORS } from "../src/domains/calculator/scope";

const BASE = "http://localhost:3000";

async function fetchText(url: string): Promise<{ status: number; text: string; headers: Headers }> {
  const res = await fetch(url);
  const text = await res.text();
  return { status: res.status, text, headers: res.headers };
}

async function main() {
  const measured = JSON.parse(fs.readFileSync(path.join(__dirname, "calculator-metadata-measured.json"), "utf8")) as any[];
  const measuredSlugs = new Set(measured.map((m) => m.slug));
  const discTxt = fs.readFileSync(path.join(__dirname, "discoverable-slugs.txt"), "utf8")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const discTxtSet = new Set(discTxt);
  const liveCalcSlugs = new Set(LIVE_CALCULATORS.map((c) => c.slug));

  console.log(`measured.json count: ${measured.length} (unique: ${measuredSlugs.size})`);
  console.log(`discoverable-slugs.txt non-empty lines: ${discTxt.length} (unique: ${discTxtSet.size})`);
  console.log(`LIVE_CALCULATORS count: ${LIVE_CALCULATORS.length} (unique: ${liveCalcSlugs.size})`);
  console.log(`In discoverable-slugs.txt but not measured: ${[...discTxtSet].filter((s) => !measuredSlugs.has(s)).join(", ") || "none"}`);
  console.log(`In measured but not discoverable-slugs.txt: ${[...measuredSlugs].filter((s) => !discTxtSet.has(s)).join(", ") || "none"}`);

  // Fetch /sitemap.xml
  const rootRes = await fetchText(`${BASE}/sitemap.xml`);
  console.log(`\n/sitemap.xml status: ${rootRes.status}`);
  const $root = cheerio.load(rootRes.text, { xmlMode: true });
  const childSitemaps: string[] = [];
  $root("sitemap > loc").each((_, el) => {
    childSitemaps.push($root(el).text().trim());
  });
  console.log(`Total child sitemaps: ${childSitemaps.length}`);

  const calcSitemaps = childSitemaps.filter((u) => u.includes("/sitemaps/calculators/"));
  console.log(`Calculator child sitemaps: ${calcSitemaps.length}`);

  const sitemapCalcUrls: string[] = [];
  const sitemapCalcByChild: Record<string, number> = {};
  const otherCalcUrls: string[] = [];

  for (const smUrl of childSitemaps) {
    const localUrl = smUrl.replace("https://racira.com", BASE);
    const r = await fetchText(localUrl);
    if (r.status !== 200) {
      console.log(`ERROR fetching child sitemap ${localUrl}: status ${r.status}`);
      continue;
    }
    const $sm = cheerio.load(r.text, { xmlMode: true });
    const locs: string[] = [];
    $sm("url > loc").each((_, el) => {
      locs.push($sm(el).text().trim());
    });
    if (smUrl.includes("/sitemaps/calculators/")) {
      sitemapCalcByChild[smUrl.replace("https://racira.com", "")] = locs.length;
      sitemapCalcUrls.push(...locs);
    } else {
      for (const l of locs) {
        if (l.includes("/calculator/")) {
          otherCalcUrls.push(`${smUrl} -> ${l}`);
        }
      }
    }
  }

  console.log(`\nCalculator URLs in /sitemaps/calculators/*: ${sitemapCalcUrls.length}`);
  console.log(`Calculator URLs in other sitemaps: ${otherCalcUrls.length}`);
  for (const [k, v] of Object.entries(sitemapCalcByChild)) {
    console.log(`  ${k}: ${v}`);
  }

  const sitemapSlugs = new Set<string>();
  const duplicateSitemapSlugs: string[] = [];
  for (const u of sitemapCalcUrls) {
    const m = u.match(/\/calculator\/([^/?#]+)$/);
    const slug = m ? m[1] : u;
    if (sitemapSlugs.has(slug)) duplicateSitemapSlugs.push(slug);
    sitemapSlugs.add(slug);
  }
  console.log(`Unique calculator slugs in sitemap: ${sitemapSlugs.size} (duplicates: ${duplicateSitemapSlugs.length})`);

  const inBoth = [...measuredSlugs].filter((s) => sitemapSlugs.has(s));
  const discoverableMissingFromSitemap = [...measuredSlugs].filter((s) => !sitemapSlugs.has(s));
  const inSitemapNotDiscoverable = [...sitemapSlugs].filter((s) => !measuredSlugs.has(s));

  console.log(`\nComparison against 1,667 discoverable slugs:`);
  console.log(`  In both: ${inBoth.length}`);
  console.log(`  Discoverable (1,667) but MISSING from sitemap: ${discoverableMissingFromSitemap.length}`);
  console.log(`  In sitemap but NOT in 1,667 discoverable: ${inSitemapNotDiscoverable.length}`);

  // Check robots_raw / robots_index in measured.json for those in sitemap
  const robotsTaggedMeasured = measured.filter((m) => m.robots_raw && m.robots_raw.trim() !== "");
  const noindexMeasured = measured.filter((m) => m.robots_index === false || (m.robots_raw && m.robots_raw.toLowerCase().includes("noindex")));
  console.log(`\nIn measured.json:`);
  console.log(`  With non-empty robots_raw: ${robotsTaggedMeasured.length}`);
  console.log(`  With noindex: ${noindexMeasured.length}`);
  const noindexInSitemap = noindexMeasured.filter((m) => sitemapSlugs.has(m.slug));
  const robotsTaggedInSitemap = robotsTaggedMeasured.filter((m) => sitemapSlugs.has(m.slug));
  console.log(`  robots_raw non-empty AND in sitemap: ${robotsTaggedInSitemap.length}`);
  console.log(`  noindex AND in sitemap: ${noindexInSitemap.length}`);

  // Check the robots_raw values distribution
  const robotsDist: Record<string, number> = {};
  for (const m of robotsTaggedMeasured) {
    robotsDist[m.robots_raw] = (robotsDist[m.robots_raw] || 0) + 1;
  }
  console.log(`  robots_raw values in measured.json:`, robotsDist);

  // Inspect any inSitemapNotDiscoverable by fetching from localhost:3000 and checking registry
  const regMap = new Map(calculatorRegistry.map((c) => [c.slug, c]));
  const extraDetails: any[] = [];
  for (const slug of inSitemapNotDiscoverable) {
    const reg = regMap.get(slug);
    const res = await fetchText(`${BASE}/calculator/${slug}`);
    const $ = cheerio.load(res.text);
    const robotsMeta = $('meta[name="robots"]').attr("content") || "";
    const xRobots = res.headers.get("x-robots-tag") || "";
    extraDetails.push({
      slug,
      httpStatus: res.status,
      robotsMeta,
      xRobots,
      regStatus: reg?.status ?? "NOT_IN_REGISTRY",
      isAlias: isAliasSlug(slug),
      isHidden: isTierHidden("calculator", slug),
      isHoldback: isTierHeldBack("calculator", slug),
    });
  }

  // Also check if any of the 1,667 in sitemap return 404 or non-200 in measured.json
  const non200Measured = measured.filter((m) => m.status_code !== 200);
  console.log(`\nIn measured.json with status_code !== 200: ${non200Measured.length}`);

  // Save full report JSON for reference
  const out = {
    sitemapCalcUrlsCount: sitemapCalcUrls.length,
    uniqueSitemapSlugs: sitemapSlugs.size,
    duplicateSitemapSlugs,
    inBothCount: inBoth.length,
    discoverableMissingFromSitemap,
    inSitemapNotDiscoverable: extraDetails,
    robotsTaggedMeasured: robotsTaggedMeasured.map((m) => ({
      slug: m.slug,
      robots_raw: m.robots_raw,
      robots_index: m.robots_index,
      in_real_sitemap: sitemapSlugs.has(m.slug),
    })),
    noindexInSitemap: noindexInSitemap.map((m) => m.slug),
    non200Measured: non200Measured.map((m) => ({ slug: m.slug, status_code: m.status_code, in_real_sitemap: sitemapSlugs.has(m.slug) })),
  };
  fs.writeFileSync(path.join(__dirname, "sitemap-verification.json"), JSON.stringify(out, null, 2));
  console.log(`\nWrote audit/sitemap-verification.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
