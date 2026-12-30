import manifest from "@/generated/live-manifest.json";
import { isColorHeld } from "@/domains/colors/hold";
import { isTierHeldBack } from "@/lib/tools/guideTiers";
import holdback from "@/lib/tools/holdback.json";
import { PUBLIC_CATEGORY_SLUGS } from "@/lib/tools/publicCategories";
import { ARTICLE_RESERVED_SLUGS } from "@/lib/routing/slug-rules";

// Finance eligibility is emitted by server pages after their published-content
// checks. A pathname alone cannot authorize an unpublished article or empty topic.
export function isAdvertisingRoute(pathname: string, publishedFinancePath?: string | null): boolean {
  if (pathname === "/") return true;
  const parts = pathname.split("/").filter(Boolean);
  const [domain, rawSlug] = parts;
  if (domain === "finance") {
    if (publishedFinancePath !== pathname) return false;
    if (pathname === "/finance" || pathname === "/finance/topics") return true;
    const slug = parts.length === 2 ? rawSlug : parts.length === 3 && rawSlug === "topics" ? parts[2] : "";
    return Boolean(slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !(ARTICLE_RESERVED_SLUGS as readonly string[]).includes(slug));
  }
  const entry = (manifest as Record<string, { tools: string[]; categories: string[] }>)[domain];
  if (!entry || !(PUBLIC_CATEGORY_SLUGS as readonly string[]).includes(domain) || parts.length > 2) return false;
  if (!rawSlug) return true;
  try {
    const slug = decodeURIComponent(rawSlug);
    return (entry.tools.includes(slug) || entry.categories.includes(slug)) &&
      !(holdback as Record<string, string[]>)[domain]?.includes(slug) &&
      !isTierHeldBack(domain, slug) && !(domain === "colors" && isColorHeld(slug));
  } catch { return false; }
}
