import assert from "node:assert/strict";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { middleware, _setManifestForTesting, _setAliasesForTesting } from "../src/middleware";
import { RETIRED_CATEGORY_SLUGS, isRetiredHref, isRetiredPath } from "../src/lib/tools/retiredRoutes";
import { PUBLIC_CATEGORY_SLUGS } from "../src/lib/tools/publicCategories";
import { stripHiddenToolLinks } from "../src/lib/tools/public-links";
import { pickRelatedTools } from "../src/lib/tools/soonRelated";
import { sitemapSources } from "../src/lib/sitemap/sitemapSources";
import { retiredRegistryPaths } from "./retired-route-inventory";
import { RelatedToolsCard } from "../src/domains/finance/blog/related-tools-card";
import { getCrossDomainCanonical } from "../src/lib/tools/indexability";
import canonicalData from "../src/lib/tools/crossDomainCanonical.json";

async function main() {
  // tsx uses the project's JSX-preserve setting; Next supplies this transform
  // during builds, while this standalone SSR check supplies the classic runtime.
  Object.assign(globalThis, { React });
  const paths = retiredRegistryPaths();
  for (const path of paths) {
    const response = await middleware(new NextRequest(`https://racira.com${path}`));
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("location"), null, path);
    assert.equal(response.headers.get("x-middleware-next"), null, path);
  }
  for (const manifest of [null, {}]) {
    _setManifestForTesting(manifest);
    _setAliasesForTesting(Object.fromEntries(RETIRED_CATEGORY_SLUGS.map(domain => [domain, { old: "new" }])));
    for (const domain of RETIRED_CATEGORY_SLUGS) {
      for (const path of [`/${domain}`, `/${domain}/`, `/${domain}/old`, `/${domain}/deep/nested?test=1`, `/${domain.toUpperCase()}`, `/%${domain.charCodeAt(0).toString(16)}${domain.slice(1)}/encoded`, `/${domain}/%ZZ`]) {
        const response = await middleware(new NextRequest(`https://racira.com${path}`));
        assert.equal(response.status, 404, `fail-closed: ${path}`);
        assert.equal(response.headers.get("location"), null);
        assert.match(response.headers.get("content-type") || "", /text\/html/);
        assert.doesNotMatch(await response.text(), /googlesyndication|rel="canonical"|application\/ld\+json|Coming Soon/i);
      }
    }
  }
  _setManifestForTesting(undefined);
  _setAliasesForTesting(undefined);
  for (const domain of RETIRED_CATEGORY_SLUGS) {
    assert(!PUBLIC_CATEGORY_SLUGS.some(slug => slug === (domain as string)));
    for (const href of [`/${domain}`, `/${domain}/tool?x=1#test`, `https://racira.com/${domain}`, `https://www.racira.com/${domain}/nested`, `//racira.com/${domain}`]) {
      assert(isRetiredHref(href), href);
      assert.equal(stripHiddenToolLinks(`<a href="${href}">Keep the label</a>`), "Keep the label");
    }
    assert(!isRetiredHref(`https://example.com/${domain}`));
    assert(!isRetiredPath(`/${domain}-other`));
    assert.deepEqual(pickRelatedTools([{ slug: "tool", name: "Tool" }], { currentSlug: "other", basePath: `/${domain}`, isLive: () => true }), { live: [], soon: [] });
    const tools = [{ href: `/${domain}`, title: "Retired item", description: "" }, { href: "/calculator", title: "Calculator", description: "" }];
    const relatedHtml = renderToStaticMarkup(createElement(RelatedToolsCard, { tools }));
    assert.doesNotMatch(relatedHtml, /Retired item/);
    assert.match(relatedHtml, /href="\/calculator"/);
    assert.equal(renderToStaticMarkup(createElement(RelatedToolsCard, { tools: tools.slice(0, 1) })), "");
    const map = canonicalData as Record<string, { canonicalDomain: string; nonCanonicalDomains: string[] }>;
    map["__retired_route_test__"] = { canonicalDomain: domain, nonCanonicalDomains: ["calculator"] };
    try { assert.equal(getCrossDomainCanonical("__retired_route_test__"), undefined); }
    finally { delete map["__retired_route_test__"]; }
  }
  for (const source of sitemapSources) {
    assert(!isRetiredPath(`/${source.key}`), source.key);
    for (const category of source.getCategorySlugs()) {
      for (const entry of source.getEntriesForCategory(category)) assert(!isRetiredHref(entry.loc), entry.loc);
    }
  }
  const { default: config } = await import("../next.config.mjs");
  for (const redirect of await config.redirects!()) {
    assert(!isRetiredHref(redirect.destination), `retired redirect target: ${redirect.destination}`);
  }
  console.log(`PASS: ${paths.length} retired registry/legacy URLs, fail-closed variants, aliases, content links, related links, public categories, sitemaps and redirect targets.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
