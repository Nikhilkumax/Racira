import type { CategorySlug } from "@/data/tools";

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
  return (PUBLIC_CATEGORY_SLUGS as readonly string[]).includes(slug);
}

/**
 * Returns true when a domain's pages should be indexed by search engines.
 * Hidden categories (photo, 3d, games, design, seo, etc.) are live but not
 * yet public — their pages must emit robots: noindex to avoid polluting search.
 */
export function isIndexableDomain(domain: string): boolean {
  return isPublicCategory(domain);
}
