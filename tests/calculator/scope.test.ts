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

test("no guide sentence appears on three or more public Calculator pages", () => {
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
  const pagesBySentence = new Map<string, Set<string>>();

  for (const slug of CALCULATOR_ALLOWLIST) {
    const guide = getCalculatorGuide(slug);
    assert.ok(guide, `Missing guide for ${slug}`);
    const headings = [
      ...guide.sections.map(({ heading }) => heading),
      ...guide.questions.map(({ question }) => question),
    ];
    const passages = [
      guide.disclaimer ?? "",
      ...guide.sections.flatMap(({ paragraphs }) => paragraphs),
      ...guide.questions.map(({ answer }) => answer),
      ...headings.filter(heading => /[.!?]$/.test(heading.trim())),
    ];

    for (const passage of passages) {
      for (const { segment } of segmenter.segment(passage)) {
        const sentence = segment.normalize("NFC").toLocaleLowerCase("en")
          .replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
        if (!sentence) continue;
        const pages = pagesBySentence.get(sentence) ?? new Set<string>();
        pages.add(slug);
        pagesBySentence.set(sentence, pages);
      }
    }
  }

  const repeated = [...pagesBySentence]
    .filter(([, pages]) => pages.size >= 3)
    .map(([sentence, pages]) => `${JSON.stringify(sentence)} on ${[...pages].join(", ")}`);
  assert.deepEqual(repeated, []);
});
