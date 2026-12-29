import type { CategorySlug } from "@/data/tools";
import { isRetiredPath } from "./retiredRoutes";
import { ROOT_RESERVED_SLUGS } from "@/lib/routing/slug-rules";

/**
 * The authoritative list of categories currently public and visible on Racira.
 * Hidden categories (in development / unready) are omitted from public navigation,
 * category grids, and footer listings.
 */
export const PUBLIC_CATEGORY_SLUGS: readonly CategorySlug[] = [
  "calculator",
  "developers",
  "finance",
  "colors",
  "audio",
  "writing",
  "typography",
  "pdf",
  "cad",
  "voice",
] as const;

for (const slug of PUBLIC_CATEGORY_SLUGS) {
  if ((ROOT_RESERVED_SLUGS as readonly string[]).includes(slug) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid or reserved root category: ${slug}`);
  }
}

/**
 * Public categories that do not use a tool registry (e.g., voice uses its own
 * catalog; finance is an editorial/blog category). Excluded from registry-based
 * live-tool validation in `scripts/generate-live-manifest.ts`.
 */
export const NON_REGISTRY_PUBLIC_CATEGORIES: readonly CategorySlug[] = [
  "voice",
  "finance",
] as const;

export function isPublicCategory(slug: string): boolean {
  return !isRetiredPath(`/${slug}`) && (PUBLIC_CATEGORY_SLUGS as readonly string[]).includes(slug);
}

/**
 * Returns true when a domain's pages should be indexed by search engines.
 * Retired categories return 404; only public categories may be indexed.
 */
export function isIndexableDomain(domain: string): boolean {
  return isPublicCategory(domain);
}
