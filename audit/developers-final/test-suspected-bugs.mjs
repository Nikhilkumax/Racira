import fs from "node:fs";
import { chromium } from "playwright";

const BASE = "http://localhost:3099";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();

async function getOutputs() {
  const tas = await page.locator("textarea").all();
  const taVals = [];
  for (const t of tas) taVals.push(await t.inputValue().catch(() => ""));
  const pres = await page.locator("pre").allInnerTexts().catch(() => []);
  const svgs = await page.locator(".bg-muted\\/30 svg").evaluateAll(els => els.map(e => e.outerHTML)).catch(() => []);
  const alerts = await page.locator('[role="alert"], .text-destructive').allInnerTexts().catch(() => []);
  return { taVals, pres, svgs, alerts };
}

const findings = {};

// 1. backslash-escape: unescaping \n gives "n"
await page.goto(`${BASE}/developers/backslash-escape`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
// Switch to Unescape
const bsSelect = page.locator("select, [role='combobox']").first();
if (await bsSelect.count() > 0) {
  const tag = await bsSelect.evaluate(el => el.tagName);
  if (tag === "SELECT") await bsSelect.selectOption("unescape");
  else {
    await bsSelect.click();
    await page.locator('[role="option"]', { hasText: /Unescape/i }).click();
  }
}
await page.locator("textarea").first().fill("hello\\nworld");
await page.waitForTimeout(300);
findings["backslash-escape"] = await getOutputs();

// 2. quoted-printable-encoder: decoding corrupts "café"
await page.goto(`${BASE}/developers/quoted-printable-encoder`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
await page.locator("textarea").first().fill("café");
await page.waitForTimeout(300);
const qpEncoded = await getOutputs();
const qpSelect = page.locator("select, [role='combobox']").first();
if (await qpSelect.count() > 0) {
  const tag = await qpSelect.evaluate(el => el.tagName);
  if (tag === "SELECT") await qpSelect.selectOption("decode");
  else {
    await qpSelect.click();
    await page.locator('[role="option"]', { hasText: /Decode/i }).click();
  }
}
await page.locator("textarea").first().fill("caf=C3=A9");
await page.waitForTimeout(300);
const qpDecoded = await getOutputs();
findings["quoted-printable-encoder"] = { qpEncoded, qpDecoded };

// 3. esm-commonjs-converter: "export const x = 1" gives invalid code
await page.goto(`${BASE}/developers/esm-commonjs-converter`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
await page.locator("textarea").first().fill("export const x = 1");
await page.waitForTimeout(300);
findings["esm-commonjs-converter"] = await getOutputs();

// 4. query-string-parser: full URL gives a wrong first key
await page.goto(`${BASE}/developers/query-string-parser`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
await page.locator("textarea").first().fill("https://example.com/search?foo=bar&baz=1");
await page.waitForTimeout(300);
findings["query-string-parser"] = await getOutputs();

// 5. svg-clip-path-generator: some shapes don't clip
await page.goto(`${BASE}/developers/svg-clip-path-generator`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
const svgSamples = [];
for (let i = 0; i < 6; i++) {
  const genBtn = page.locator("button", { hasText: /Generate|Regenerate|Run/i }).first();
  if (await genBtn.count() > 0) await genBtn.click();
  await page.waitForTimeout(250);
  const out = await getOutputs();
  svgSamples.push(out.svgs[0] || out.pres[0] || "");
}
findings["svg-clip-path-generator"] = svgSamples;

// 6. js-object-to-json: executes pasted code
await page.goto(`${BASE}/developers/js-object-to-json`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
await page.locator("textarea").first().fill('(() => { window.__INJECTED_XSS_TEST__ = "EXECUTED"; return { ok: true }; })()');
await page.waitForTimeout(300);
const executed = await page.evaluate(() => window.__INJECTED_XSS_TEST__ || null);
findings["js-object-to-json"] = { executed, output: await getOutputs() };

// 7-10. source-map-decoder, promise-visualizer, diff-merge-tool, swagger-to-postman-collection
for (const [slug, inp] of [
  ["source-map-decoder", '{"version":3,"file":"out.js","sources":["in.js"],"names":["foo"],"mappings":"AAAA"}'],
  ["promise-visualizer", 'fetch("/api").then(r => r.json()).catch(console.error)'],
  ["swagger-to-postman-collection", '{"swagger":"2.0","info":{"title":"API"},"paths":{"/users":{"get":{"summary":"Users"}}}}'],
]) {
  await page.goto(`${BASE}/developers/${slug}`, { waitUntil: "domcontentloaded" });
  await page.locator("h1").waitFor();
  await page.waitForTimeout(300);
  await page.locator("textarea").first().fill(inp);
  await page.waitForTimeout(300);
  findings[slug] = await getOutputs();
}

await page.goto(`${BASE}/developers/diff-merge-tool`, { waitUntil: "domcontentloaded" });
await page.locator("h1").waitFor();
await page.waitForTimeout(300);
const diffTas = await page.locator("textarea").all();
if (diffTas.length >= 2) {
  await diffTas[0].fill("line1\nline2");
  await diffTas[1].fill("line2\nline3");
  await page.waitForTimeout(300);
}
findings["diff-merge-tool"] = await getOutputs();

await browser.close();
fs.writeFileSync("audit/developers-final/suspected-bugs.json", JSON.stringify(findings, null, 2));
console.log(JSON.stringify(findings, null, 2));
