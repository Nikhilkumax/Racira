/**
 * Validates all sitemaps against the live manifest, alias maps, and public domain list.
 * Run after building: npx tsx scripts/check-sitemaps.ts
 * Finance is server-only/data-backed: inspect its built XML, not a mock of its
 * data layer. RACIRA_DIST_DIR selects the build; --finance-xml selects a fixture
 * or an explicit XML snapshot. Missing/empty Finance output fails closed.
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
import { RETIRED_CATEGORY_SLUGS } from "../src/lib/tools/retiredRoutes";

const HIDDEN_DOMAINS = new Set<string>(RETIRED_CATEGORY_SLUGS);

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

  // Finance has its own indexed, data-backed route rather than a tool registry.
  // Include its actual output in the SAME occurrence index as every other map.
  const financeIndexUrl = "https://racira.com/sitemap-finance.xml";
  if (!indexLocs.includes(financeIndexUrl)) {
    errors.push("Finance sitemap is missing from sitemap.xml");
  }
  const { default: nextConfig } = await import("../next.config.mjs");
  const financeFlag = process.argv.indexOf("--finance-xml");
  const financeFile = financeFlag >= 0
    ? process.argv[financeFlag + 1]
    : path.resolve(nextConfig.distDir, "server/app/sitemap-finance.xml.body");
  if (!financeFile || !fs.existsSync(financeFile)) {
    errors.push(`Finance sitemap XML not found: ${financeFile ?? "missing --finance-xml value"}. Build first or provide --finance-xml.`);
  } else {
    const financeXml = fs.readFileSync(financeFile, "utf8");
    const financeLocs = extractLocs(financeXml);
    sitemapCounts["sitemap-finance.xml"] = financeLocs.length;
    if (!/<urlset\b/.test(financeXml) || financeLocs.length === 0) {
      errors.push("Finance sitemap XML is empty or is not a URL set");
    }
    for (const loc of financeLocs) {
      recordLoc(loc, "sitemap-finance.xml");
      const url = new URL(loc);
      if (url.origin !== "https://racira.com" || !(url.pathname === "/finance" || url.pathname.startsWith("/finance/"))) {
        errors.push(`Non-Finance URL in Finance sitemap: ${loc}`);
      }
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
          const cd = getCrossDomainCanonical(slug);
          if (cd?.nonCanonicalDomains.includes(domain)) {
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
            && !(["writing", "developers"].includes(domain) && slug === categorySlug && domainManifest.categories.includes(slug))
          ) {
            errors.push(`Tool not in live manifest tools: ${entry.loc}`);
          }
        }
      }
    }
    sitemapCounts[`[TOTAL ${source.key}]`] = sourceUrlCount;
  }

  const financeHubSources = locOccurrences.get("https://racira.com/finance") ?? [];
  if (financeHubSources.length !== 1 || financeHubSources[0] !== "sitemap-pages.xml") {
    errors.push("Finance hub must appear exactly once, owned by sitemap-pages.xml");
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
