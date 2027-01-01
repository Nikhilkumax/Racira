import { isDeveloperAllowed } from "@/domains/developers/allowlist";
import { isCalculatorAllowed } from "@/domains/calculator/allowlist";
import { LIVE_CALCULATORS, calculatorCategorySlug, hasCalculatorCategoryPage } from "@/domains/calculator/scope";
import { categories as developerCategories, categorySlug } from "@/domains/developers/registry";
import { isAudioAllowed } from "@/domains/audio/allowlist";
import { categories as audioCategories } from "@/domains/audio/registry";
import { isWritingAllowed } from "@/domains/writing/allowlist";
import { publicWritingCategories } from "@/domains/writing/registry";
import { isColorAllowed } from "@/domains/colors/allowlist";
import { publicColorCategories } from "@/domains/colors/registry";
import { isCadAllowed } from "@/domains/cad/allowlist";
import { publicCadCategories } from "@/domains/cad/registry";
import { toSlug } from "@/lib/utils/slug";
import { isRetiredPath } from "./retiredRoutes";

const publicDeveloperCategories = new Set(developerCategories.map(categorySlug));
const publicAudioCategories = new Set(audioCategories.map(({ name }) => toSlug(name)));
const publicWritingCategorySlugs = new Set(publicWritingCategories.map(({ name }) => toSlug(name)));
const publicColorCategorySlugs = new Set(publicColorCategories.map(({ slug }) => slug));
const publicCadCategorySlugs = new Set(publicCadCategories.map(({ key }) => key));
const publicCalculatorCategorySlugs = new Set(LIVE_CALCULATORS
  .map(({ category }) => category)
  .filter(hasCalculatorCategoryPage)
  .map(calculatorCategorySlug));

export function isPublicCadPath(segments: string[]): boolean {
  const [, slug] = segments;
  if (segments.length === 1) return true;
  if (slug === "gdt") return segments.length <= 3;
  return segments.length === 2 && (isCadAllowed(slug) || publicCadCategorySlugs.has(slug));
}

export function stripHiddenToolLinks(html: string): string {
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (anchor, attributes, label) => {
    const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);
    if (!href) return anchor;

    let url: URL;
    let segments: string[];
    try {
      url = new URL(href[1] ?? href[2] ?? href[3], "https://racira.com");
      segments = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    } catch {
      return anchor;
    }

    if (!["racira.com", "www.racira.com"].includes(url.hostname)) return anchor;
    if (isRetiredPath(url.pathname)) return label;
    if (segments.length === 1) return anchor;
    const [domain, slug] = segments;
    if (domain === "calculator") {
      return segments.length === 2 && (isCalculatorAllowed(slug) || publicCalculatorCategorySlugs.has(slug))
        ? anchor : label;
    }
    if (domain === "developers") {
      return segments.length === 2 && (isDeveloperAllowed(slug) || publicDeveloperCategories.has(slug))
        ? anchor : label;
    }
    if (domain === "audio") {
      return segments.length === 2 && (isAudioAllowed(slug) || publicAudioCategories.has(slug))
        ? anchor : label;
    }
    if (domain === "writing") {
      return segments.length === 2 && (isWritingAllowed(slug) || publicWritingCategorySlugs.has(slug))
        ? anchor : label;
    }
    if (domain === "colors") {
      return segments.length === 2 && (isColorAllowed(slug) || publicColorCategorySlugs.has(slug))
        ? anchor : label;
    }
    if (domain === "cad") return isPublicCadPath(segments) ? anchor : label;
    return anchor;
  });
}
