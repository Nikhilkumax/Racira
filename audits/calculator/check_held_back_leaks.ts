import fs from "fs";
import path from "path";

const { nonReal } = JSON.parse(fs.readFileSync("audits/calculator/classification_summary.json", "utf8"));
const heldBackSlugs: string[] = nonReal
  .filter((x: any) => x.classification === "held-back")
  .map((x: any) => x.slug);
const heldBackSet = new Set(heldBackSlugs);

async function checkSitemaps() {
  const leaks: { sitemapUrl: string; slug: string }[] = [];
  const sitemapIndexResp = await fetch("http://localhost:3002/sitemap.xml");
  const indexXml = await sitemapIndexResp.text();

  // Extract child sitemap URLs
  const childUrls = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(/^https?:\/\/[^/]+/, "http://localhost:3002")
  );
  // Filter to calculator sitemaps
  const calcSitemaps = childUrls.filter((u) => u.includes("calculator"));

  for (const smUrl of calcSitemaps) {
    const resp = await fetch(smUrl);
    const xml = await resp.text();
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = m[1];
      const slug = loc.split("/").pop() || "";
      if (heldBackSet.has(slug)) {
        leaks.push({ sitemapUrl: smUrl, slug });
      }
    }
  }
  return { checkedSitemaps: calcSitemaps.length, sitemapLeaks: leaks };
}

function checkInternalLinks() {
  const leaks: { file: string; slug: string }[] = [];
  // Check generated live-manifest.json
  if (fs.existsSync("src/generated/live-manifest.json")) {
    const manifest = fs.readFileSync("src/generated/live-manifest.json", "utf8");
    for (const s of heldBackSlugs) {
      if (manifest.includes(`"${s}"`)) {
        leaks.push({ file: "src/generated/live-manifest.json", slug: s });
      }
    }
  }

  // Check PopularCalculators, SearchCalculators, and src/domains/calculator/components for hardcoded /calculator/<slug>
  const dirs = ["src/components", "src/domains/calculator/components", "src/app/calculator"];
  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(tsx?|json)$/.test(entry.name)) {
        const content = fs.readFileSync(full, "utf8");
        for (const m of content.matchAll(/\/calculator\/([a-z0-9-]+)/g)) {
          if (heldBackSet.has(m[1])) {
            leaks.push({ file: full.replace(/\\/g, "/"), slug: m[1] });
          }
        }
      }
    }
  }
  for (const d of dirs) walk(d);

  return leaks;
}

async function main() {
  const sm = await checkSitemaps();
  const internal = checkInternalLinks();
  const report = {
    heldBackCount: heldBackSlugs.length,
    ...sm,
    internalLinkLeaks: internal,
  };
  fs.writeFileSync("audits/calculator/held_back_leak_check.json", JSON.stringify(report, null, 2));
  console.log("Held-back leak check:", {
    heldBackCount: heldBackSlugs.length,
    checkedSitemaps: sm.checkedSitemaps,
    sitemapLeaks: sm.sitemapLeaks.length,
    internalLinkLeaks: internal.length,
  });
}

main();
