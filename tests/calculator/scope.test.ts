import test from "node:test";
import assert from "node:assert/strict";
import { getCalculatorGuide } from "../../src/domains/calculator/guides";
import { CALCULATOR_ALLOWLIST, isCalculatorAllowed } from "../../src/domains/calculator/allowlist";
import { LIVE_CALCULATORS } from "../../src/domains/calculator/scope";
import { calculatorRegistry } from "../../src/domains/calculator/registry";
import { isAdvertisingRoute } from "../../src/lib/advertising/route-policy";
import { GET as calculatorSearch } from "../../src/app/api/calculator-search/route";

test("allow-list, public registry and calculator search agree", async () => {
  const expected = [...CALCULATOR_ALLOWLIST].sort();
  assert.deepEqual(LIVE_CALCULATORS.map(tool => tool.slug).sort(), expected);
  const search = await calculatorSearch();
  const items = await search.json() as { slug: string; href: string }[];
  assert.deepEqual(items.map(item => item.slug).sort(), expected);
  for (const item of items) assert.equal(item.href, `/calculator/${item.slug}`);
});

test("hidden tools cannot acquire advertising eligibility, even with a stale marker", () => {
  const dosingNames = /\b(pharmacy & dosing|drug dosage|an[ae]sthe|anesthesia|insulin|steroid equivalence)\b/i;
  const dosing = calculatorRegistry.filter(tool => dosingNames.test(`${tool.name} ${tool.subcategory}`));
  assert.ok(dosing.length > 10, "The inventory should include multiple dosing tools");
  for (const { slug } of dosing) {
    const path = `/calculator/${slug}`;
    assert.equal(isCalculatorAllowed(slug), false, slug);
    assert.equal(isAdvertisingRoute(path, path), false, slug);
  }
  assert.equal(isAdvertisingRoute("/calculator/metered-billing-cost-calculator"), false);
  assert.equal(isAdvertisingRoute("/calculator/metered-billing-cost-calculator", "/calculator/data-size-converter"), false);
  assert.equal(isAdvertisingRoute("/calculator/metered-billing-cost-calculator", "/calculator/metered-billing-cost-calculator"), true);
});

test("reviewed guide prose clears 500 words without counting headings or references", () => {
  const descriptions = new Set<string>();
  const shortGuides: string[] = [];
  for (const slug of CALCULATOR_ALLOWLIST) {
    const guide = getCalculatorGuide(slug);
    if (!guide) continue;
    const text = [
      ...guide.sections.flatMap(section => section.paragraphs),
      ...guide.questions.map(question => question.answer),
    ].join(" ");
    const words = text.match(/[\p{L}\p{N}]+(?:[’.'-][\p{L}\p{N}]+)*/gu) ?? [];
    if (words.length < 500) shortGuides.push(`${slug}: ${words.length} words`);
    assert.ok(!descriptions.has(guide.description), slug);
    descriptions.add(guide.description);
  }
  assert.deepEqual(shortGuides, []);
  assert.ok(descriptions.size >= 22);
});
