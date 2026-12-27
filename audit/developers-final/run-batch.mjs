import fs from "node:fs";
import { chromium } from "playwright";

const BASE = "http://localhost:3099";

const EXPECTED = [
  "source-map-decoder", "promise-visualizer", "cron-expression-builder",
  "js-object-to-json", "swagger-to-postman-collection", "query-string-parser",
  "utf-8-encoder-decoder", "svg-clip-path-generator", "prisma-schema-formatter",
  "backslash-escape", "quoted-printable-encoder", "json-escape-unescape",
  "yaml-validator", "diff-merge-tool", "jwt-generator", "css-grid-generator",
  "esm-commonjs-converter", "clamp-calculator", "jwt-decoder", "regex-tester",
  "json-formatter", "json-validator", "json-diff", "json-to-typescript", "json-to-yaml",
  "yaml-to-json", "json-to-csv", "csv-to-json", "json-path-finder", "xml-formatter",
  "base64-encoder-decoder", "url-encoder-decoder", "url-parser", "hex-encoder-decoder",
  "hash-generator", "hmac-generator", "uuid-generator", "random-password-generator",
  "bcrypt-generator", "pkce-generator", "unix-timestamp-converter",
  "timezone-converter", "subnet-calculator", "sql-formatter", "markdown-to-html",
  "markdown-previewer", "html-to-markdown", "markdown-table-formatter",
  "box-shadow-generator", "case-converter", "line-sorter", "duplicate-line-remover",
  "url-slug-generator", "env-to-json-converter", "meta-tag-generator"
];

const batchArg = Number(process.argv[2] || 1);
const startIdx = (batchArg - 1) * 15;
const endIdx = Math.min(startIdx + 15, EXPECTED.length);
const batchSlugs = EXPECTED.slice(startIdx, endIdx);

function toSlug(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Load registry descriptions
const regSrc = fs.readFileSync("src/domains/developers/registry.ts", "utf8");
const groupsMatch = regSrc.match(/const groups: Record<string, Entry\[\]> = (\{[\s\S]*?\n\});/);
const groups = new Function(`return ${groupsMatch[1]};`)();
const regMap = new Map();
for (const [cat, items] of Object.entries(groups)) {
  for (const [name, desc] of items) {
    regMap.set(toSlug(name), { name, description: desc, category: cat });
  }
}

const allowSrc = fs.readFileSync("src/domains/developers/allowlist.ts", "utf8");
const allowMatch = allowSrc.match(/DEVELOPER_ALLOWLIST[^=]*=\s*\[([\s\S]*?)\]/);
const allowedSet = new Set([...allowMatch[1].matchAll(/"([^"]+)"/g)].map(x => x[1]));

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function countWords(text) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function parseSeoSection(html) {
  const seoMarker = '<div class="seo-prose">';
  const start = html.indexOf(seoMarker);
  if (start === -1) return null;
  const end = html.indexOf("</section>", start);
  const seoHtml = html.slice(start, end);

  // Check hidden SEO text in raw HTML
  const hasHiddenSeo = /sr-only|display:\s*none|visibility:\s*hidden|\bhidden\b(?!=)/i.test(seoHtml);

  // Split by <h2> and <h3> tags
  const tokenRe = /<(h[23])[^>]*>([\s\S]*?)<\/\1>/gi;
  const tokens = [];
  let lastIndex = 0;
  let m;
  while ((m = tokenRe.exec(seoHtml)) !== null) {
    if (tokens.length > 0) {
      tokens[tokens.length - 1].bodyHtml = seoHtml.slice(lastIndex, m.index);
    } else {
      const pre = stripTags(seoHtml.slice(0, m.index));
      if (pre) tokens.push({ tag: "INTRO", heading: "(Intro)", bodyHtml: seoHtml.slice(0, m.index) });
    }
    tokens.push({
      tag: m[1].toUpperCase(),
      heading: stripTags(m[2]),
      bodyHtml: "",
    });
    lastIndex = m.index + m[0].length;
  }
  if (tokens.length > 0) {
    tokens[tokens.length - 1].bodyHtml = seoHtml.slice(lastIndex);
  }

  let totalWords = 0;
  let privacyWords = 0;
  let inPrivacy = false;
  let inFaq = false;
  const faqQuestions = [];
  const structure = [];

  for (const t of tokens) {
    const bodyText = stripTags(t.bodyHtml);
    const bodyWords = countWords(bodyText);
    const headingWords = t.tag === "INTRO" ? 0 : countWords(t.heading);
    const sectionWords = bodyWords; // words under this heading (excluding heading itself, or let's track both)
    totalWords += headingWords + bodyWords;

    if (t.tag === "H2") {
      inPrivacy = /privacy/i.test(t.heading);
      inFaq = /frequently asked|faq/i.test(t.heading);
    }
    if (inPrivacy) {
      privacyWords += headingWords + bodyWords;
    }
    if (inFaq && t.tag === "H3") {
      faqQuestions.push(t.heading);
    }
    structure.push({
      tag: t.tag,
      heading: t.heading,
      words: bodyWords,
      textPreview: bodyText.slice(0, 120),
    });
  }

  const fullText = stripTags(seoHtml);
  const headingsLower = structure.map(s => s.heading.toLowerCase());

  const hasWhatItIs = headingsLower.some(h => h.startsWith("what is") || h.includes("what it is") || h.includes("overview"));
  const hasHowToUse = headingsLower.some(h => h.includes("how to use"));
  const hasHowItWorks = headingsLower.some(h => h.includes("how it works") || h.includes("how ") && h.includes("works"));
  const hasWorkedExample = headingsLower.some(h => h.includes("example")) || /\bfor example\b|\be\.g\.,|\bexample:\b/i.test(fullText);
  const hasLimitations = headingsLower.some(h => h.includes("limitation") || h.includes("caveat") || h.includes("browser support")) || /\blimitation|does not support|cannot\b/i.test(fullText);
  const hasWhyUseIt = headingsLower.some(h => h.includes("why use") || h.includes("benefits"));
  const hasPrivacy = headingsLower.some(h => h.includes("privacy"));
  const hasFaq = faqQuestions.length > 0 || headingsLower.some(h => h.includes("frequently asked") || h.includes("faq"));

  return {
    totalWords,
    privacyWords,
    wordsExclPrivacy: totalWords - privacyWords,
    structure,
    faqCount: faqQuestions.length,
    faqQuestions,
    hasWhatItIs,
    hasHowToUse,
    hasHowItWorks,
    hasWorkedExample,
    hasLimitations,
    hasWhyUseIt,
    hasPrivacy,
    hasFaq,
    hasHiddenSeo,
    fullText,
  };
}

// Tool-specific normal & invalid inputs for functional testing
const NORMAL_INPUTS = {
  "source-map-decoder": '{"version":3,"file":"out.js","sources":["in.js"],"names":["foo"],"mappings":"AAAA"}',
  "promise-visualizer": 'fetch("/api").then(r => r.json()).catch(err => console.error(err))',
  "js-object-to-json": '{ a: 1, b: "hello", c: [true, null] }',
  "swagger-to-postman-collection": '{"swagger":"2.0","info":{"title":"Test API"},"host":"api.test.com","basePath":"/v1","paths":{"/users":{"get":{"summary":"List users"}}}}',
  "query-string-parser": "https://example.com/search?q=hello&page=2&tag=a&tag=b",
  "utf-8-encoder-decoder": "Hello café 🚀",
  "prisma-schema-formatter": "model User {\nid Int @id\nname String\n}",
  "backslash-escape": "line1\\nline2\\ttab",
  "quoted-printable-encoder": "café",
  "json-escape-unescape": 'Hello "world"\nNext line',
  "yaml-validator": "name: Racira\nversion: 1\nitems:\n  - one\n  - two",
  "diff-merge-tool": "line 1\nline 2\nline 3",
  "esm-commonjs-converter": "export const x = 1;\nexport default function hello() {}",
  "jwt-decoder": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  "regex-tester": "hello 123 world 456",
  "json-formatter": '{"b":2,"a":1,"nested":{"x":true}}',
  "json-validator": '{"valid":true,"count":42}',
  "json-diff": '{"a":1,"b":2}',
  "json-to-typescript": '{"id":1,"name":"Alice","active":true}',
  "json-to-yaml": '{"name":"Racira","tags":["dev","tools"]}',
  "yaml-to-json": "name: Racira\ncount: 3",
  "json-to-csv": '[{"name":"Alice","age":30},{"name":"Bob","age":25}]',
  "csv-to-json": "name,age\nAlice,30\nBob,25",
  "json-path-finder": '{"user":{"name":"Alice","roles":["admin"]}}',
  "xml-formatter": "<root><item id='1'>Hello</item></root>",
  "base64-encoder-decoder": "Hello World!",
  "url-encoder-decoder": "https://example.com/search?q=hello world&x=1",
  "url-parser": "https://user:pass@example.com:8080/path/to/page?foo=bar#hash",
  "hex-encoder-decoder": "Hello",
  "hash-generator": "Hello World",
  "hmac-generator": "Hello World",
  "unix-timestamp-converter": "1700000000",
  "sql-formatter": "select id, name from users where active = 1 order by name asc",
  "markdown-to-html": "# Heading\n\n**Bold** and *italic*.",
  "markdown-previewer": "# Hello\n\n- Item 1\n- Item 2",
  "html-to-markdown": "<h1>Heading</h1><p>Hello <strong>world</strong></p>",
  "markdown-table-formatter": "| name | age |\n|---|---|\n| Alice | 30 |",
  "case-converter": "helloWorld_test-case",
  "line-sorter": "banana\napple\ncherry",
  "duplicate-line-remover": "apple\nbanana\napple\ncherry",
  "url-slug-generator": "Hello World! Café & Tools 2026",
  "env-to-json-converter": "PORT=3000\nNODE_ENV=production\nAPI_KEY=\"secret\"",
};

const browser = await chromium.launch({ headless: true });
const results = [];

for (const slug of batchSlugs) {
  const url = `${BASE}/developers/${slug}`;
  const res = await fetch(url);
  const html = await res.text();

  const title = decodeEntities(html.match(/<title>([^<]*)<\/title>/i)?.[1] || "");
  const metaDescription = decodeEntities(
    html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1]
    || html.match(/<meta[^>]+content="([^"]*)"[^>]+name="description"/i)?.[1]
    || ""
  );
  const h1 = stripTags(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "");
  const reg = regMap.get(slug) || { name: "", description: "", category: "" };

  // Check for demoted links in raw HTML
  const devLinks = [...html.matchAll(/href="\/developers\/([^"?#]+)"/g)].map(m => m[1]);
  const demotedLinksInHtml = devLinks.filter(s => !allowedSet.has(s));
  const hasAdScript = /adsbygoogle|pagead2\.googlesyndication|google-adsense-account|data-ad-slot|data-ad-client/i.test(html);
  const seo = parseSeoSection(html);

  // Playwright checks
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const thirdPartyRequests = [];

  page.on("console", msg => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", err => {
    pageErrors.push(err.message);
  });
  page.on("request", req => {
    const u = req.url();
    if (!u.startsWith("http://localhost:3099") && !u.startsWith("data:") && !u.startsWith("blob:")) {
      thirdPartyRequests.push(u);
    }
  });

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
  await page.locator("h1").first().waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);

  // Check 375px mobile viewport
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(200);
  const mobileMetrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    overflow375: document.documentElement.scrollWidth > window.innerWidth,
  }));
  await page.setViewportSize({ width: 1280, height: 800 });

  // Functional interaction test
  const funcTest = { mode: "unknown", normalOut: "", emptyOut: "", invalidOut: "", unicodeOut: "", largeOut: "", urlChangedWithInput: false };
  const textareas = page.locator("textarea");
  const taCount = await textareas.count();

  if (taCount > 0) {
    funcTest.mode = taCount >= 2 ? "text/dual" : "text";
    const firstTa = textareas.first();
    const isReadOnly = await firstTa.getAttribute("readonly");
    if (isReadOnly === null) {
      const normalIn = NORMAL_INPUTS[slug] ?? '{"hello":"world"}';
      // 1. Normal
      await firstTa.fill(normalIn);
      await page.waitForTimeout(200);
      // Click primary action button if present (e.g., Run/Format/Generate/Convert/Decode)
      const actionBtn = page.locator("main button").filter({ hasText: /Run|Format|Validate|Convert|Encode|Decode|Generate|Parse|Sort|Remove|Escape|Unescape|Diff|Merge|Test|Compare|Calculate/i }).first();
      if (await actionBtn.count() > 0) {
        try { await actionBtn.click({ timeout: 1000 }); await page.waitForTimeout(200); } catch {}
      }
      const getOut = async () => {
        if (taCount >= 2) {
          const second = await textareas.nth(1).inputValue({ timeout: 500 }).catch(() => "");
          if (second) return second;
        }
        const pre = await page.locator("main pre, main code").first().innerText({ timeout: 500 }).catch(() => "");
        return pre;
      };
      funcTest.normalOut = (await getOut()).slice(0, 200);
      funcTest.urlChangedWithInput = page.url().includes(encodeURIComponent(normalIn.slice(0, 10)));

      // 2. Empty
      await firstTa.fill("");
      await page.waitForTimeout(150);
      funcTest.emptyOut = (await getOut()).slice(0, 120);

      // 3. Invalid
      await firstTa.fill("<<<INVALID{{{###");
      await page.waitForTimeout(150);
      if (await actionBtn.count() > 0) {
        try { await actionBtn.click({ timeout: 1000 }); await page.waitForTimeout(150); } catch {}
      }
      const errBanner = await page.locator('[role="alert"], .text-destructive').first().innerText({ timeout: 500 }).catch(() => "");
      funcTest.invalidOut = (errBanner || await getOut()).slice(0, 150);

      // 4. Unicode
      await firstTa.fill("café 日本語 🚀");
      await page.waitForTimeout(150);
      if (await actionBtn.count() > 0) {
        try { await actionBtn.click({ timeout: 1000 }); await page.waitForTimeout(150); } catch {}
      }
      funcTest.unicodeOut = (await getOut()).slice(0, 150);

      // 5. Large input (50KB)
      const largeIn = "a".repeat(50000);
      await firstTa.fill(largeIn);
      await page.waitForTimeout(250);
      funcTest.largeOut = `len=${(await getOut()).length}`;
    } else {
      funcTest.mode = "readonly-output";
    }
  } else {
    funcTest.mode = "custom/generator";
    const btn = page.locator("main button").first();
    if (await btn.count() > 0) {
      try { await btn.click({ timeout: 1000 }); await page.waitForTimeout(200); } catch {}
    }
    const pre = await page.locator("main pre, main code").first().innerText({ timeout: 500 }).catch(() => "");
    funcTest.normalOut = pre.slice(0, 200);
  }

  await context.close();

  results.push({
    slug,
    httpStatus: res.status,
    title,
    h1,
    registryName: reg.name,
    registryCategory: reg.category,
    registryDescription: reg.description,
    metaDescription,
    demotedLinksInHtml,
    hasAdScript,
    consoleErrors,
    pageErrors,
    thirdPartyRequests: [...new Set(thirdPartyRequests)],
    mobileMetrics,
    funcTest,
    seo,
  });
  console.log(`[Batch ${batchArg}] ${slug}: HTTP=${res.status}, words=${seo?.totalWords}/${seo?.wordsExclPrivacy}, faqs=${seo?.faqCount}, 375pxOverflow=${mobileMetrics.overflow375}, consoleErr=${consoleErrors.length}, pageErr=${pageErrors.length}`);
}

await browser.close();
fs.writeFileSync(`audit/developers-final/batch-${batchArg}.json`, JSON.stringify(results, null, 2));
console.log(`Saved audit/developers-final/batch-${batchArg}.json (${results.length} tools)`);
