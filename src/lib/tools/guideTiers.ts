import guideTiersData from "./guide-tiers.json";

/** Guide prose word count below which thin calculator pages are hidden (410), unless total body words >= 400. */
export const HIDE_BELOW = 100;

/** Guide prose word count below which calculator pages are held back (200 with noindex, follow; excluded from sitemaps and ads). */
export const HOLDBACK_BELOW = 200;

/** Total main-body word threshold that rescues thin-guide reference/table calculators (< 100 guide words) from hiding into holdback instead. */
export const EXCEPTION_TOTAL_WORDS_MIN = 400;

export type GuideTier = "hidden" | "holdback" | "indexed";

interface GuideTiersSnapshot {
  thresholds: {
    hideBelow: number;
    holdbackBelow: number;
    exceptionTotalWordsMin?: number;
  };
  measuredAt: string;
  hidden: Record<string, string[]>;
  holdback: Record<string, string[]>;
}

const snapshot = guideTiersData as GuideTiersSnapshot;

const tierHiddenMap: Record<string, Set<string>> = {};
for (const [domain, slugs] of Object.entries(snapshot.hidden || {})) {
  if (Array.isArray(slugs)) tierHiddenMap[domain] = new Set(slugs);
}

const tierHoldbackMap: Record<string, Set<string>> = {};
for (const [domain, slugs] of Object.entries(snapshot.holdback || {})) {
  if (Array.isArray(slugs)) tierHoldbackMap[domain] = new Set(slugs);
}

/**
 * Classifies a tool page into hidden / holdback / indexed based on measured guide
 * words and total body words.
 */
export function classifyGuideTier(guideWords: number, totalWords: number): GuideTier {
  if (guideWords < HIDE_BELOW) {
    return totalWords >= EXCEPTION_TOTAL_WORDS_MIN ? "holdback" : "hidden";
  }
  if (guideWords < HOLDBACK_BELOW) {
    return "holdback";
  }
  return "indexed";
}

/** Returns true if a slug is marked hidden in the committed guide-tiers snapshot. */
export function isTierHidden(domain: string, slug: string): boolean {
  return tierHiddenMap[domain]?.has(slug) ?? false;
}

/** Returns true if a slug is marked held-back in the committed guide-tiers snapshot. */
export function isTierHeldBack(domain: string, slug: string): boolean {
  return tierHoldbackMap[domain]?.has(slug) ?? false;
}

/** Returns the raw committed snapshot for diagnostics and sitemap validation. */
export function getGuideTiersSnapshot(): GuideTiersSnapshot {
  return snapshot;
}
