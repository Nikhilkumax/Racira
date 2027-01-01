import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { WRITING_ALLOWLIST } from "../../src/domains/writing/allowlist.ts";
import { categories, publicWritingCategories } from "../../src/domains/writing/registry.ts";
import { toSlug } from "../../src/lib/utils/slug.ts";

const origin = new URL(process.argv[2]);
assert.equal(origin.protocol, "http:");
assert.ok(["127.0.0.1", "localhost"].includes(origin.hostname), "Use a local production server");
const canonical = (path) => new URL(path, "https://racira.com").href;
const toolPaths = WRITING_ALLOWLIST.map((slug) => `/writing/${slug}`).sort();
const sectionPaths = publicWritingCategories.map(({ name }) => `/writing/${toSlug(name)}`).sort();
const visiblePaths = new Set(["/writing", ...toolPaths, ...sectionPaths]);
const hiddenTools = categories.flatMap(({ tools }) => tools.map(({ slug }) => `/writing/${slug}`))
  .filter((path) => !visiblePaths.has(path));
const hiddenSections = categories.map(({ name }) => `/writing/${toSlug(name)}`)
  .filter((path) => !visiblePaths.has(path));
const wordTokens = (text) => text.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’‑-][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu) ?? [];
const uniqueParagraphs = new Map();
const adMarkup = /adsbygoogle|googlesyndication|fundingchoicesmessages|google-adsense-account|racira-consent-default|data-writing-ad-slot/i;

async function read(path, status = 200) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
  });
  assert.equal(response.status, status, path);
  return response.text();
}

async function html(path, check) {
  const dom = new JSDOM(await read(path));
  try {
    const { document } = dom.window;
    const canonicals = [...document.querySelectorAll('head link[rel="canonical"]')];
    assert.deepEqual(canonicals.map((link) => link.href), [canonical(path)], path);
    const robots = document.querySelector('head meta[name="robots"]')?.content ?? "";
    assert.doesNotMatch(robots, /noindex/i, path);
    for (const anchor of document.querySelectorAll('a[href^="/writing"]')) {
      assert.ok(visiblePaths.has(anchor.getAttribute("href")), `${path} has a hidden or invalid link to ${anchor.getAttribute("href")}`);
    }
    return check(document);
  } finally {
    dom.window.close();
  }
}

function getToolLinks(node) {
  return [...node.querySelectorAll('a[href^="/writing/"]')].map((anchor) => anchor.getAttribute("href")).sort();
}

function checkParagraphs(nodes, path) {
  for (const node of nodes) {
    const normalized = wordTokens(node.textContent.normalize("NFKC").toLowerCase()).join(" ");
    const previous = uniqueParagraphs.get(normalized);
    assert.ok(!previous || previous === path, `${path} repeats a paragraph from ${previous}: ${normalized.slice(0, 90)}`);
    if (normalized) uniqueParagraphs.set(normalized, path);
  }
}

function checkGuide(document, path) {
  const guide = document.querySelector("main [data-writing-guide]");
  assert.ok(guide, `Missing server-rendered guide: ${path}`);
  const paragraphs = [...guide.querySelectorAll("p")];
  const words = wordTokens(paragraphs.map((node) => node.textContent).join(" ")).length;
  assert.ok(words >= 500, `${path} has only ${words} guide words`);
  checkParagraphs(paragraphs, path);
  return words;
}

const hubWords = await html("/writing", (document) => {
  assert.equal(document.querySelector('[aria-label="Search Writing Tools"]').placeholder, "Search 40 writing tools...");
  assert.match(document.title, /40 Free Writing Tools/);
  const main = document.querySelector("main");
  assert.deepEqual(getToolLinks(main), toolPaths);
  for (const section of main.querySelectorAll("section")) {
    const count = getToolLinks(section).length;
    assert.equal(section.querySelector("h2").nextElementSibling.textContent, `${count} tool${count === 1 ? "" : "s"}`);
  }
  return checkGuide(document, "/writing");
});

const sections = [];
for (const { name, tools } of publicWritingCategories) {
  const path = `/writing/${toSlug(name)}`;
  const guideWords = await html(path, (document) => {
    assert.equal(document.querySelector("h1").textContent, name);
    assert.deepEqual(getToolLinks(document.querySelector("main")).filter((link) => link !== "/writing"),
      tools.map(({ slug }) => `/writing/${slug}`).sort());
    return checkGuide(document, path);
  });
  sections.push({ path, name, tools: tools.length, guideWords });
}

const titles = new Set();
const headings = new Set();
const results = [];

for (const path of toolPaths) {
  results.push(await html(path, (document) => {
    assert.ok(document.title && !titles.has(document.title), `Invalid or duplicate title: ${path}`);
    titles.add(document.title);
    const pageHeadings = [...document.querySelectorAll("h1")].map((heading) => heading.textContent.trim());
    assert.equal(pageHeadings.length, 1, path);
    assert.ok(pageHeadings[0] && !headings.has(pageHeadings[0]), `Invalid or duplicate H1: ${path}`);
    headings.add(pageHeadings[0]);

    const prose = document.querySelector('[data-seo-content="tool"] .seo-prose');
    const what = [...prose.querySelectorAll("h2")].find((heading) => heading.textContent.startsWith("What is "));
    assert.ok(what, `Missing editorial body: ${path}`);
    const paragraphs = [];
    for (let block = what.nextElementSibling; block && block.tagName !== "H2"; block = block.nextElementSibling) {
      paragraphs.push(block.tagName === "UL" ? [...block.children].map((item) => item.textContent).join(" ") : block.textContent);
    }
    const words = wordTokens(paragraphs.join(" ")).length;
    assert.ok(words >= 500, `${path} has only ${words} body words`);
    checkParagraphs(prose.querySelectorAll("p, li, summary"), path);
    const relatedLinks = getToolLinks(document.querySelector('[data-related-tools="writing"]'));
    assert.equal(relatedLinks.length, 4, path);
    assert.equal(new Set(relatedLinks).size, 4, path);
    assert.ok(relatedLinks.every((link) => toolPaths.includes(link) && link !== path), path);
    return { path, title: document.title, h1: pageHeadings[0], bodyWords: words };
  }));
}

const unknownPaths = ["/writing/example-hidden-tool", "/writing/markdown-editor/extra", "/example-hidden-racira-page"];
const hiddenAudio = ["hearing-aid-frequency-reference", "silence-statistics-calculator", "sidechain-compressor", "audio-expander", "doppler-effect-simulator"]
  .map((slug) => `/audio/${slug}`);
const absent = [...hiddenTools, ...hiddenSections, ...unknownPaths];
const absentPaths = [...absent, ...hiddenAudio];
for (let offset = 0; offset < absentPaths.length; offset += 12) {
  await Promise.all(absentPaths.slice(offset, offset + 12).map(async (path) => {
    const body = await read(path, 404);
    assert.doesNotMatch(body, adMarkup, path);
    if (path.startsWith("/writing/") || path.startsWith("/audio/")) {
      assert.doesNotMatch(body, /rel=["']canonical|application\/ld\+json/i, path);
    }
  }));
}

const trustPages = ["/privacy-policy", "/about", "/contact", "/terms-of-service", "/disclaimer", "/finance/privacy", "/finance/disclaimer"];
for (const path of trustPages) {
  const body = await read(path);
  assert.doesNotMatch(body, adMarkup, path);
  const document = JSDOM.fragment(body);
  assert.ok(document.querySelector("h1"), path);
  assert.deepEqual([...document.querySelectorAll('link[rel="canonical"]')].map((node) => node.getAttribute("href")), [canonical(path)], path);
  if (path === "/privacy-policy") {
    assert.ok(document.querySelector('a[href="https://www.google.com/settings/ads"]'));
    assert.ok(document.querySelector('a[href="https://www.aboutads.info/choices"]'));
  }
}

assert.equal(await read("/ads.txt"), await readFile("public/ads.txt", "utf8"));
const robots = await read("/robots.txt");
const mediaRules = robots.replaceAll("\r", "").split(/\n{2,}/)
  .find((group) => /^User-agent: Mediapartners-Google$/mi.test(group));
assert.ok(mediaRules, "missing Mediapartners-Google group");
assert.match(mediaRules, /^Allow: \/$/mi);
assert.doesNotMatch(mediaRules, /^Disallow:\s*\//mi);

async function readLocations(path) {
  const xml = await read(path);
  const dom = new JSDOM(xml, { contentType: "application/xml" });
  try {
    return [...dom.window.document.querySelectorAll("loc")].map((node) => new URL(node.textContent).pathname);
  } finally {
    dom.window.close();
  }
}
const index = await readLocations("/sitemap.xml");
const writingSitemaps = index.filter((path) => path.startsWith("/sitemaps/writing/"));
const xmlPaths = (await Promise.all(writingSitemaps.map(readLocations))).flat().sort();
assert.deepEqual(xmlPaths, [...toolPaths, ...sectionPaths].sort());
const writingHub = (await readLocations("/sitemap-pages.xml")).filter((path) => path.startsWith("/writing"));
assert.deepEqual(writingHub, ["/writing"]);
console.log(JSON.stringify({
  publicTools: results,
  hubWords,
  publicSections: sections,
  hiddenToolCount: hiddenTools.length,
  hiddenSections,
  unknownPaths,
  hiddenAudio,
  trustPages,
  writingSitemaps,
  writingHub,
}, null, 2));
