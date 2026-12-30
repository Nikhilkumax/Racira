import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  for (const path of ["/privacy-policy", "/terms-of-service", "/disclaimer", "/not-a-page"]) assert.equal(isAdvertisingRoute(path), false);
});

test("meta mode uses server metadata and exits before any ad/CMP loader", () => {
  const layout=readFileSync("src/app/layout.tsx", "utf8");
  assert.match(layout, /NEXT_PUBLIC_ADSENSE_VERIFY === "meta" \? \{ other: \{ "google-adsense-account": "ca-pub-2583149493013973"/);
  const client=readFileSync("src/components/AdSenseVerification.tsx", "utf8");
  assert(client.indexOf('if (mode === "meta") return;') < client.indexOf('const cmp = document.createElement("script")'));
  assert.match(client, /mode !== "snippet" \|\| process\.env\.NEXT_PUBLIC_GOOGLE_CMP_ENABLED !== "true"/);
});
