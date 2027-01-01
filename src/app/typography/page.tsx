import { CategorySearch } from "@/components/CategorySearch";
import Link from "next/link";
import Header from "@/components/Header";
import { categories, SEARCH_REGISTRY } from "@/domains/typography/registry";
import { onlyLive } from "@/lib/tools/liveToolFilters";
import { TYPOGRAPHY_SITE } from "@/domains/typography/site";

const LIVE_TYPO_COUNT = onlyLive(categories.flatMap((c) => c.tools), "typography").length;
const LIVE_CATEGORIES = categories
  .map((c) => ({ ...c, tools: onlyLive(c.tools, "typography") }))
  .filter((c) => c.tools.length > 0);
import { SiteFooter } from "@/components/typography/site-header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: TYPOGRAPHY_SITE.title,
  description: "Explore 25 free typography tools for comparing fonts, building type scales, checking readability and contrast, and generating CSS.",
  alternates: {
    canonical: "/typography",
  },
  openGraph: {
    title: TYPOGRAPHY_SITE.title,
    description: "Free font tools in your browser. No signup.",
  },
};

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header mode="category" categoryName={TYPOGRAPHY_SITE.shortName} />
      <main data-advertising-path="/typography">
        <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
          <div className="racira-page-container">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
              Free Font Tools —{" "}
              <span className="hero-gradient-text">Preview, Pair & Scale</span>
            </h1>
            <p className="text-base text-muted-foreground mb-6">
              Compare fonts, build type scales, and generate CSS with {LIVE_TYPO_COUNT} free typography tools.
            </p>
            <CategorySearch align="start" trackQuery={false} categorySlug="typography" placeholder={LIVE_TYPO_COUNT > 0 ? `Search ${LIVE_TYPO_COUNT} font tool${LIVE_TYPO_COUNT === 1 ? "" : "s"}...` : "Search font tools..."} registry={SEARCH_REGISTRY} />
          </div>
        </section>

        <section id="tools" className="racira-page-container pb-16 space-y-14">
          {LIVE_CATEGORIES.map((cat) => (
            <div key={cat.name}>
              <div className="mb-5 flex items-baseline justify-between">
                <h2 className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  {cat.name}
                </h2>
                <span className="text-xs text-muted-foreground">{cat.tools.length} tool{cat.tools.length === 1 ? "" : "s"}</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cat.tools.map((tool) => {
                  const Icon = (tool as any).icon as React.ComponentType<{ className?: string }>;
                  return (
                    <Link
                      key={tool.slug}
                      href={`/typography/${tool.slug}`}
                      className="tool-card group hover:-translate-y-[3px] hover:border-primary/40 hover:shadow-[0_8px_24px_hsl(var(--ring)/0.1)] relative"
                    >
                      <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold text-foreground leading-snug">{tool.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{tool.desc}</p>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
