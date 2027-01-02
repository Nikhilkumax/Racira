import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAD_ALLOWLIST } from "@/domains/cad/allowlist";
import { CALCULATOR_ALLOWLIST } from "@/domains/calculator/allowlist";
import { TYPOGRAPHY_ALLOWLIST } from "@/domains/typography/allowlist";
import { WRITING_ALLOWLIST } from "@/domains/writing/allowlist";
import { isAdvertisingRoute } from "./route-policy";

test("published Finance article and populated topic pages are eligible", () => {
  for (const path of ["/finance/the-origins-of-finance", "/finance/topics/banking", "/finance", "/finance/topics"]) {
    assert.equal(isAdvertisingRoute(path, path), true, path);
    assert.equal(isAdvertisingRoute(path), false, "server publication marker required");
    assert.equal(isAdvertisingRoute(path, "/finance/another-article"), false, "stale page marker rejected");
  }
});

test("Finance admin, legal, preview and unknown nested routes remain ad-free", () => {
  for (const path of ["/admin", "/admin/finance", "/admin/finance/posts/new", "/finance/admin", "/finance/admin/posts", "/finance/topics/admin", "/finance/%61dmin", "/finance/privacy", "/finance/about", "/finance/contact", "/finance/terms", "/finance/disclaimer", "/finance/editorial-standards", "/finance/authors/nikhil-kumar", "/finance/preview/article"]) {
    assert.equal(isAdvertisingRoute(path, path), false, path);
  }
});

test("Finance eligibility is attached only after public content checks", () => {
  const article=readFileSync("src/app/finance/[slug]/page.tsx", "utf8").split("export default async function PostPage")[1];
  assert(article.indexOf('post.status !== "published"') < article.indexOf("advertisingPath={canonicalPath}"));
  assert.match(article, /if \(!post \|\| post\.status !== "published"\) return notFound\(\)/);
  const topic=readFileSync("src/app/finance/topics/[slug]/page.tsx", "utf8");
  assert.match(topic, /if \(!category\) return notFound\(\)/);
  assert.match(topic, /advertisingPath=\{posts\.length > 0 \?/);
  const shell=readFileSync("src/domains/finance/blog/page-shell.tsx", "utf8");
  assert.match(shell, /data-advertising-path=\{advertisingPath\}/);
});

test("Developer eligibility and legal exclusions retain their contract", () => {
  assert.equal(isAdvertisingRoute("/developers/json-formatter"), true);
  assert.equal(isAdvertisingRoute("/developers/regex-tester"), false);
  for (const path of ["/about", "/contact", "/privacy-policy", "/terms-of-service", "/disclaimer", "/not-a-page", "/writing/scene-and-chapter-organizer"]) assert.equal(isAdvertisingRoute(path), false);
});

test("all 74 live Colors routes are eligible and all 184 hidden routes are excluded", () => {
  const live = [...readFileSync("src/domains/colors/allowlist.ts", "utf8").split("];")[0].matchAll(/"([a-z0-9-]+)"/g)].map(match => match[1]);
  const all = [...readFileSync("src/domains/colors/registry.ts", "utf8").matchAll(/slug: "([a-z0-9-]+)"/g)].map(match => match[1]);
  const hidden = all.filter(slug => !live.includes(slug));
  assert.equal(live.length, 74); assert.equal(hidden.length, 184);
  for (const slug of live) assert.equal(isAdvertisingRoute(`/colors/${slug}`), true, slug);
  for (const slug of hidden) assert.equal(isAdvertisingRoute(`/colors/${slug}`), false, slug);
});

test("meta mode verifies ownership on the homepage alone and exits before the ad/CMP loader", () => {
  const layout=readFileSync("src/app/layout.tsx", "utf8");
  const home=readFileSync("src/app/(home)/page.tsx", "utf8");
  assert.doesNotMatch(layout, /google-adsense-account/);
  assert.match(home, /NEXT_PUBLIC_ADSENSE_VERIFY === "meta" \? \{ other: \{ "google-adsense-account": ADSENSE_CLIENT/);
  const client=readFileSync("src/components/AdSenseVerification.tsx", "utf8");
  assert.match(client, /mode !== "snippet" \|\| process\.env\.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true"/);
  assert(client.indexOf("isAdvertisingRoute(pathname, publishedPath)") < client.indexOf('import("@/lib/advertising/google-consent")'));
});

test("CAD ads require a matching publication marker on an allowlisted tool", () => {
  for (const slug of CAD_ALLOWLIST) {
    const path = "/cad/" + slug;
    assert.equal(isAdvertisingRoute(path, path), true, path);
    assert.equal(isAdvertisingRoute(path), false, path);
    assert.equal(isAdvertisingRoute(path, "/cad"), false, path);
  }
  for (const path of ["/cad", "/cad/2d-drafting", "/cad/gdt", "/cad/floor-plan-drawer", "/cad/scale-bar-tool/missing"]) {
    assert.equal(isAdvertisingRoute(path, path), false, path);
  }
});

test("Calculator ads require a matching publication marker on an allowlisted tool", () => {
  for (const slug of CALCULATOR_ALLOWLIST) {
    const path = `/calculator/${slug}`;
    assert.equal(isAdvertisingRoute(path, path), true, path);
    assert.equal(isAdvertisingRoute(path), false, path);
    assert.equal(isAdvertisingRoute(path, "/calculator"), false, path);
  }
  for (const path of ["/calculator", "/calculator/insulin-dosage-calculator", "/calculator/pmi-calculator/missing"]) {
    assert.equal(isAdvertisingRoute(path, path), false, path);
  }
});

test("Writing index and public tools can load consent with a Writing ad slot", () => {
  assert.equal(isAdvertisingRoute("/writing"), true);
  for (const slug of WRITING_ALLOWLIST) {
    const path = `/writing/${slug}`;
    assert.equal(isAdvertisingRoute(path), true, path);
  }
  for (const path of ["/writing/scene-and-chapter-organizer", "/writing/word-count-tool/missing"]) {
    assert.equal(isAdvertisingRoute(path), false, path);
  }
});

test("Typography advertising needs a matching published page", () => {
  for (const slug of TYPOGRAPHY_ALLOWLIST) {
    const path = "/typography/" + slug;
    assert.equal(isAdvertisingRoute(path, path), true, path);
    assert.equal(isAdvertisingRoute(path), false, path);
    assert.equal(isAdvertisingRoute(path, "/typography"), false, path);
  }
  for (const path of ["/typography/font-css-generator", "/typography/not-a-tool", "/typography/font-previewer/missing", "/privacy-policy"]) {
    assert.equal(isAdvertisingRoute(path, path), false, path);
  }
});
