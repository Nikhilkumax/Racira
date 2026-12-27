import { TOOLS } from "../src/domains/colors/registry";
import { TOOLS as META_TOOLS } from "../src/domains/colors/registry/registry-meta";
import { CATEGORY_META } from "../src/domains/colors/registry/types";
import { isLiveTool } from "../src/lib/tools/liveToolFilters";
import { isHeldBack, getCrossDomainCanonical } from "../src/lib/tools/indexability";
import { sitemapSources } from "../src/lib/sitemap/sitemapSources";
import * as fs from "fs";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function seoWordCount(seo: any): number {
  if (!seo) return 0;
  const texts: string[] = [];
  if (seo.intro) texts.push(seo.intro);
  if (seo.content) texts.push(seo.content);
  if (seo.whenToUse) texts.push(seo.whenToUse);
  if (Array.isArray(seo.howTo)) {
    for (const h of seo.howTo) {
      if (typeof h === "string") texts.push(h);
      else if (h?.step) texts.push(h.step);
    }
  }
  if (Array.isArray(seo.faqs)) {
    for (const f of seo.faqs) {
      if (f.q) texts.push(f.q);
      if (f.a) texts.push(f.a);
      if (f.question) texts.push(f.question);
      if (f.answer) texts.push(f.answer);
    }
  }
  // Strip {{slug|label}} markup to just label
  const clean = texts.join(" ").replace(/\{\{[^|{}]+\|([^{}]+)\}\}/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
  return countWords(clean);
}

const slugCounts = new Map<string, number>();
for (const t of TOOLS) {
  slugCounts.set(t.slug, (slugCounts.get(t.slug) || 0) + 1);
}
const dupSlugs = [...slugCounts.entries()].filter(([, c]) => c > 1);

const liveTools = TOOLS.filter(t => isLiveTool(t, "colors"));
const statusLive = TOOLS.filter(t => t.status === "live");
const statusSoon = TOOLS.filter(t => t.status !== "live");

// Compare registry.ts vs registry-meta.ts
const regSlugs = new Set(TOOLS.map(t => t.slug));
const metaSlugs = new Set(META_TOOLS.map(t => t.slug));
const inRegNotMeta = [...regSlugs].filter(s => !metaSlugs.has(s));
const inMetaNotReg = [...metaSlugs].filter(s => !regSlugs.has(s));

// Sitemap check
const colorsSitemap = sitemapSources.find(s => s.key === "colors");
const sitemapUrls = new Set<string>();
if (colorsSitemap) {
  for (const catSlug of colorsSitemap.getCategorySlugs()) {
    for (const entry of colorsSitemap.getEntriesForCategory(catSlug)) {
      sitemapUrls.add(entry.loc);
    }
  }
}

const missingFromSitemap = liveTools
  .filter(t => !sitemapUrls.has(`https://racira.com/colors/${t.slug}`))
  .map(t => t.slug);

// Component sharing / near-duplicate analysis
const compMap = new Map<any, string[]>();
for (const t of TOOLS) {
  const list = compMap.get(t.component) || [];
  list.push(t.slug);
  compMap.set(t.component, list);
}
const sharedComps = [...compMap.entries()]
  .filter(([, slugs]) => slugs.length > 1)
  .map(([comp, slugs]) => ({ compName: comp?.name || "(anonymous/factory)", slugs }));

// SEO word counts
const seoStats = TOOLS.map((t, idx) => ({
  idx: idx + 1,
  slug: t.slug,
  name: t.name,
  category: t.category,
  status: t.status,
  isLive: isLiveTool(t, "colors"),
  hasComponent: Boolean(t.component),
  compName: t.component?.name || "(anon)",
  hasSeo: Boolean(t.seo),
  wordCount: seoWordCount(t.seo),
  inSitemap: sitemapUrls.has(`https://racira.com/colors/${t.slug}`),
  crossDomain: getCrossDomainCanonical("colors", t.slug),
  heldBack: isHeldBack("colors", t.slug),
}));

const thinSeo = seoStats.filter(s => s.wordCount < 300);
const noSeo = seoStats.filter(s => !s.hasSeo);
const minWc = Math.min(...seoStats.map(s => s.wordCount));
const maxWc = Math.max(...seoStats.map(s => s.wordCount));
const avgWc = Math.round(seoStats.reduce((a, b) => a + b.wordCount, 0) / seoStats.length);

// Check duplicate intros/content across tools
const introMap = new Map<string, string[]>();
for (const t of TOOLS) {
  if (t.seo?.intro) {
    const list = introMap.get(t.seo.intro) || [];
    list.push(t.slug);
    introMap.set(t.seo.intro, list);
  }
}
const dupIntros = [...introMap.entries()].filter(([, s]) => s.length > 1);

const summary = {
  totalRegistered: TOOLS.length,
  statusLive: statusLive.length,
  statusSoon: statusSoon.length,
  isLiveToolCount: liveTools.length,
  dupSlugs,
  inRegNotMetaCount: inRegNotMeta.length,
  inRegNotMeta,
  inMetaNotReg,
  sitemapUrlCount: sitemapUrls.size,
  missingFromSitemap,
  sharedComponentsCount: sharedComps.length,
  sharedComponentsTotalTools: sharedComps.reduce((a, b) => a + b.slugs.length, 0),
  sharedComps,
  noSeoCount: noSeo.length,
  thinSeoCount: thinSeo.length,
  thinSeoSlugs: thinSeo.map(s => ({ slug: s.slug, wordCount: s.wordCount })),
  minWc,
  maxWc,
  avgWc,
  dupIntrosCount: dupIntros.length,
  categories: Object.keys(CATEGORY_META),
};

fs.writeFileSync("audit-tmp/inventory.json", JSON.stringify({ summary, tools: seoStats }, null, 2));
console.log(JSON.stringify({
  totalRegistered: summary.totalRegistered,
  statusLive: summary.statusLive,
  statusSoon: summary.statusSoon,
  isLiveToolCount: summary.isLiveToolCount,
  dupSlugs: summary.dupSlugs,
  inRegNotMetaCount: summary.inRegNotMetaCount,
  inMetaNotReg: summary.inMetaNotReg,
  sitemapUrlCount: summary.sitemapUrlCount,
  missingFromSitemap: summary.missingFromSitemap,
  sharedComponentsCount: summary.sharedComponentsCount,
  sharedComponentsTotalTools: summary.sharedComponentsTotalTools,
  noSeoCount: summary.noSeoCount,
  thinSeoCount: summary.thinSeoCount,
  thinSeoSlugs: summary.thinSeoSlugs,
  minWc,
  maxWc,
  avgWc,
  dupIntrosCount: summary.dupIntrosCount,
}, null, 2));
