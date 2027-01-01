import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { TYPOGRAPHY_ALLOWLIST } from "../../src/domains/typography/allowlist.ts";
import { allTools, categories, SEARCH_REGISTRY } from "../../src/domains/typography/registry.ts";
import { usesPreviewFonts } from "../../src/domains/typography/components/tools/fonts.ts";
import { toSlug } from "../../src/lib/utils/slug.ts";

// Run with node --import tsx against a loopback next start server.
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3383");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname), "Run only against a local production server.");

const published = new Set(TYPOGRAPHY_ALLOWLIST);
const canonicalHost = "https://racira.com";
const categoryTools = new Map(categories.map((category) => [
  toSlug(category.name), category.tools.filter(({ slug }) => published.has(slug)).map(({ slug }) => slug),
]).filter(([, tools]) => tools.length));
const hidden = allTools.filter(({ slug }) => !published.has(slug));
const menus = new Set();
const targets = new Map();
const cache = new Map();
const noAds = /<script[^>]+(?:googlesyndication|googlefc|doubleclick)|<ins[^>]+adsbygoogle|data-advertising-path|google-adsense-account/i;
const compact = (text) => text.replace(/\s+/g, " ").trim();
const sorted = (values) => [...values].sort();
const route = (slug) => "/typography/" + slug;

function read(pathname) {
  if (!cache.has(pathname)) cache.set(pathname, (async () => {
    const response = await fetch(new URL(pathname, base), { redirect: "manual" });
    return { status: response.status, headers: response.headers, body: await response.text() };
  })());
  return cache.get(pathname);
}
async function forEachBatch(items, action) {
  for (let index = 0; index < items.length; index += 8) {
    await Promise.all(items.slice(index, index + 8).map(action));
  }
}
function documentFor(body, pathname) {
  return new JSDOM(body, { url: canonicalHost + pathname });
}
function readAnchors(document, pathname) {
  for (const link of document.querySelectorAll("a[href]")) {
    const raw = link.getAttribute("href");
    if (raw === "#") assert.fail("Empty fragment in " + pathname);
    const destination = new URL(raw, canonicalHost + pathname);
    if (destination.origin !== canonicalHost) continue;
    const url = destination.pathname + destination.search;
    if (!targets.has(url)) targets.set(url, new Set());
    if (destination.hash) targets.get(url).add(decodeURIComponent(destination.hash.slice(1)));
    if (link.closest("header, nav, footer") && url.startsWith("/typography/")) menus.add(url);
  }
}
async function page(pathname, check) {
  const response = await read(pathname);
  assert.equal(response.status, 200, pathname);
  const dom = documentFor(response.body, pathname);
  try {
    const { document } = dom.window;
    assert.equal(document.querySelector('link[rel="canonical"]')?.href, canonicalHost + pathname);
    assert.equal(document.querySelector("[data-advertising-path]")?.getAttribute("data-advertising-path"), pathname);
    readAnchors(document, pathname);
    check(document, response.body);
  } finally {
    dom.window.close();
  }
}
const fontCounts = [];
await forEachBatch([...published], async (slug) => {
  await page(route(slug), (document) => {
    assert.ok(document.querySelector('[data-seo-content="tool"]'), slug);
    const styles = [...document.querySelectorAll('link[href*="fonts.googleapis.com"]')];
    assert.equal(styles.length, Number(usesPreviewFonts(slug)), slug + " font requests");
    if (styles.length) {
      assert.equal(styles[0].referrerPolicy ?? styles[0].getAttribute("referrerpolicy"), "no-referrer");
      assert.equal(new URL(styles[0].href).searchParams.has("text"), false);
      assert.match(document.querySelector('[data-seo-content="tool"]').textContent, /Google Fonts/);
      fontCounts.push(slug);
    }
  });
});
const home = "/typography";
function toolLinks(node) {
  return [...new Set([...node.querySelectorAll('a[href^="/typography/"]')].map((link) => link.pathname.split("/").at(-1)))];
}
await page(home, (document) => {
  assert.match(compact(document.querySelector("h1").parentElement.textContent), /25 free typography tools/);
  assert.deepEqual(sorted(toolLinks(document.querySelector("#tools"))), sorted(published));
  assert.equal(document.querySelector('input[placeholder*="Search 25"]')?.placeholder, "Search 25 font tools...");
  const observedCounts = [...document.querySelector("#tools").children].map((section) => {
    const title = compact(section.querySelector("h2").textContent);
    const count = toolLinks(section).length;
    assert.match(compact(section.querySelector("h2").parentElement.textContent), new RegExp(count + " tools?$"));
    return [toSlug(title), count];
  });
  assert.deepEqual(new Map(observedCounts), new Map([...categoryTools].map(([slug, tools]) => [slug, tools.length])));
});
await forEachBatch([...categoryTools], ([category, tools]) =>
  page(route(category), (document) => assert.deepEqual(sorted(toolLinks(document.querySelector("main .grid"))), sorted(tools))));
assert.deepEqual(sorted(SEARCH_REGISTRY.map(({ slug }) => slug)), sorted(published));
assert.ok([...menus].every((url) => published.has(url.split("/").at(-1)) || categoryTools.has(url.split("/").at(-1))));

const unknownPaths = ["/typography/hidden-test-route", "/typography/font-previewer/hidden-test-route", "/typography/%5Bslug%5D"];
await forEachBatch([...new Set(hidden.map(({ slug }) => route(slug)).concat(unknownPaths))], async (pathname) => {
  const response = await read(pathname);
  assert.equal(response.status, 404, pathname);
  assert.doesNotMatch(response.body, noAds, pathname);
  assert.doesNotMatch(response.body, /rel="canonical"|application\/ld\+json|fonts\.googleapis\.com/i, pathname);
});
for (const pathname of ["/privacy-policy", "/terms-of-service", "/disclaimer", "/contact", "/about"]) {
  const response = await read(pathname);
  assert.equal(response.status, 200, pathname);
  assert.doesNotMatch(response.body, noAds, pathname);
}
assert.match((await read("/privacy-policy")).body, /fonts\.googleapis\.com[\s\S]*fonts\.gstatic\.com/);

const locations = (body) => [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
const index = await read("/sitemap.xml");
assert.equal(index.status, 200);
const childSitemaps = locations(index.body).filter((path) => path.startsWith("/sitemaps/typography/"));
assert.equal(childSitemaps.length, categoryTools.size);
const listed = [];
await forEachBatch(childSitemaps, async (pathname) => {
  const child = await read(pathname);
  assert.equal(child.status, 200, pathname);
  assert.match(child.headers.get("content-type"), /application\/xml/i);
  listed.push(...locations(child.body));
});
assert.deepEqual(sorted(listed), sorted([...published].map(route)));
const sitemapPages = await read("/sitemap-pages.xml");
assert.deepEqual(locations(sitemapPages.body).filter((path) => path === home || path.startsWith(home + "/")), [home]);

await forEachBatch([...targets], async ([pathname, fragments]) => {
  const response = await read(pathname);
  assert.ok(response.status >= 200 && response.status < 400, "Broken internal link " + pathname + " returned " + response.status);
  if (!fragments.size) return;
  const dom = documentFor(response.body, pathname);
  try {
    for (const fragment of fragments) {
      assert.ok(dom.window.document.getElementById(fragment) || [...dom.window.document.getElementsByName(fragment)].length,
        "Broken anchor " + pathname + "#" + fragment);
    }
  } finally {
    dom.window.close();
  }
});
console.log(JSON.stringify({
  publicTools: published.size,
  hiddenTools: new Set(hidden.map(({ slug }) => slug)).size,
  hiddenSoonTools: hidden.filter(({ status }) => status === "soon").length,
  unknownPaths: unknownPaths.length,
  categoryCounts: Object.fromEntries([...categoryTools].map(([slug, tools]) => [slug, tools.length])),
  sitemapTools: listed.length,
  fontCatalogPages: sorted(fontCounts),
  checkedInternalTargets: targets.size,
  checkedFragments: [...targets.values()].reduce((sum, fragments) => sum + fragments.size, 0),
}, null, 2));
