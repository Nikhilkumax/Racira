import { calculatorRegistry } from "@/domains/calculator/registry";
import { isAliasSlug } from "@/domains/calculator/canonicalSlugs";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import { CALCULATOR_STUB_SLUGS } from "@/lib/tools/calculatorStubSlugs";
import { toSlug } from "@/lib/utils/slug";

const STUB_SET = new Set<string>(CALCULATOR_STUB_SLUGS);

/** Single flag to toggle the subcategory hierarchy across /calculator. */
export const SHOW_SUBCATEGORIES = false;

/** Minimum visible calculators required for a category to have its own page. */
export const MIN_CATEGORY_TOOLS = 3;

const CATEGORY_LABELS: Record<string, string> = {
  FINANCE: "Finance",
  BUSINESS: "Business",
  HEALTH: "Health",
  MATH: "Math",
  SCIENCE: "Science",
  ENGINEERING: "Engineering",
  TECHNOLOGY: "Technology",
  ENVIRONMENT: "Environment",
  EVERYDAY_LIFE: "Everyday Life",
  TRANSPORTATION: "Transportation",
  CONSTRUCTION: "Construction",
  EDUCATION: "Education",
};

export function formatCalculatorCategory(category: string): string {
  return CATEGORY_LABELS[category.toUpperCase()] || category;
}

export function calculatorCategorySlug(category: string): string {
  return toSlug(formatCalculatorCategory(category));
}

export function calculatorSlugKey(tool: { slug?: string; name: string }): string {
  return tool.slug || toSlug(tool.name);
}

/**
 * Single source of truth for genuinely-live, non-stub, non-alias calculators
 * across the live manifest, category/subcategory pages, and sitemaps.
 */
export const LIVE_CALCULATORS = (() => {
  const seen = new Set<string>();
  return calculatorRegistry.filter((t) => {
    const key = calculatorSlugKey(t as any);
    if (!isLiveTool(t, "calculator")) return false;
    if (STUB_SET.has(key)) return false;
    if (isAliasSlug(key)) return false;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();

export function getLiveCalculatorsForCategory(category: string) {
  const upper = category.toUpperCase();
  return LIVE_CALCULATORS.filter(
    (t) => ((t as any).category || "").toUpperCase() === upper
  );
}

export function hasCalculatorCategoryPage(category: string): boolean {
  return getLiveCalculatorsForCategory(category).length >= MIN_CATEGORY_TOOLS;
}

export function getLiveCalculatorsForSubcategory(
  category: string,
  subcategoryName: string
) {
  const upper = category.toUpperCase();
  return LIVE_CALCULATORS.filter(
    (t) =>
      ((t as any).category || "").toUpperCase() === upper &&
      ((t as any).subcategory || "General") === subcategoryName
  );
}
