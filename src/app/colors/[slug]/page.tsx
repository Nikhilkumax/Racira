import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { TOOLS_BY_SLUG, publicColorCategories, publicColorTools } from "@/domains/colors/registry";
import { COLORS_ALLOWLIST, isColorAllowed, isShowHiddenColorToolsEnabled } from "@/domains/colors/allowlist";
import { COLORS_SITE } from "@/domains/colors/site";
import { CATEGORY_META } from "@/domains/colors/registry/types";
import { getCrossDomainCanonical, isHeldBack } from "@/lib/tools/indexability";
import { isColorHeld } from "@/domains/colors/hold";
import { SubcategoryCard } from "@/components/shared/SubcategoryCard";
import ToolPageHeader from "@/components/tools/shared/ToolPageHeader";
import SeoContent from "@/components/shared/SeoContent";
import { RelatedTools } from "@/domains/colors/components/related-tools";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function findRouteTool(slug: string) {
  if (!isColorAllowed(slug) && !isShowHiddenColorToolsEnabled()) return undefined;
  const tool = TOOLS_BY_SLUG[slug];
  return tool?.status === "live" && tool.component ? tool : undefined;
}

// ==========================================
// METADATA
// ==========================================
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  // 1. Check Category
  const category = publicColorCategories.find((entry) => entry.slug === slug);
  
  if (category) {
    return {
      title: `${category.label} — ${COLORS_SITE.copyrightName}`,
      description: `Explore free color tools for ${category.label} directly in your browser.`,
      alternates: {
        canonical: `/colors/${slug}`,
      },
    };
  }

  // 2. Check Tool
  const tool = findRouteTool(slug);
  if (tool) {
    if (!isColorAllowed(slug)) {
      return { title: tool.name, description: tool.description, robots: { index: false, follow: false } };
    }
    // Cross-domain duplicate: css-filter-generator has its canonical in /developers.
    const crossEntry = getCrossDomainCanonical(tool.slug);
    const isNonCanonical = crossEntry && crossEntry.nonCanonicalDomains.includes("colors");
    const canonicalHref = isNonCanonical
      ? `/${crossEntry.canonicalDomain}/${tool.slug}`
      : `/colors/${tool.slug}`;
    return {
      title: `${tool.name} — ${COLORS_SITE.copyrightName}`,
      description: tool.description,
      alternates: {
        canonical: canonicalHref,
      },
      ...(isHeldBack("colors", tool.slug) ? { robots: { index: false, follow: true } } : {}),
    };
  }

  return { title: "Not Found — Racira" };
}

export async function generateStaticParams() {
  return [...publicColorCategories, ...publicColorTools].map(({ slug }) => ({ slug }));
}

// ==========================================
// VIEWS
// ==========================================
function CategoryView({ category }: { category: (typeof publicColorCategories)[number] }) {
  const { label, tools } = category;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/colors" className="hover:text-foreground transition-colors">Colors</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{label}</span>
          </nav>
        </div>

        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container text-center">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
              {label}
            </h1>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-6">
              Explore free browser-based tools for {label}.
            </p>
          </div>
        </section>

        <div className="racira-page-container pb-16 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <SubcategoryCard
                  key={tool.slug}
                  title={tool.name}
                  icon={Icon}
                  count={0}
                  basePath={`/colors/${tool.slug}`}
                  label="tool"
                />
              );
            })}
          </div>
        </div>
      </main>
      <footer className="border-t border-border py-8 mt-16">
        <div className="racira-page-container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {COLORS_SITE.copyrightName} — Free browser tools for color workflows.
        </div>
      </footer>
    </div>
  );
}

function ToolView({ tool }: { tool: NonNullable<ReturnType<typeof findRouteTool>> }) {
  const meta = CATEGORY_META[tool.category];
  const category = publicColorCategories.find(({ key }) => key === tool.category);
  const Cmp = tool.component;
  if (!Cmp) return notFound();
  const noAds = isColorHeld(tool.slug) || !isColorAllowed(tool.slug) || isHeldBack("colors", tool.slug);

  return (
    <div className={`min-h-screen bg-background flex flex-col${isColorAllowed(tool.slug) ? " colors-live-tool" : ""}`} data-no-ads={noAds ? "true" : undefined}>
      <main className="flex-1">
        <ToolPageHeader
          breadcrumbItems={[
            { label: "Home", href: "/" },
            { label: "Colors", href: "/colors" },
            { label: meta.label, href: category ? `/colors/${category.slug}` : null },
            { label: tool.name, href: null },
          ]}
          title={tool.name}
        />
        <div className="racira-page-container pb-16">
          <div className="colors-tool-card rounded-xl border border-border bg-card p-4 sm:p-6 min-h-[400px]">
            <Cmp />
          </div>
          {/* Related tools — a separate full-width row, not part of the SEO block. */}
          <RelatedTools currentSlug={tool.slug} category={tool.category} />
          {/* Editorial SEO block — full container width, unboxed, only when authored. */}
          {tool.seo && (
            <SeoContent
              seo={tool.seo}
              toolName={tool.name}
              linkableToolSlugs={COLORS_ALLOWLIST}
              includeStructuredData={isColorAllowed(tool.slug)}
            />
          )}
        </div>
      </main>
      <footer className="border-t border-border py-8 mt-16">
        <div className="racira-page-container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {COLORS_SITE.copyrightName} — Free browser tools for color workflows.
        </div>
      </footer>
    </div>
  );
}

// ==========================================
// POLYMORPHIC ENTRY POINT
// ==========================================
export default async function PolymorphicPage({ params }: PageProps) {
  const { slug } = await params;

  // 1. Is it a category with live tools?
  const category = publicColorCategories.find((entry) => entry.slug === slug);
  
  if (category) {
    return <CategoryView category={category} />;
  }

  // 2. Is it a genuinely-live tool?
  const tool = findRouteTool(slug);
  if (tool) {
    return <ToolView tool={tool} />;
  }

  // 3. Not found
  notFound();
}
