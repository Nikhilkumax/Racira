import assert from "node:assert/strict";
import { test } from "node:test";
import { sitemapSources, paginate } from "../sitemapSources";
import { DEVELOPER_ALLOWLIST } from "@/domains/developers/allowlist";
import { tools, categories, categorySlug } from "@/domains/developers/registry";
import { calculatorRegistry } from "@/domains/calculator/registry";
import { calculatorCategorySlug, formatCalculatorCategory, hasCalculatorCategoryPage } from "@/domains/calculator/scope";
import { BREADCRUMBS } from "../../../../e2e/developers-audit-batch2.fixtures";

test("developer sitemap contains exactly 10 valid categories and 34 public tools, once each", () => {
  const source = sitemapSources.find(source => source.key === "developers")!;
  const cats = categories.map(categorySlug);
  assert.equal(cats.length, 10);
  assert.deepEqual(new Set(source.getCategorySlugs()), new Set(cats));
  const entries = cats.flatMap(cat => source.getEntriesForCategory(cat));
  const expected = [...cats, ...DEVELOPER_ALLOWLIST].map(slug => `https://racira.com/developers/${slug}`);
  assert.equal(entries.length, 44);
  assert.equal(new Set(entries.map(entry => entry.loc)).size, 44);
  assert.deepEqual(new Set(entries.map(entry => entry.loc)), new Set(expected));
});

test("developer sitemap rejects empty/invalid categories and every hidden tool", () => {
  const source = sitemapSources.find(source => source.key === "developers")!;
  for (const cat of ["", "not-a-category", "html", "browser-storage-utilities", "browser-api-testers", "ai-modern-dev-utilities"]) {
    assert.deepEqual(source.getEntriesForCategory(cat), []);
    assert.deepEqual(paginate(source.getEntriesForCategory(cat)), []);
  }
  const publicSlugs = new Set(DEVELOPER_ALLOWLIST);
  const hidden = tools.filter(tool => !publicSlugs.has(tool.slug));
  assert.equal(hidden.length, 282);
  const entries = source.getCategorySlugs().flatMap(cat => source.getEntriesForCategory(cat));
  for (const tool of hidden) assert.ok(!entries.some(entry => entry.loc === `https://racira.com/developers/${tool.slug}`));
});

test("each corrected breadcrumb uses its actual registry category and a live category page", () => {
  assert.equal(BREADCRUMBS.length, 13);
  for (const expected of BREADCRUMBS) {
    const tool = calculatorRegistry.find(tool => tool.slug === expected.slug)!;
    assert.ok(tool, expected.slug);
    assert.ok(hasCalculatorCategoryPage(tool.category), expected.slug);
    assert.equal(expected.label, formatCalculatorCategory(tool.category), expected.slug);
    assert.equal(expected.href, `/calculator/${calculatorCategorySlug(tool.category)}`, expected.slug);
  }
});
