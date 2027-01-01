/**
 * Verify prerendered Typography HTML with scripts and network requests disabled.
 * Run after building. RACIRA_DIST_DIR may point to an isolated build directory.
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { publicTypographySlugs, typographyWordCount } from "./typography-public-seo.mjs";

const sourceDirectory = path.join("src", "domains", "typography", "registry", "seo", "source");
const htmlDirectory = path.join(process.env.RACIRA_DIST_DIR || ".next", "server", "app", "typography");
const sources = new Map(readdirSync(sourceDirectory).filter((file) => file.endsWith(".json")).flatMap((file) =>
  JSON.parse(readFileSync(path.join(sourceDirectory, file), "utf8")).map((tool) => [tool.slug, tool])));
const selected = process.argv.slice(2);
const slugs = selected.length ? selected : [...publicTypographySlugs];
const titles = new Set();
const descriptions = new Set();
const sentences = new Map();
const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
const counts = {};
const errors = [];
const clean = (value) => value.replace(/\s+/g, " ").trim();

for (const slug of slugs) {
  try {
    assert.ok(publicTypographySlugs.has(slug), "slug must be published");
    const source = sources.get(slug);
    assert.ok(source, "guide source missing");
    const html = readFileSync(path.join(htmlDirectory, slug + ".html"), "utf8");
    const dom = new JSDOM(html, { url: "https://racira.com/typography/" + slug });
    try {
      const { document } = dom.window;
      const title = clean(document.title);
      const description = document.querySelector('meta[name="description"]')?.content;
      assert.ok(title && !titles.has(title), "missing or duplicate title");
      assert.ok(description && !descriptions.has(description), "missing or duplicate description");
      titles.add(title);
      descriptions.add(description);
      assert.equal(description, source.metaDescription);
      assert.equal(document.querySelectorAll("h1").length, 1, "expected one H1");
      assert.equal(document.querySelector('link[rel="canonical"]')?.href, "https://racira.com/typography/" + slug);
      assert.doesNotMatch(document.querySelector('meta[name="robots"]')?.content ?? "", /noindex/i);

      const guide = document.querySelector('[data-seo-content="tool"]');
      assert.ok(guide, "guide missing");
      assert.equal(guide.querySelectorAll("h2").length, 5, "expected five guide sections");
      assert.equal(guide.querySelectorAll("strong, b, mark, em, i").length, 0, "unexpected editorial emphasis");
      assert.deepEqual([...guide.querySelectorAll("ol > li")].map((node) => clean(node.textContent)), source.howTo);
      const faqs = [...guide.querySelectorAll("details")];
      assert.equal(faqs.length, source.faqs.length);
      faqs.forEach((detail, index) => {
        assert.equal(detail.open, false, "FAQ open by default");
        assert.equal(clean(detail.querySelector("summary").textContent), source.faqs[index].q);
        assert.equal(clean(detail.querySelector("p").textContent), source.faqs[index].a);
      });
      const jsonLd = [...guide.querySelectorAll('script[type="application/ld+json"]')].map((node) => JSON.parse(node.textContent));
      assert.equal(jsonLd.find((item) => item["@type"] === "FAQPage")?.mainEntity.length, faqs.length);
      assert.equal(jsonLd.find((item) => item["@type"] === "HowTo")?.step.length, source.howTo.length);
      const targets = [...guide.querySelectorAll("a[href]")].map((link) => link.getAttribute("href"));
      for (const [, target] of source.whenToUse.matchAll(/\{\{([a-z0-9-]+)\|/g)) {
        assert.ok(publicTypographySlugs.has(target) && targets.includes("/typography/" + target), "missing public related link " + target);
      }
      const related = [...document.querySelectorAll('[data-related-tools="typography"] a[href]')].map((link) => link.pathname.split("/").at(-1));
      assert.equal(new Set(related).size, 4);
      assert.ok(related.every((target) => target !== slug && publicTypographySlugs.has(target)));

      // Only the guide is counted. Closed FAQ answers, tool labels and schema are excluded.
      const copy = guide.cloneNode(true);
      copy.querySelectorAll("script, style, svg, [hidden], details > :not(summary)").forEach((node) => node.remove());
      const visible = [...copy.querySelectorAll("h2, p, li, summary")].map((node) => clean(node.textContent));
      assert.ok(!visible.some((text) => /\{\{|\}\}|\*\*/.test(text)), "unrendered editorial markup");
      const count = visible.reduce((sum, text) => sum + typographyWordCount(text), 0);
      assert.ok(count >= 550 && count <= 900, count + " visible guide words");
      counts[slug] = count;

      for (const node of guide.querySelectorAll("p, li, summary")) {
        for (const { segment } of segmenter.segment(clean(node.textContent))) {
          const signature = segment.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
          if (!signature) continue;
          if (sentences.has(signature)) errors.push("Repeated editorial sentence in " + sentences.get(signature) + " and " + slug + ": " + clean(segment));
          else sentences.set(signature, slug);
        }
      }
    } finally {
      dom.window.close();
    }
  } catch (error) {
    errors.push(slug + ": " + error.message);
  }
}

console.log(JSON.stringify({ counts, duplicateSentenceCheck: errors.every((error) => !error.startsWith("Repeated editorial")) }, null, 2));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
