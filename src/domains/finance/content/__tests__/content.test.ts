import test from "node:test";
import assert from "node:assert/strict";
import { normalizeArticleMarkdown } from "../normalize";
import { htmlToMarkdown } from "../html-to-markdown";
import { lintArticleBody } from "../lint";

const PLAIN_TEXT_FIXTURE = [
  "Money is worth what people expect others to accept for it. The gold standard was one way of making that expectation reliable, and fiat currency is another.",
  "At 8 p.m. on November 8, 2016, India's prime minister went on television and announced that notes would stop being legal tender at midnight.",
  "That week showed where a banknote's value comes from.",
  "The main dates:",
  "• 1717: Isaac Newton, Master of the Mint, sets a gold price for the pound",
  "• 1821: Britain formally restores gold convertibility after the Napoleonic wars",
  "• 1944: Bretton Woods pegs currencies to the dollar, and the dollar to gold at $35 an ounce",
  "• 1971: President Nixon ends the dollar's convertibility into gold",
  "Money starts with acceptance",
  "Economists give money three jobs: a way to pay, a way to store value, and a way to measure prices.",
  "Prisoners of war once used cigarettes in the same way.",
].join("\n");

test("normalizeArticleMarkdown converts plain-text fixture to paragraphs, list, and ## heading", () => {
  const { text, changes } = normalizeArticleMarkdown(PLAIN_TEXT_FIXTURE);
  assert.ok(changes.length > 0);

  const expected = [
    "Money is worth what people expect others to accept for it. The gold standard was one way of making that expectation reliable, and fiat currency is another.",
    "",
    "At 8 p.m. on November 8, 2016, India's prime minister went on television and announced that notes would stop being legal tender at midnight.",
    "",
    "That week showed where a banknote's value comes from.",
    "",
    "The main dates:",
    "",
    "- 1717: Isaac Newton, Master of the Mint, sets a gold price for the pound",
    "- 1821: Britain formally restores gold convertibility after the Napoleonic wars",
    "- 1944: Bretton Woods pegs currencies to the dollar, and the dollar to gold at $35 an ounce",
    "- 1971: President Nixon ends the dollar's convertibility into gold",
    "",
    "## Money starts with acceptance",
    "",
    "Economists give money three jobs: a way to pay, a way to store value, and a way to measure prices.",
    "",
    "Prisoners of war once used cigarettes in the same way.",
    "",
  ].join("\n");

  assert.equal(text, expected);
});

test("normalizeArticleMarkdown is idempotent on its own output", () => {
  const first = normalizeArticleMarkdown(PLAIN_TEXT_FIXTURE);
  const second = normalizeArticleMarkdown(first.text);
  assert.equal(second.text, first.text);
  assert.deepEqual(second.changes, []);
});

test("normalizeArticleMarkdown leaves well-formed Markdown byte-for-byte unchanged", () => {
  const wellFormed = [
    "## Overview",
    "",
    "First paragraph with **bold** and *italic* text.",
    "",
    "### Key Metrics",
    "",
    "| Metric | Value |",
    "| --- | --- |",
    "| Yield | 4.2% |",
    "",
    "> Quotes stay intact across lines",
    "> without being split.",
    "",
    "- Top level item",
    "  - Nested item A",
    "  - Nested item B",
    "- Second item",
    "",
    "```ts",
    "const x = 1;",
    "const y = 2;",
    "```",
    "",
  ].join("\n");

  const res = normalizeArticleMarkdown(wellFormed);
  assert.equal(res.text, wellFormed);
  assert.deepEqual(res.changes, []);
});

test("normalizeArticleMarkdown removes duplicate title and excerpt, but keeps sentences containing title words in the middle", () => {
  const withDuplicates = [
    "Understanding Compound Interest",
    "How small returns grow over decades.",
    "",
    "Compound interest is one of the most reliable forces in finance.",
  ].join("\n");

  const res = normalizeArticleMarkdown(withDuplicates, {
    title: "Understanding Compound Interest",
    excerpt: "How small returns grow over decades.",
  });
  assert.equal(
    res.text,
    "Compound interest is one of the most reliable forces in finance.\n",
  );
  assert.ok(res.changes.some((c) => c.toLowerCase().includes("title")));
  assert.ok(res.changes.some((c) => c.toLowerCase().includes("excerpt")));

  const midSentence =
    "Many readers ask about understanding compound interest when they first start investing.\n";
  const resMid = normalizeArticleMarkdown(midSentence, {
    title: "Understanding Compound Interest",
  });
  assert.equal(resMid.text, midSentence);
  assert.deepEqual(resMid.changes, []);
});

test("htmlToMarkdown handles Google Docs wrapper, ChatGPT HTML, and H1 -> ##", () => {
  const gdocs =
    '<b id="docs-internal-guid-1" style="font-weight:normal"><p>Plain text with <strong>actual bold</strong> inside.</p></b>';
  const gdocsMd = htmlToMarkdown(gdocs);
  assert.equal(gdocsMd, "Plain text with **actual bold** inside.");

  const chatgpt =
    "<h1>Main Heading</h1><h2>Section</h2><ul><li>One</li><li>Two</li></ul><table><thead><tr><th>Asset</th><th>Risk</th></tr></thead><tbody><tr><td>T-Bills</td><td>Low</td></tr></tbody></table>";
  const chatgptMd = htmlToMarkdown(chatgpt);
  assert.ok(chatgptMd.includes("## Main Heading"));
  assert.ok(chatgptMd.includes("## Section"));
  assert.ok(!/^# /m.test(chatgptMd));
  assert.ok(chatgptMd.includes("-   One") || chatgptMd.includes("- One"));
  assert.ok(chatgptMd.includes("| Asset | Risk |"));
  assert.ok(chatgptMd.includes("| T-Bills | Low |"));
});

test("lintArticleBody triggers each rule on minimal sample and passes on clean article", () => {
  // Clean article
  const clean = [
    "## Introduction",
    "",
    "Short clean paragraph explaining the topic clearly.",
    "",
    "- Point one",
    "- Point two",
    "",
  ].join("\n");
  assert.deepEqual(
    lintArticleBody(clean, { title: "Clean Title", excerpt: "Clean summary." }),
    [],
  );

  // NO_PARAGRAPH_BREAKS
  const noBreaks = "A".repeat(650);
  assert.ok(
    lintArticleBody(noBreaks, { excerpt: "Ok" }).some(
      (i) => i.level === "error" && i.code === "NO_PARAGRAPH_BREAKS",
    ),
  );

  // LEAKED_ASSISTANT_LINE
  assert.ok(
    lintArticleBody("Here's a breakdown of the topic:\n\n## Intro\n\nBody.", {
      excerpt: "Ok",
    }).some((i) => i.level === "error" && i.code === "LEAKED_ASSISTANT_LINE" && i.line === 1),
  );

  // NO_HEADINGS
  const noHeadings = `${"Word ".repeat(160)}\n\n${"Word ".repeat(160)}`;
  assert.ok(
    lintArticleBody(noHeadings, { excerpt: "Ok" }).some(
      (i) => i.level === "warn" && i.code === "NO_HEADINGS",
    ),
  );

  // BULLET_CHARS
  assert.ok(
    lintArticleBody("• First bullet", { excerpt: "Ok" }).some(
      (i) => i.level === "warn" && i.code === "BULLET_CHARS" && i.line === 1,
    ),
  );

  // DUPLICATE_TITLE
  assert.ok(
    lintArticleBody("My Title\n\nBody text.", {
      title: "My Title",
      excerpt: "Ok",
    }).some((i) => i.level === "warn" && i.code === "DUPLICATE_TITLE" && i.line === 1),
  );

  // LONG_PARAGRAPH
  const longPara = "B".repeat(1250);
  assert.ok(
    lintArticleBody(`## Heading\n\n${longPara}`, { excerpt: "Ok" }).some(
      (i) => i.level === "warn" && i.code === "LONG_PARAGRAPH" && i.line === 3,
    ),
  );

  // H1_IN_BODY
  assert.ok(
    lintArticleBody("# Top Heading\n\nBody.", { excerpt: "Ok" }).some(
      (i) => i.level === "warn" && i.code === "H1_IN_BODY" && i.line === 1,
    ),
  );

  // MISSING_EXCERPT
  assert.ok(
    lintArticleBody("## Heading\n\nBody.", { excerpt: "   " }).some(
      (i) => i.level === "warn" && i.code === "MISSING_EXCERPT",
    ),
  );
});
