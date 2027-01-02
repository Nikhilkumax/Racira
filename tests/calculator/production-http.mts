import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
// @ts-expect-error This installed test dependency does not ship declarations.
import { JSDOM } from "jsdom";
import { CALCULATOR_ALLOWLIST } from "../../src/domains/calculator/allowlist";
import { calculatorRegistry } from "../../src/domains/calculator/registry";
import { getCalculatorGuide } from "../../src/domains/calculator/guides";
import manifest from "../../src/generated/live-manifest.json";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3182");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname), "Use a local HTTP server only");
const output = process.argv[3] ?? "audit-tmp/calculator-adsense/http-results.json";
const publicSlugs = new Set(CALCULATOR_ALLOWLIST);
const categories = manifest.calculator.categories;
const hidden = [...new Set(calculatorRegistry.map(tool => tool.slug).filter(slug =>
  slug && !publicSlugs.has(slug) && !categories.includes(slug),
))].sort();
const issues: string[] = [];
const outlines = new Map<string, Set<string>>();
const links = new Map<string, Set<string>>();

async function get(path: string) {
  const response = await fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(60_000) });
  return { status: response.status, text: await response.text() };
}

async function visit<T>(items: string[], fn: (item: string) => Promise<T>, concurrency = 6): Promise<T[]> {
  const results: T[] = [];
  for (let start = 0; start < items.length; start += concurrency) {
    results.push(...await Promise.all(items.slice(start, start + concurrency).map(fn)));
  }
  return results;
}

function locs(xml: string) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname);
}

function countWords(source: string) {
  return (source.match(/[\p{L}\p{N}]+(?:[’.'-][\p{L}\p{N}]+)*/gu) ?? []).length;
}

async function readPage(path: string) {
  const { status, text } = await get(path);
  if (status !== 200) issues.push(`${path} returned ${status}`);
  const dom = new JSDOM(text, { url: new URL(path, origin).href });
  const page: Document = dom.window.document;
  outlines.set(path, new Set([...page.querySelectorAll("[id]")].map(el => el.id)));
  links.set(path, new Set([...page.querySelectorAll<HTMLAnchorElement>("a[href]")].map(el => el.href)));
  return { status, dom, page };
}

const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const rows = await visit([...publicSlugs], async slug => {
  const path = `/calculator/${slug}`;
  const { status, dom, page } = await readPage(path);
  const verified = Boolean(getCalculatorGuide(slug));
  const title = page.title;
  const description = page.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
  const canonical = page.querySelector('link[rel="canonical"]')?.getAttribute("href");
  if (!title || titles.has(title)) issues.push(`${path} is missing a unique title (also ${titles.get(title) ?? "missing"})`);
  if (!description || descriptions.has(description)) issues.push(`${path} is missing a unique description (also ${descriptions.get(description) ?? "missing"})`);
  titles.set(title, path);
  descriptions.set(description, path);
  if (canonical !== `https://racira.com${path}`) issues.push(`${path} canonical: ${canonical}`);
  const headings = page.querySelectorAll("h1").length;
  if (verified && headings !== 1) issues.push(`${path} renders ${headings} H1s`);
  const guide = page.querySelector("[data-calculator-guide]");
  const words = countWords([...guide?.querySelectorAll("p") ?? []].map(p => p.textContent).join(" "));
  if (verified && words < 500) issues.push(`${path} has only ${words} guide words`);
  const slot = page.querySelector("ins[data-calculator-ad-slot]");
  if (!verified && slot) issues.push(`${path} loads an ad slot before its guide is audited`);
  if (slot && (!guide || !(guide.compareDocumentPosition(slot) & 4))) {
    issues.push(`${path} places advertising before the guide`);
  }
  dom.window.close();
  return { slug, status, words, headings, adSlot: Boolean(slot), guideReviewed: verified };
});

for (const path of ["/calculator", ...categories.map(category => `/calculator/${category}`),
  "/about", "/contact", "/privacy-policy", "/terms-of-service", "/disclaimer"]) {
  const { dom, page } = await readPage(path);
  if (page.querySelector("ins.adsbygoogle, [data-advertising-path]")) issues.push(`Unexpected ad placement at ${path}`);
  dom.window.close();
}

const hiddenStatuses = await visit(hidden, async slug => {
  const { status, text } = await get(`/calculator/${encodeURIComponent(slug)}`);
  if (status !== 404 || /data-advertising-path|adsbygoogle|Coming Soon/i.test(text)) {
    issues.push(`Hidden calculator ${slug} returned ${status} or leaked ad/placeholder HTML`);
  }
  return { slug, status };
}, 18);

for (const [page, hrefs] of links) {
  if (!page.startsWith("/calculator")) continue;
  for (const href of hrefs) {
    const url = new URL(href);
    if (url.origin !== origin.origin && !["racira.com", "www.racira.com"].includes(url.hostname)) continue;
    if (url.pathname !== "/calculator" && !url.pathname.startsWith("/calculator/")) continue;
    const ids = outlines.get(url.pathname);
    if (!ids || (url.hash && !ids.has(decodeURIComponent(url.hash.slice(1))))) {
      issues.push(`${page} links to an unavailable calculator or anchor: ${url.pathname}${url.hash}`);
    }
  }
}

const search = await get("/api/calculator-search");
const found = (JSON.parse(search.text) as { slug: string }[]).map(item => item.slug).sort();
if (search.status !== 200 || JSON.stringify(found) !== JSON.stringify([...publicSlugs].sort())) {
  issues.push("Search index differs from the Calculator allow-list");
}

const robots = await get("/robots.txt");
const ads = await get("/ads.txt");
if (robots.status !== 200 || !robots.text.includes("Sitemap: https://racira.com/sitemap.xml") ||
    !robots.text.includes("Mediapartners-Google")) issues.push("robots.txt is missing its crawler or sitemap entry");
if (ads.status !== 200 || !ads.text.includes("google.com, pub-2583149493013973, DIRECT, f08c47fec0942fa0")) {
  issues.push("ads.txt is missing the authorized Google publisher entry");
}

const sitemap = await get("/sitemap.xml");
const sitemapPaths = locs(sitemap.text).filter(path => path.includes("/calculators/"));
const sitemapTools = (await visit(sitemapPaths, async path => {
  const xml = await get(path);
  if (xml.status !== 200) issues.push(`${path} returned ${xml.status}`);
  const entries = locs(xml.text);
  if (!entries.length) issues.push(`Empty sitemap ${path}`);
  return entries;
})).flat().sort();
if (JSON.stringify(sitemapTools) !== JSON.stringify([...publicSlugs].map(slug => `/calculator/${slug}`).sort())) {
  issues.push("Tool entries in Calculator sitemaps differ from the allow-list");
}
const categoriesXml = await get("/sitemap-calculator-categories.xml");
assert.equal(categoriesXml.status, 200);
if (JSON.stringify(locs(categoriesXml.text).sort()) !== JSON.stringify(categories.map(slug => `/calculator/${slug}`).sort())) {
  issues.push("Calculator category sitemap differs from the populated route categories");
}
writeFileSync(output, JSON.stringify({ rows, hiddenStatuses, issues: [...new Set(issues)] }, null, 2) + "\n");
console.log(`HTTP audited ${rows.length} public tools, ${hiddenStatuses.length} hidden registry slugs, and ${sitemapTools.length} sitemap entries. Results in ${output}.`);
assert.deepEqual([...new Set(issues)], []);
