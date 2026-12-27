import fs from "fs";

const BASE = "http://127.0.0.1:3099";
const inv = JSON.parse(fs.readFileSync("audit-tmp/inventory.json", "utf8"));
const allowlistSrc = fs.readFileSync("src/domains/colors/allowlist.ts", "utf8");
const allowedSlugs = new Set(
  [...allowlistSrc.matchAll(/"([a-z0-9-]+)"/g)]
    .map((m) => m[1])
    .filter((s) => !["production", "development", "true"].includes(s))
);
const hiddenSlugs = new Set(inv.tools.map((t) => t.slug).filter((s) => !allowedSlugs.has(s)));

async function fetchText(url) {
  const res = await fetch(url);
  return { status: res.status, text: await res.text() };
}

async function main() {
  const smIndex = await fetchText(`${BASE}/sitemap.xml`);
  const subSitemaps = [...smIndex.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const allUrls = [];
  for (const smUrl of subSitemaps) {
    const pathname = new URL(smUrl).pathname;
    const sm = await fetchText(`${BASE}${pathname}`);
    for (const m of sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      allUrls.push(m[1]);
    }
  }

  const uniqueUrls = [...new Set(allUrls)];
  console.log(`Sitemaps: ${subSitemaps.length}, Total unique URLs: ${uniqueUrls.length}`);

  const findings = [];
  const CONCURRENCY = 12;
  for (let i = 0; i < uniqueUrls.length; i += CONCURRENCY) {
    const batch = uniqueUrls.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (u) => {
        const pathname = new URL(u).pathname;
        try {
          const { status, text } = await fetchText(`${BASE}${pathname}`);
          if (status !== 200) {
            findings.push({ url: pathname, status, issue: "non-200" });
            return;
          }
          // Check any href="/colors/<slug>" or href="https://racira.com/colors/<slug>"
          for (const m of text.matchAll(/href="(?:https?:\/\/racira\.com)?\/colors\/([a-z0-9-]+)(?:[?#"][^"]*)?"/g)) {
            const slug = m[1];
            if (hiddenSlugs.has(slug)) {
              findings.push({ url: pathname, hiddenColorLink: slug });
            }
          }
        } catch (err) {
          findings.push({ url: pathname, error: String(err) });
        }
      })
    );
  }

  fs.writeFileSync("audit-tmp/all-sitemap-crawl.json", JSON.stringify({ totalUrls: uniqueUrls.length, findings }, null, 2));
  console.log(JSON.stringify({ totalUrls: uniqueUrls.length, findingsCount: findings.length, findings }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
