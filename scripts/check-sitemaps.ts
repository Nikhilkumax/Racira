/**
 * Validates all sitemaps against the live manifest, alias maps, and public domain list.
 * Run with: npx tsx scripts/check-sitemaps.ts
 */
import fs from "fs";
import path from "path";
import { sitemapSources, paginate } from "../src/lib/sitemap/sitemapSources";
import { PUBLIC_CATEGORY_SLUGS } from "../src/lib/tools/publicCategories";
import { isHeldBack, getCrossDomainCanonical } from "../src/lib/tools/indexability";
import { isTierHidden } from "../src/lib/tools/guideTiers";
import { GET as getPagesSitemap } from "../src/app/sitemap-pages.xml/route";
import { GET as getCalcCategoriesSitemap } from "../src/app/sitemap-calculator-categories.xml/route";
import { GET as getCalcSubcategoriesSitemap } from "../src/app/sitemap-calculator-subcategories.xml/route";
import { GET as getSitemapIndex } from "../src/app/sitemap.xml/route";

const HIDDEN_DOMAINS = new Set([
  "3d",
  "animator",
  "design",
  "image",
  "photo",
  "seo",
  "video",
  "productivity",
  "games",
]);

function extractLocs(xml: string): string[] {
  const matches = xml.matchAll(/<loc>(.*?)<\/loc>/g);
  return Array.from(matches, m => m[1]);
}

async function run() {
  console.log("Checking all sitemaps...\n");

  const manifestPath = path.resolve(__dirname, "../src/generated/live-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.error("ERROR: live-manifest.json not found! Run manifest generator first.");
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

  const aliasesPath = path.resolve(__dirname, "../src/lib/tools/aliases.json");
  const aliases: Record<string, Record<string, string>> = fs.existsSync(aliasesPath)
    ? JSON.parse(fs.readFileSync(aliasesPath, "utf-8"))
    : {};

  const crossDomainPath = path.resolve(__dirname, "../src/lib/tools/crossDomainCanonical.json");
  const crossDomain: Record<string, { canonicalDomain: string; nonCanonicalDomains: string[] }> = fs.existsSync(crossDomainPath)
    ? JSON.parse(fs.readFileSync(crossDomainPath, "utf-8"))
    : {};

  const errors: string[] = [];
  const sitemapCounts: Record<string, number> = {};
  const allUrls = new Set<string>();
  const locOccurrences = new Map<string, string[]>();
  let totalRawLocs = 0;

  function recordLoc(loc: string, sourceName: string) {
    totalRawLocs++;
    allUrls.add(loc);
    if (!locOccurrences.has(loc)) {
      locOccurrences.set(loc, []);
    }
    locOccurrences.get(loc)!.push(sourceName);
  }

  // 1. Check sitemap index
  const indexRes = await getSitemapIndex();
  const indexXml = await indexRes.text();
  const indexLocs = extractLocs(indexXml);
  sitemapCounts["sitemap.xml (index)"] = indexLocs.length;

  for (const loc of indexLocs) {
    // Check if any child sitemap belongs to a hidden domain
    for (const hidden of HIDDEN_DOMAINS) {
      if (loc.includes(`/sitemaps/${hidden}/`)) {
        errors.push(`Sitemap index includes hidden domain source: ${loc}`);
      }
    }
  }

  // 2. Check sitemap-pages.xml
  const pagesRes = await getPagesSitemap();
  const pagesXml = await pagesRes.text();
  const pagesLocs = extractLocs(pagesXml);
  sitemapCounts["sitemap-pages.xml"] = pagesLocs.length;
  pagesLocs.forEach(u => recordLoc(u, "sitemap-pages.xml"));

  for (const loc of pagesLocs) {
    const url = new URL(loc);
    const seg = url.pathname.replace(/^\//, "").split("/")[0];
    if (HIDDEN_DOMAINS.has(seg)) {
      errors.push(`sitemap-pages.xml contains hidden domain URL: ${loc}`);
    }
    const slugSeg = url.pathname.replace(/^\//, "").split("/")[1];
    if (slugSeg && isHeldBack(seg, slugSeg)) {
      errors.push(`sitemap-pages.xml contains held-back URL: ${loc}`);
    }
    if (slugSeg && isTierHidden(seg, slugSeg)) {
      errors.push(`sitemap-pages.xml contains hidden-tier URL: ${loc}`);
    }
  }

  // 3. Check sitemap-calculator-categories.xml
  const calcCatRes = await getCalcCategoriesSitemap();
  const calcCatXml = await calcCatRes.text();
  const calcCatLocs = extractLocs(calcCatXml);
  sitemapCounts["sitemap-calculator-categories.xml"] = calcCatLocs.length;
  calcCatLocs.forEach(u => recordLoc(u, "sitemap-calculator-categories.xml"));

  for (const loc of calcCatLocs) {
    const url = new URL(loc);
    const slug = url.pathname.replace("/calculator/", "");
    if (!manifest.calculator?.categories.includes(slug)) {
      errors.push(`sitemap-calculator-categories.xml contains category without live tools: ${loc}`);
    }
  }

  // 4. Check sitemap-calculator-subcategories.xml
  const calcSubRes = await getCalcSubcategoriesSitemap();
  const calcSubXml = await calcSubRes.text();
  const calcSubLocs = extractLocs(calcSubXml);
  sitemapCounts["sitemap-calculator-subcategories.xml"] = calcSubLocs.length;
  calcSubLocs.forEach(u => recordLoc(u, "sitemap-calculator-subcategories.xml"));

  for (const loc of calcSubLocs) {
    const url = new URL(loc);
    const slug = url.pathname.replace("/calculator/", "");
    if (!manifest.calculator?.categories.includes(slug)) {
      errors.push(`sitemap-calculator-subcategories.xml contains subcategory without live tools: ${loc}`);
    }
  }

  // 5. Check all dynamic category sitemaps
  for (const source of sitemapSources) {
    if (HIDDEN_DOMAINS.has(source.key)) {
      errors.push(`sitemapSources contains hidden domain key: ${source.key}`);
    }

    const domainKey = source.key === "calculators" ? "calculator" : source.key;
    let sourceUrlCount = 0;

    for (const categorySlug of source.getCategorySlugs()) {
      const entries = source.getEntriesForCategory(categorySlug);
      const pages = paginate(entries);

      for (let p = 0; p < pages.length; p++) {
        const pageEntries = pages[p];
        const smKey = `sitemaps/${source.key}/${categorySlug}/${p + 1}`;
        sitemapCounts[smKey] = pageEntries.length;
        sourceUrlCount += pageEntries.length;

        for (const entry of pageEntries) {
          recordLoc(entry.loc, smKey);
          const url = new URL(entry.loc);
          const parts = url.pathname.replace(/^\//, "").split("/");
          const domain = parts[0];
          const slug = parts[1];

          // Hidden domain check
          if (HIDDEN_DOMAINS.has(domain)) {
            errors.push(`Hidden domain URL in sitemap: ${entry.loc}`);
          }

          // Alias check
          if (aliases[domain]?.[slug]) {
            errors.push(`Alias URL in sitemap: ${entry.loc} (canonical is ${aliases[domain][slug]})`);
          }

          // Cross-domain canonical check
          const cd = getCrossDomainCanonical(domain, slug);
          if (cd.isNonCanonical) {
            errors.push(
              `Non-canonical cross-domain URL in sitemap: ${entry.loc} (canonical is in ${cd.canonicalDomain})`
            );
          }

          // Holdback & hidden-tier checks
          if (isHeldBack(domain, slug)) {
            errors.push(`Held-back slug found in sitemap: ${entry.loc}`);
          }
          if (isTierHidden(domain, slug)) {
            errors.push(`Hidden-tier slug found in sitemap: ${entry.loc}`);
          }

          // Manifest check (skip special non-tool reference pages like /cad/gdt/*)
          if (url.pathname.startsWith("/cad/gdt/")) {
            continue;
          }

          const domainManifest = manifest[domain];
          if (!domainManifest) {
            errors.push(`Domain not in manifest: ${domain} (${entry.loc})`);
          } else if (
            !domainManifest.tools.includes(slug)
            && !(domain === "writing" && slug === categorySlug && domainManifest.categories.includes(slug))
          ) {
            errors.push(`Tool not in live manifest tools: ${entry.loc}`);
          }
        }
      }
    }
    sitemapCounts[`[TOTAL ${source.key}]`] = sourceUrlCount;
  }

  // Check for duplicate <loc> entries
  for (const [loc, sources] of locOccurrences.entries()) {
    if (sources.length > 1) {
      errors.push(`Duplicate <loc> found (${sources.length}x): ${loc} in [${sources.join(", ")}]`);
    }
  }

  // Print results
  console.log("=== SITEMAP URL COUNTS ===");
  for (const [name, count] of Object.entries(sitemapCounts)) {
    if (name.startsWith("[TOTAL")) {
      console.log(`  -> ${name}: ${count}`);
    } else {
      console.log(`  ${name}: ${count}`);
    }
  }

  console.log("\n=== SITEMAP URL RECONCILIATION ===");
  console.log(`Total raw <loc> entries: ${totalRawLocs}`);
  console.log(`Total unique URLs: ${allUrls.size}`);
  console.log(`Raw vs Unique: ${totalRawLocs === allUrls.size ? "MATCH (0 duplicates)" : "MISMATCH"}`);
  if (totalRawLocs !== allUrls.size) {
    errors.push(`Total raw <loc> count (${totalRawLocs}) does not equal unique URL count (${allUrls.size})!`);
  }

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    errors.forEach(e => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log("\nALL SITEMAP CHECKS PASSED!");
}

run().catch(err => {
  console.error("Unexpected error in check-sitemaps:", err);
  process.exit(1);
});
