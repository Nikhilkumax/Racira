import type { Category } from "@/types/finance/db";

export const STANDARD_CATEGORY_GROUPS = [
  "Markets",
  "Your Money",
  "Economy & Tech",
] as const;

export interface CategoryGroup {
  label: string;
  categories: Category[];
}

function compareBySortAndName(a: Category, b: Category): number {
  const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
  if (orderDiff !== 0) return orderDiff;
  return a.name.localeCompare(b.name);
}

/**
 * Featured categories first (ordered by sort_order, then name),
 * followed by non-featured categories in the same order.
 */
export function sortCategoriesFeaturedFirst(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => {
    const featDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
    if (featDiff !== 0) return featDiff;
    return compareBySortAndName(a, b);
  });
}

/**
 * Desktop header links: up to `limit` featured visible categories,
 * backfilling any empty slots with other visible categories by sort_order, then name.
 */
export function getHeaderCategories(categories: Category[], limit = 4): Category[] {
  return sortCategoriesFeaturedFirst(categories).slice(0, limit);
}

/**
 * Groups visible categories in fixed order:
 * 1. Markets, Your Money, Economy & Tech
 * 2. Custom groups (ordered by first appearance in sort_order, then name)
 * 3. More (ungrouped)
 * Empty groups are omitted.
 */
export function groupVisibleCategories(categories: Category[]): CategoryGroup[] {
  const ordered = [...categories].sort(compareBySortAndName);
  const byGroup = new Map<string, Category[]>();
  const ungrouped: Category[] = [];

  for (const cat of ordered) {
    const group = cat.nav_group?.trim();
    if (!group) {
      ungrouped.push(cat);
      continue;
    }
    const list = byGroup.get(group);
    if (list) {
      list.push(cat);
    } else {
      byGroup.set(group, [cat]);
    }
  }

  const result: CategoryGroup[] = [];
  const seen = new Set<string>();

  for (const std of STANDARD_CATEGORY_GROUPS) {
    const list = byGroup.get(std);
    if (list && list.length > 0) {
      result.push({ label: std, categories: list });
      seen.add(std);
    }
  }

  for (const [group, list] of byGroup.entries()) {
    if (!seen.has(group) && list.length > 0) {
      result.push({ label: group, categories: list });
    }
  }

  if (ungrouped.length > 0) {
    result.push({ label: "More", categories: ungrouped });
  }

  return result;
}
