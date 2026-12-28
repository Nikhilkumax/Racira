/** Retired URL namespaces. Keep their implementation modules available for imports. */
export const RETIRED_CATEGORY_SLUGS = [
  "design", "video", "animator", "seo", "productivity", "3d", "image", "photo", "games",
] as const;

const retiredCategories = new Set<string>(RETIRED_CATEGORY_SLUGS);

export function isRetiredPath(pathname: string): boolean {
  let root = pathname.split("/").filter(Boolean)[0] || "";
  try {
    root = decodeURIComponent(root);
  } catch {
    // A malformed descendant must still be blocked by its category root.
  }
  return retiredCategories.has(root.split("/").filter(Boolean)[0]?.toLowerCase());
}

/** Only Racira links are subject to retirement; unrelated external sites are untouched. */
export function isRetiredHref(href: string): boolean {
  try {
    const url = new URL(href, "https://racira.com");
    return ["racira.com", "www.racira.com"].includes(url.hostname) && isRetiredPath(url.pathname);
  } catch {
    return false;
  }
}
