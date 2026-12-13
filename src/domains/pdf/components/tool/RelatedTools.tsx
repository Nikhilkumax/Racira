import Link from "next/link";
import { tools, type Tool } from "@/domains/pdf/registry/tools";
import { isLiveTool } from "@/lib/tools/liveToolFilters";

interface RelatedToolsProps {
  /** The current tool's slug — excluded from suggestions. */
  currentSlug: string;
  /** The current tool's subCategory — prioritised in suggestions. */
  currentCategory: string;
}

/** Maximum cards shown. */
const MAX_RELATED = 6;

const LIVE_PDF_TOOLS = tools.filter((t) => isLiveTool(t, "pdf"));
const LIVE_SUBCATEGORIES = Array.from(
  new Set(LIVE_PDF_TOOLS.map((t) => t.subCategory).filter(Boolean))
) as string[];

/**
 * "You Might Also Need" section.
 * Prioritises same-subcategory live tools, then adjacent subcategories, never the current tool.
 * Desktop: 4-col grid. Mobile: horizontal scroll (no scrollbar).
 */
const RelatedTools = ({ currentSlug, currentCategory }: RelatedToolsProps) => {
  const catIndex = LIVE_SUBCATEGORIES.indexOf(currentCategory);

  // Build ordered pool of live tools only: same subcategory first, then neighbours, then the rest.
  const pool: Tool[] = [];

  // 1) Same subCategory
  for (const t of LIVE_PDF_TOOLS) {
    if (t.subCategory === currentCategory && t.slug !== currentSlug) pool.push(t);
  }

  // 2) Adjacent subCategories (before and after)
  const neighbours: string[] = [];
  if (catIndex > 0) neighbours.push(LIVE_SUBCATEGORIES[catIndex - 1]);
  if (catIndex >= 0 && catIndex < LIVE_SUBCATEGORIES.length - 1)
    neighbours.push(LIVE_SUBCATEGORIES[catIndex + 1]);

  for (const cat of neighbours) {
    for (const t of LIVE_PDF_TOOLS) {
      if (t.subCategory === cat && t.slug !== currentSlug && !pool.includes(t))
        pool.push(t);
    }
  }

  // 3) Everything else
  for (const t of LIVE_PDF_TOOLS) {
    if (t.slug !== currentSlug && !pool.includes(t)) pool.push(t);
  }

  const related = pool.slice(0, MAX_RELATED);

  if (related.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-bold text-foreground mb-4">
        You Might Also Need
      </h2>

      {/* Mobile: horizontal scroll. Desktop: 4-col grid. */}
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {related.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.slug}
              href={`/pdf/${t.slug}`}
              className="tool-card group shrink-0 sm:shrink min-w-[220px] sm:min-w-0"
            >
              <div className="tool-card-icon">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground leading-snug">
                {t.name}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {t.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default RelatedTools;
