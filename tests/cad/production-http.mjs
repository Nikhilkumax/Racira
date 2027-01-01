import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { CAD_ALLOWLIST } from "../../src/domains/cad/allowlist.ts";
import { TOOLS_BY_SLUG, categories, publicCadCategories, SEARCH_REGISTRY } from "../../src/domains/cad/registry.ts";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3391");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname), "Use a local production server.");
const origin = "https://racira.com";
const known = new Set(CAD_ALLOWLIST);
const folders = new Map(publicCadCategories.map((category) => [category.key, category.tools.map(({ slug }) => slug)]));
const hidden = [...TOOLS_BY_SLUG.keys()].filter((slug) => !known.has(slug));
const hiddenFolders = categories.map(({ key }) => key).filter((key) => !folders.has(key));
const cache = new Map(), links = new Map(), titles = new Set(), descriptions = new Set(), headings = new Set();
const sentences = new Map();
const report = [];
const legal = ["/about", "/contact", "/privacy-policy", "/terms-of-service", "/disclaimer"];
const adRuntime = /<script[^>]+(?:googlesyndication|fundingchoicesmessages|doubleclick)|<meta[^>]+google-adsense-account/i;
const clean = (value) => value.replace(/\s+/g, " ").trim();
const words = (value) => [...new Intl.Segmenter("en", { granularity: "word" }).segment(value)].filter(({ isWordLike }) => isWordLike).length;
const sorted = (values) => [...values].sort();
assert.deepEqual(sorted(SEARCH_REGISTRY.map(({ slug }) => slug)), sorted(known));

function read(path) {
  if (!cache.has(path)) cache.set(path, (async () => {
    const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(60000) });
    return { status: response.status, headers: response.headers, body: await response.text() };
  })());
  return cache.get(path);
}

async function batch(items, action) {
  for (let index = 0; index < items.length; index += 8) await Promise.all(items.slice(index, index + 8).map(action));
}

function registerLinks(doc, path) {
  for (const link of doc.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    assert.notEqual(href, "#", path + " empty anchor");
    const destination = new URL(href, origin + path);
    if (destination.origin !== origin) continue;
    const target = destination.pathname + destination.search;
    if (!links.has(target)) links.set(target, new Set());
    if (destination.hash) links.get(target).add(decodeURIComponent(destination.hash.slice(1)));
    if (destination.pathname === "/cad" || !destination.pathname.startsWith("/cad/")) continue;
    const [, , slug] = destination.pathname.split("/");
    assert.ok(known.has(slug) || folders.has(slug) || slug === "gdt", path + " links to " + href);
  }
}

async function page(path, inspect) {
  const response = await read(path);
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(response.body, adRuntime, path);
  const dom = new JSDOM(response.body, { url: origin + path });
  try {
    const doc = dom.window.document;
    assert.equal(doc.querySelector('link[rel="canonical"]')?.href, origin + path);
    assert.equal(doc.querySelectorAll("h1").length, 1, path);
    for (const route of legal) assert.ok(doc.querySelector(`footer a[href="${route}"]`), path + " missing " + route);
    registerLinks(doc, path);
    inspect(doc);
  } finally {
    dom.window.close();
  }
}
const toolPath = (slug) => "/cad/" + slug;
await batch([...known], async (slug) => {
  const path = toolPath(slug);
  await page(path, (doc) => {
    const description = doc.querySelector('meta[name="description"]')?.content;
    for (const [seen, value] of [[titles, doc.title], [headings, clean(doc.querySelector("h1").textContent)], [descriptions, description]]) {
      assert.ok(value && !seen.has(value), path + " duplicate or empty metadata: " + value);
      seen.add(value);
    }
    assert.doesNotMatch(doc.querySelector('meta[name="robots"]')?.content ?? "", /noindex/i, path);
    assert.equal(doc.querySelector("[data-advertising-path]")?.getAttribute("data-advertising-path"), path);
    const guide = doc.querySelector("[data-cad-guide]");
    assert.ok(guide && !guide.querySelector("nav, footer, input, button, select"), path);
    const prose = [...guide.querySelectorAll("p, li")].map((node) => clean(node.textContent));
    const count = words(prose.join(" "));
    assert.ok(count >= 500, `${path} has ${count} guide words (paragraphs and list text)`);
    const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
    for (const paragraph of prose) {
      for (const { segment } of segmenter.segment(paragraph)) {
        const sentence = clean(segment).toLowerCase();
        if (!words(sentence)) continue;
        assert.ok(!sentences.has(sentence) || sentences.get(sentence) === slug, `${slug} and ${sentences.get(sentence)} share sentence "${segment}"`);
        sentences.set(sentence, slug);
      }
    }
    const slot = doc.querySelector("[data-cad-ad-slot]");
    if (slot) assert.ok(guide.compareDocumentPosition(slot) & domFollowing(guide), path + " ad must follow guide");
    assert.doesNotMatch(doc.querySelector("main").textContent, /Coming Soon/i, path);
    report.push({ slug, words: count, status: 200 });
  });
});

function domFollowing(element) {
  return element.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING;
}

function listingTools(doc) {
  return new Set([...doc.querySelectorAll('main a[href^="/cad/"]')]
    .map((anchor) => anchor.pathname.split("/")[2]).filter((slug) => known.has(slug)));
}
await page("/cad", (doc) => {
  assert.deepEqual(sorted(listingTools(doc)), sorted(known));
  assert.match(doc.querySelector("main").textContent, new RegExp(`\\b${known.size} tools\\b`));
  assert.equal(doc.querySelector("[data-cad-ad-slot]"), null);
});
for (const [key, tools] of folders) await page(toolPath(key), (doc) => {
  assert.deepEqual(sorted(listingTools(doc)), sorted(tools));
  assert.equal(doc.querySelector("[data-cad-ad-slot]"), null);
});

const unavailable = [...hidden, ...hiddenFolders, "not-a-cad-tool", "scale-bar-tool/not-a-subpage", "floor-plan-drawer/"].map(toolPath);
await batch(unavailable, async (path) => {
  const { status, body } = await read(path);
  assert.equal(status, 404, path);
  assert.doesNotMatch(body, /rel="canonical"|data-advertising-path|<ins[^>]+adsbygoogle/i, path);
  assert.doesNotMatch(body, adRuntime, path);
});
await batch(legal, async (path) => {
  const { status, body } = await read(path);
  assert.equal(status, 200, path);
  assert.doesNotMatch(body, adRuntime, path);
  assert.doesNotMatch(body, /<ins[^>]+adsbygoogle/i, path);
});

function locations(body) {
  return [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
}
const index = await read("/sitemap.xml");
assert.equal(index.status, 200);
const filePaths = locations(index.body).map(({ pathname }) => pathname);
assert.deepEqual(sorted(filePaths.filter((path) => path.startsWith("/sitemaps/cad/"))),
  sorted([...folders.keys()].map((key) => `/sitemaps/cad/${key}/1`)));
const allCadUrls = [];
await batch(filePaths, async (path) => {
  const file = await read(path);
  assert.equal(file.status, 200, path);
  for (const entry of locations(file.body)) {
    if (entry.pathname === "/cad" || entry.pathname.startsWith("/cad/")) {
      assert.equal(entry.origin, origin);
      allCadUrls.push(entry.pathname);
    }
  }
});
assert.deepEqual(sorted(allCadUrls.filter((path) => /^\/cad\/[^/]+$/.test(path) && !folders.has(path.slice(5)) && path !== "/cad/gdt")),
  sorted([...known].map(toolPath)));
for (const path of ["/cad", ...[...folders.keys()].map(toolPath)]) {
  assert.equal(allCadUrls.filter((entry) => entry === path).length, 1, path);
}

const ads = await read("/ads.txt");
assert.equal(ads.status, 200);
assert.match(ads.headers.get("content-type"), /^text\/plain/);
assert.equal(ads.body.trim(), "google.com, pub-2583149493013973, DIRECT, f08c47fec0942fa0");
const robots = await read("/robots.txt");
assert.equal(robots.status, 200);
assert.match(robots.body, /User-Agent: Mediapartners-Google/i);
assert.match(robots.body, /Allow: \/ads\.txt/i);
assert.match(robots.body, /Sitemap: https:\/\/racira\.com\/sitemap\.xml/i);

await batch([...links], async ([target, fragments]) => {
  let { status, headers, body } = await read(target);
  if (status === 301 || status === 307 || status === 308) {
    const redirect = new URL(headers.get("location"), origin);
    assert.equal(redirect.origin, origin, target);
    ({ status, body } = await read(redirect.pathname + redirect.search));
  }
  assert.equal(status, 200, "linked destination " + target);
  if (!fragments.size) return;
  const dom = new JSDOM(body);
  try {
    for (const fragment of fragments) assert.ok(dom.window.document.getElementById(fragment), target + "#" + fragment);
  } finally { dom.window.close(); }
});

console.table(report.sort((a, b) => CAD_ALLOWLIST.indexOf(a.slug) - CAD_ALLOWLIST.indexOf(b.slug)));
console.log(`${unavailable.length} real 404s (${hidden.length} hidden inventory tools), ${folders.size} populated categories, ${links.size} checked internal targets, and ${filePaths.length} sitemap files.`);
