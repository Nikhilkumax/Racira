import fs from "node:fs";
import path from "node:path";

const r = await fetch("http://localhost:3099/developers/json-minifier");
const h = await r.text();
console.log("Demoted /developers/json-minifier:");
console.log("  Status:", r.status);
console.log("  Has data-no-ads:", h.includes("data-no-ads"));
console.log("  Title:", h.match(/<title>([^<]*)<\/title>/)?.[1]);
console.log("  Robots:", h.match(/<meta[^>]*name="robots"[^>]*>/i)?.[0]);
console.log("  Has 404:", h.includes("404"));

const r2 = await fetch("http://localhost:3099/robots.txt");
console.log("\n/robots.txt:\n" + await r2.text());

const r3 = await fetch("http://localhost:3099/ads.txt");
console.log("\n/ads.txt:\n" + await r3.text());

// Recursively scan src/ for /developers/ links
const allowSrc = fs.readFileSync("src/domains/developers/allowlist.ts", "utf8");
const allowMatch = allowSrc.match(/DEVELOPER_ALLOWLIST[^=]*=\s*\[([\s\S]*?)\]/);
const allowed = new Set([...allowMatch[1].matchAll(/"([^"]+)"/g)].map(x => x[1]));

const regSrc = fs.readFileSync("src/domains/developers/registry.ts", "utf8");
const groupsMatch = regSrc.match(/const groups: Record<string, Entry\[\]> = (\{[\s\S]*?\n\});/);
const groups = new Function(`return ${groupsMatch[1]};`)();
const catSlugs = new Set(Object.keys(groups).map(c => c.toLowerCase().replace(/&/g, "and").replace(/\//g, "-").replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "")));

const hits = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "generated" || entry.name === "__tests__") continue;
      walk(full);
    } else if (/\.(ts|tsx|json|md)$/.test(entry.name)) {
      const txt = fs.readFileSync(full, "utf8");
      for (const m of txt.matchAll(/\/developers\/([a-z0-9-]+)/g)) {
        const slug = m[1];
        if (!allowed.has(slug) && !catSlugs.has(slug)) {
          hits.push({ file: full, slug });
        }
      }
    }
  }
}
walk("src");
console.log("\nReferences to demoted /developers/<slug> in src/ (excluding generated & tests):", hits.length);
const byFile = {};
for (const hit of hits) {
  byFile[hit.file] = (byFile[hit.file] || 0) + 1;
}
console.log(byFile);
