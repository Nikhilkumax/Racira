import { test, expect, type Page } from "@playwright/test";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { parse } from "acorn";

const slugs = ["markdown-previewer", "js-object-to-json", "jwt-generator", "esm-commonjs-converter", "quoted-printable-encoder"];
test.use({ viewport: { width: 375, height: 812 }, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
});
test.afterEach(async ({ page }) => {
  expect(errors, "page/console errors").toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
async function open(page: Page, slug: string) {
  const response = await page.goto(`/developers/${slug}`, { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);
  await page.waitForFunction(() => {
    const input = document.querySelector("textarea");
    return input && Object.keys(input).some(k => k.startsWith("__reactProps"));
  });
}
async function fill(page: Page, value: string) {
  if (value.length < 4000) await page.locator("textarea").first().fill(value);
  else await page.locator("textarea").first().evaluate((el, text) => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(el, text);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
}
const output = (page: Page) => page.locator(".racira-page-container.pt-3 pre").first();
async function select(page: Page, index: number, label: string) {
  await page.getByRole("combobox").nth(index).click();
  await page.getByRole("option", { name: label, exact: true }).click();
}
const normalize = (text: string) => text.replace(/\r\n/g, "\n");
async function copied(page: Page) {
  await page.getByRole("button", { name: "Copy output", exact: true }).click();
  return normalize(await page.evaluate(() => navigator.clipboard.readText()));
}
for (const slug of slugs) test(`${slug}: production HTML, console and mobile layout`, async ({ page }) => {
  const response = await page.request.get(`/developers/${slug}`);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('class="seo-prose"');
  expect(html).toContain("Clear input and Reset clear the pasted input; options remain selected.");
  await open(page, slug);
  await expect(page.locator("h1")).toHaveCount(1);
});
for (const [slug, input, fragment] of [
  ["jwt-generator", '{"sub":"controls"}', Buffer.from('{"sub":"controls"}').toString("base64url")],
  ["esm-commonjs-converter", "export const x=1;", 'Object.defineProperty(exports, "x"'],
  ["quoted-printable-encoder", "café", "caf=C3=A9"],
]) test(`${slug}: upload, copy, download, clear and reset`, async ({ page }, info) => {
  await open(page, slug);
  await page.locator('input[type="file"]').setInputFiles({ name: "controls.txt", mimeType: "text/plain", buffer: Buffer.from(input) });
  await expect(output(page)).toContainText(fragment);
  await expect(page.locator("textarea")).toHaveValue(input);
  const expected = normalize(await output(page).textContent() ?? "");
  expect(await copied(page)).toBe(expected);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download", exact: true }).click()]);
  const path = info.outputPath(slug + ".txt");
  await download.saveAs(path);
  expect(normalize(await readFile(path, "utf8"))).toBe(expected);
  await page.screenshot({ path: info.outputPath(slug + "-375.png"), fullPage: true });
  await page.getByRole("button", { name: "Clear input", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
  await fill(page, input);
  await expect(output(page)).toContainText(fragment);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
});

test("Markdown preview and exported HTML cannot execute markup or request input URLs", async ({ page, context }, info) => {
  const leaked: string[] = [];
  context.on("request", r => { if (r.url().includes("RACIRA_B1_")) leaked.push(r.url()); });
  await context.route("**/*RACIRA_B1_*", route => route.fulfill({ status: 200, body: "blocked test endpoint" }));
  await open(page, "markdown-previewer");
  const input = '# Safe heading\n\n**Bold text**\n\n![image label](https://example.invalid/RACIRA_B1_image)\n\n[link label](https://example.invalid/RACIRA_B1_link)\n\n'
    + '<img src="https://example.invalid/RACIRA_B1_raw" onerror="globalThis.__RACIRA_B1_MARKUP=true">'
    + '<svg onload="globalThis.__RACIRA_B1_MARKUP=true"><image href="https://example.invalid/RACIRA_B1_svg"/></svg>'
    + '<iframe src="https://example.invalid/RACIRA_B1_frame"></iframe>'
    + '<style>@import "https://example.invalid/RACIRA_B1_style";</style>'
    + '<script>globalThis.__RACIRA_B1_MARKUP=true</script>\n\n'
    + '[unsafe](javascript:globalThis.__RACIRA_B1_MARKUP=true)';
  await fill(page, input);
  await expect(page.getByRole("heading", { name: "Safe heading", exact: true })).toBeVisible();
  const html = await copied(page);
  expect(html).toContain("<h1>Safe heading</h1>");
  expect(html).toContain("<strong>Bold text</strong>");
  const active = await page.evaluate(html => {
    const d = new DOMParser().parseFromString(html, "text/html");
    return { resources: d.querySelectorAll("[src],[srcset],[href],[style],script,svg,math,iframe,object,embed,link,meta,form,video,audio,source").length,
      handlers: [...d.querySelectorAll("*")].flatMap(el => [...el.attributes].filter(a => a.name.startsWith("on"))).length };
  }, html);
  expect(active).toEqual({ resources: 0, handlers: 0 });
  expect(await page.evaluate(() => (globalThis as Record<string, unknown>).__RACIRA_B1_MARKUP)).toBeUndefined();
  await page.screenshot({ path: info.outputPath("markdown-previewer-375.png"), fullPage: true });
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download", exact: true }).click()]);
  const file = info.outputPath("markdown-export.html");
  await download.saveAs(file);
  expect(normalize(await readFile(file, "utf8"))).toBe(html);
  const replay = await context.newPage();
  await replay.setContent(html);
  await expect(replay.getByRole("heading", { name: "Safe heading" })).toBeVisible();
  expect(await replay.evaluate(() => (globalThis as Record<string, unknown>).__RACIRA_B1_MARKUP)).toBeUndefined();
  await replay.waitForTimeout(300);
  expect(leaked).toEqual([]);
  await replay.close();
  await page.getByRole("button", { name: "Clear input", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
});
test("Markdown upload, large headings and safe task-list rendering", async ({ page }) => {
  await open(page, "markdown-previewer");
  await page.locator('input[type="file"]').setInputFiles({ name: "sample.md", mimeType: "text/markdown", buffer: Buffer.from("# Uploaded\n\n- [x] complete") });
  await expect(page.getByRole("heading", { name: "Uploaded", exact: true })).toBeVisible();
  await expect(page.locator('input[type="checkbox"]').last()).toBeDisabled();
  await fill(page, "# Large heading\n\n".repeat(1000));
  await expect(page.getByRole("heading", { name: "Large heading", exact: true })).toHaveCount(1000);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
});
test("JS object literals convert, but functions and expression requests are rejected", async ({ page, context }, info) => {
  const leaked: string[] = [];
  context.on("request", r => { if (r.url().includes("RACIRA_B1_")) leaked.push(r.url()); });
  await context.route("**/*RACIRA_B1_*", route => route.fulfill({ status: 200, body: "blocked" }));
  await open(page, "js-object-to-json");
  const expected = '{\n  "name": "Ada",\n  "active": true\n}';
  await fill(page, "{name:'Ada',active:true,}");
  await expect(output(page)).toHaveText(expected);
  expect(await copied(page)).toBe(expected);
  await page.screenshot({ path: info.outputPath("js-object-to-json-375.png"), fullPage: true });
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download", exact: true }).click()]);
  const file = info.outputPath("object.json"); await download.saveAs(file);
  expect(await readFile(file, "utf8")).toBe(expected);
  for (const value of ['({a:(globalThis.__RACIRA_B1_OBJECT=true)})', '{a:()=>1}', '{a:fetch("https://example.invalid/RACIRA_B1_object")}', '{a:1+2}', ""]) {
    await fill(page, value);
    await expect(output(page)).toContainText("Only JSON5 object or array literals");
  }
  expect(await page.evaluate(() => (globalThis as Record<string, unknown>).__RACIRA_B1_OBJECT)).toBeUndefined();
  expect(leaked).toEqual([]);
  const data = { rows: Array.from({ length: 2000 }, (_, id) => ({ id })) };
  await page.locator('input[type="file"]').setInputFiles({ name: "large.json5", mimeType: "text/plain", buffer: Buffer.from(JSON.stringify(data)) });
  await expect(output(page)).toHaveText(JSON.stringify(data, null, 2));
  await page.getByRole("button", { name: "Clear input", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
  await fill(page, "{name:'Ada',active:true,}");
  await expect(output(page)).toHaveText(expected);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
});
test("JWT UI exactly matches Node HMAC for normal, Unicode, empty and large payloads", async ({ page }) => {
  await open(page, "jwt-generator");
  for (const [input, secret] of [['{"sub":"ada"}', "secret"], ['{"name":"नमस्ते 😀"}', "密钥🔑"], ["", "secret"], [JSON.stringify({ text: "é😀".repeat(15000) }), "large-key"]]) {
    await page.locator('input:not([type="file"])').first().fill(secret);
    await fill(page, input);
    const header = Buffer.from('{"alg":"HS256","typ":"JWT"}').toString("base64url");
    const payload = Buffer.from(JSON.stringify(input ? JSON.parse(input) : {})).toString("base64url");
    const signature = createHmac("sha256", secret).update(header + "." + payload).digest("base64url");
    await expect(output(page)).toHaveText(header + "." + payload + "." + signature);
  }
  await fill(page, "null"); await expect(output(page)).toHaveText("Payload must be a JSON object");
  await select(page, 0, "none"); await fill(page, "");
  await expect(output(page)).toHaveText("eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.e30.");
});
test("module UI returns parseable code, rejects unsupported constructs and never executes input", async ({ page, context }) => {
  const leaked: string[] = [];
  context.on("request", r => { if (r.url().includes("RACIRA_B1_")) leaked.push(r.url()); });
  await context.route("**/*RACIRA_B1_*", route => route.fulfill({ status: 200, body: "blocked" }));
  await open(page, "esm-commonjs-converter");
  await fill(page, "export const x = 1; export function add(a,b){return a+b;}");
  await expect(output(page)).toContainText('Object.defineProperty(exports, "x"');
  parse(await output(page).textContent() ?? "", { ecmaVersion: "latest", sourceType: "script" });
  await fill(page, 'fetch("https://example.invalid/RACIRA_B1_module"); export const x=1;');
  await expect(output(page)).toContainText("fetch(");
  expect(leaked).toEqual([]);
  await fill(page, "export let x=1;"); await expect(output(page)).toContainText("Unsupported module syntax");
  await select(page, 0, "CommonJS → ESM");
  await fill(page, 'const {readFile:read}=require("node:fs"); module.exports=read;');
  await expect(output(page)).toContainText("createRequire");
  parse(await output(page).textContent() ?? "", { ecmaVersion: "latest", sourceType: "module" });
  await fill(page, "if(true) module.exports=1;"); await expect(output(page)).toContainText("Unsupported module syntax");
  await select(page, 0, "ESM → CommonJS");
  await fill(page, Array.from({ length: 1000 }, (_, i) => `export const item${i}=${i};`).join("\n"));
  await expect(output(page)).toContainText("const item999=999;");
  parse(await output(page).textContent() ?? "", { ecmaVersion: "latest", sourceType: "script" });
});
test("quoted-printable UI decodes UTF-8/lowercase and wraps large encoded text", async ({ page }) => {
  await open(page, "quoted-printable-encoder");
  await fill(page, "café"); await expect(output(page)).toHaveText("caf=C3=A9");
  await fill(page, "é😀".repeat(2000));
  await expect(output(page)).toContainText("=C3=A9");
  const encoded = await output(page).textContent() ?? "";
  expect(encoded.split(/\r?\n/).every(line => line.length <= 76)).toBe(true);
  await select(page, 0, "Decode");
  await fill(page, "caf=c3=a9"); await expect(output(page)).toHaveText("café");
  await fill(page, "hello=\r\nworld"); await expect(output(page)).toHaveText("helloworld");
  await fill(page, "=FF"); await expect(output(page)).toHaveText("Decoded bytes are not valid UTF-8 text");
  await fill(page, "="); await expect(output(page)).toContainText("Invalid quoted-printable escape");
  await fill(page, ""); await expect(page.locator("textarea")).toHaveValue("");
});
test("all five tools keep valid input out of requests, URLs and analytics", async ({ page, context }) => {
  const leaked: string[] = [];
  context.on("request", r => {
    if ((r.url() + (r.postData() ?? "")).includes("RACIRA_B1_PRIVATE")) leaked.push(r.url());
  });
  for (const slug of slugs) {
    await open(page, slug);
    const marker = "RACIRA_B1_PRIVATE_" + slug.replaceAll("-", "_");
    const value = slug === "jwt-generator" || slug === "js-object-to-json" ? JSON.stringify({ text: marker })
      : slug === "esm-commonjs-converter" ? `export const text=${JSON.stringify(marker)};` : marker;
    await fill(page, value);
    if (slug === "markdown-previewer") await expect(page.locator(".racira-page-container.pt-3 p").filter({ hasText: marker })).toHaveCount(1);
    else await expect(output(page)).not.toBeEmpty();
    await page.waitForTimeout(300);
    expect(page.url()).not.toContain("RACIRA_B1_PRIVATE");
  }
  expect(leaked).toEqual([]);
});
