import { isCadAllowed } from "@/domains/cad/allowlist";
import { isTypographyAllowed } from "@/domains/typography/allowlist";
import { isCalculatorAllowed } from "@/domains/calculator/allowlist";
import manifest from "@/generated/live-manifest.json";
import { isColorHeld } from "@/domains/colors/hold";
import { isTierHeldBack } from "@/lib/tools/guideTiers";
import holdback from "@/lib/tools/holdback.json";
import { PUBLIC_CATEGORY_SLUGS } from "@/lib/tools/publicCategories";
import { ARTICLE_RESERVED_SLUGS } from "@/lib/routing/slug-rules";

// These domains identify eligible content after server-side publication checks.
export function isAdvertisingRoute(pathname: string, publishedPath?: string | null): boolean {
  if (pathname === "/") return true;
  const parts = pathname.split("/").filter(Boolean);
  const [domain, rawSlug] = parts;
  if (domain === "finance") {
    if (publishedPath !== pathname) return false;
    if (pathname === "/finance" || pathname === "/finance/topics") return true;
    const slug = parts.length === 2 ? rawSlug : parts.length === 3 && rawSlug === "topics" ? parts[2] : "";
    return Boolean(slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !(ARTICLE_RESERVED_SLUGS as readonly string[]).includes(slug));
  }
  if (domain === "cad") return publishedPath === pathname && parts.length === 2 && isCadAllowed(rawSlug);
  if (domain === "typography" && publishedPath !== pathname) return false;
  if (domain === "calculator") {
    return publishedPath === pathname && parts.length === 2 &&
      isCalculatorAllowed(rawSlug) && manifest.calculator.tools.includes(rawSlug);
  }
  const entry = (manifest as Record<string, { tools: string[]; categories: string[] }>)[domain];
  if (!entry || !(PUBLIC_CATEGORY_SLUGS as readonly string[]).includes(domain) || parts.length > 2) return false;
  if (!rawSlug) return true;
  try {
    const slug = decodeURIComponent(rawSlug);
    return (entry.categories.includes(slug) || (entry.tools.includes(slug) && (domain !== "typography" || isTypographyAllowed(slug)))) &&
      !(holdback as Record<string, string[]>)[domain]?.includes(slug) &&
      !isTierHeldBack(domain, slug) && !(domain === "colors" && isColorHeld(slug));
  } catch { return false; }
}
