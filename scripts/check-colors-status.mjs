#!/usr/bin/env node
// Run from any directory: node scripts/check-colors-status.mjs https://racira.com
// Sitemap hosts are deliberately rebased to the supplied origin, including on
// localhost: this checker never follows canonical sitemap URLs to another site.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export function colorsInventory() {
  const read = name => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
  const live = [...read("src/domains/colors/allowlist.ts").split("];")[0].matchAll(/"([a-z0-9-]+)"/g)].map(m => m[1]);
  const all = [...read("src/domains/colors/registry.ts").matchAll(/slug: "([a-z0-9-]+)"/g)].map(m => m[1]);
  const hidden = all.filter(slug => !live.includes(slug));
  if (live.length !== 74 || hidden.length !== 184 || new Set(all).size !== 258 || live.some(slug => !all.includes(slug))) {
    throw new Error(`Inventory changed: expected 74 live and 184 hidden tools; got ${live.length} and ${hidden.length}. Review the checker before changing its contract.`);
  }
  return { live, hidden };
}

const locs = xml => [...xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*<\/loc>/gs)].map(m => m[1].trim().replace(/&amp;/g, "&"));

export async function checkColorsStatus(baseUrl, inventory = colorsInventory()) {
  const base = new URL(baseUrl);
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password || base.pathname !== "/" || base.search || base.hash) {
    throw new Error("Supply an HTTP(S) origin without credentials, a path, query or fragment.");
  }
  const errors = [], statuses = { live200: 0, hidden404: 0 };
  const fetchLocal = async pathname => {
    const target = new URL(base);
    target.pathname = pathname;
    const response = await fetch(target, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    const body = await response.text();
    return { status: response.status, body };
  };
  const jobs = [...inventory.live.map(slug => [slug, 200]), ...inventory.hidden.map(slug => [slug, 404])];
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < jobs.length) {
      const [slug, expected] = jobs[next++];
      try {
        const { status } = await fetchLocal(`/colors/${slug}`);
        if (status !== expected) errors.push(`/colors/${slug}: expected ${expected}, received ${status}`);
        else statuses[expected === 200 ? "live200" : "hidden404"]++;
      } catch (error) { errors.push(`/colors/${slug}: ${error.message}`); }
    }
  }));
  const queue = ["/sitemap.xml"], visited = new Set(), pages = new Map();
  while (queue.length) {
    const pathname = queue.shift();
    if (visited.has(pathname)) { errors.push(`Repeated sitemap: ${pathname}`); continue; }
    visited.add(pathname);
    if (visited.size > 1000) { errors.push("Sitemap traversal exceeded 1,000 files"); break; }
    try {
      const { status, body } = await fetchLocal(pathname);
      if (status !== 200) { errors.push(`${pathname}: sitemap returned ${status}`); continue; }
      const index = /<sitemapindex(?:\s|>)/.test(body);
      if (!index && !/<urlset(?:\s|>)/.test(body)) { errors.push(`${pathname}: not a sitemap XML document`); continue; }
      const entries = locs(body);
      if (!entries.length) { errors.push(`${pathname}: empty sitemap`); continue; }
      for (const loc of entries) {
        const url = new URL(loc, base);
        if (!["http:", "https:"].includes(url.protocol) || url.search || url.hash) { errors.push(`${pathname}: invalid loc ${loc}`); continue; }
        if (index) queue.push(url.pathname);
        else pages.set(url.pathname, (pages.get(url.pathname) || 0) + 1);
      }
    } catch (error) { errors.push(`${pathname}: ${error.message}`); }
  }
  // The repository sitemaps the Colors landing page and canonical tool pages;
  // category pages group the child sitemap files but are not themselves locs.
  const allowed = new Set(["/colors", ...inventory.live.map(slug => `/colors/${slug}`)]);
  for (const path of allowed) {
    if (pages.get(path) !== 1) errors.push(`${path}: expected once in sitemap, found ${pages.get(path) || 0}`);
  }
  for (const [path] of pages) {
    if ((path === "/colors" || path.startsWith("/colors/")) && !allowed.has(path)) errors.push(`Unexpected Colors sitemap entry: ${path}`);
  }
  return { baseUrl: base.origin, ...statuses, sitemapFiles: visited.size, liveSitemapTools: inventory.live.filter(slug => pages.get(`/colors/${slug}`) === 1).length, hiddenSitemapTools: inventory.hidden.filter(slug => pages.has(`/colors/${slug}`)).length, colorsSitemapUrls: [...pages.keys()].filter(path => allowed.has(path)).length, errors };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: node scripts/check-colors-status.mjs <base-url>");
    const result = await checkColorsStatus(process.argv[2]);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.errors.length ? 1 : 0;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
