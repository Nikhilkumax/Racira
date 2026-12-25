import { NextResponse } from "next/server";
import { calculatorRegistry } from "@/domains/calculator/registry";
import { canonicalSlug } from "@/domains/calculator/canonicalSlugs";
import { isLiveTool } from "@/lib/tools/liveToolFilters";

export const dynamic = "force-static";

export async function GET() {
  const seen = new Set<string>();
  const items = calculatorRegistry
    .filter((c) => isLiveTool(c, "calculator"))
    .map((c) => {
      const slug = canonicalSlug(c.slug);
      return {
        slug,
        href: `/calculator/${slug}`,
        name: c.name,
        description: c.description,
        category: c.category,
        subcategory: c.subcategory,
      };
    })
    .filter((item) => {
      if (seen.has(item.slug)) return false;
      seen.add(item.slug);
      return true;
    });

  return NextResponse.json(items);
}
