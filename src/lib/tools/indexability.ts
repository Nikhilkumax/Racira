import holdbackData from "./holdback.json";
import crossDomainCanonical from "./crossDomainCanonical.json";
import { isLiveTool } from "./liveToolFilters";
import { isPublicCategory } from "./publicCategories";
import { isTierHeldBack } from "./guideTiers";
import { isAliasSlug } from "@/domains/calculator/canonicalSlugs";
import { isDeveloperAllowed } from "@/domains/developers/allowlist";
import { isAudioAllowed } from "@/domains/audio/allowlist";
import { isColorAllowed } from "@/domains/colors/allowlist";
import { isCadAllowed } from "@/domains/cad/allowlist";
import { isColorHeld } from "@/domains/colors/hold";
import { isRetiredPath } from "./retiredRoutes";

const holdbackMap: Record<string, Set<string>> = {};
for (const [domain, slugs] of Object.entries(
  holdbackData as Record<string, string[]>
)) {
  if (Array.isArray(slugs)) {
    holdbackMap[domain] = new Set(slugs);
  }
}

const crossDomainMap = crossDomainCanonical as Record<
  string,
  { canonicalDomain: string; nonCanonicalDomains: string[] }
>;

export function getCrossDomainCanonical(slug: string) {
  const entry = crossDomainMap[slug];
  if (entry && isRetiredPath(`/${entry.canonicalDomain}`)) return undefined;
  if (entry?.canonicalDomain === "developers" && !isDeveloperAllowed(slug)) return undefined;
  if (entry?.canonicalDomain === "audio" && !isAudioAllowed(slug)) return undefined;
  if (entry?.canonicalDomain === "colors" && !isColorAllowed(slug)) return undefined;
  if (entry?.canonicalDomain === "cad" && !isCadAllowed(slug)) return undefined;
  return entry;
}

/**
 * Returns true if the tool slug in the given domain is temporarily held back
 * from search indexing, sitemaps, and ad serving. Held-back tools remain live
 * and accessible in grids, search, and counters.
 */
export function isHeldBack(domain: string, slug: string): boolean {
  return Boolean(holdbackMap[domain]?.has(slug) || isTierHeldBack(domain, slug));
}

/**
 * Returns true when a tool page is eligible to display ads.
 * Requires: live tool, public domain, not an alias or cross-domain duplicate,
 * and not on the holdback list.
 */
// All future ad components must call isAdEligible(tool, domain) before rendering ads.
export function isAdEligible(
  tool: { status?: string; slug?: string; component?: unknown } | undefined | null,
  domain: string
): boolean {
  if (!tool || !tool.slug) return false;
  if (!isLiveTool(tool, domain)) return false;
  if (!isPublicCategory(domain)) return false;
  if (domain === "calculator" && isAliasSlug(tool.slug)) return false;
  if (domain === "colors" && isColorHeld(tool.slug)) return false;
  const crossEntry = getCrossDomainCanonical(tool.slug);
  if (crossEntry && crossEntry.nonCanonicalDomains.includes(domain)) return false;
  if (isHeldBack(domain, tool.slug)) return false;
  return true;
}
