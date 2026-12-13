import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { categories, allTools, TOOLS_BY_SLUG, totalCount, findCategoryForTool, CAD_SITE } from "@/domains/cad/registry";
import { toSlug } from "@/lib/utils/slug";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import { isHeldBack } from "@/lib/tools/indexability";
import { hasComingSoonPage } from "@/lib/tools/comingSoonPage";
import { buildSoonMetadata } from "@/lib/tools/soonMetadata";
import { pickRelatedTools } from "@/lib/tools/soonRelated";
import { ComingSoonToolPage } from "@/components/shared/ComingSoonToolPage";
import { INDEX_SOON_PAGES } from "@/domains/cad/indexing";
import { copyrightLine } from "@/lib/site-identity";
import { SubcategoryCard } from "@/components/shared/SubcategoryCard";
import { inferIcon } from "@/components/shared/icon-map";
import Header from "@/components/Header";
import ToolPageHeader from "@/components/tools/shared/ToolPageHeader";
import { SketchToolClient } from "@/domains/cad/components/tools/sketch-tool-client";
import { EASY_TOOL_COMPONENTS } from "@/domains/cad/components/tools/easy/registry";
import { MEDIUM_TOOL_COMPONENTS } from "@/domains/cad/components/tools/medium/registry";
import { getToolSeo } from "@/domains/cad/registry/tool-seo";
import SeoContent from "@/domains/cad/components/SeoContent";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Names repeated among this domain's upcoming tools — used to qualify labels. */
const SOON_NAME_COUNTS = (() => {
  const counts = new Map<string, number>();
  for (const tool of allTools) {
    if (tool.status === "live") continue;
    counts.set(tool.name, (counts.get(tool.name) ?? 0) + 1);
  }
  return counts;
})();

// ==========================================
// METADATA
// ==========================================
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  // 1. Check Category
  const category = categories.find(
    (c) => toSlug(c.title) === slug && c.tools.some((t) => isLiveTool(t, "cad") && Boolean(TOOL_COMPONENTS[t.slug]))
  );
  if (category) {
    return {
      title: `${category.title} — ${CAD_SITE.copyrightName}`,
      description: `Explore free CAD tools for ${category.title} directly in your browser.`,
      alternates: {
        canonical: `/cad/${slug}`,
      },
    };
  }

  // 2. Check Tool
  const tool = TOOLS_BY_SLUG.get(slug);
  if (tool) {
    // Upcoming tools keep a self-canonical and real copy; INDEX_SOON_PAGES
    // controls whether they are also indexable (domains/cad/indexing.ts).
    if (hasComingSoonPage(tool, "cad")) {
      const cat = findCategoryForTool(slug);
      return buildSoonMetadata(
        { tool, domainKey: "cad", siteName: CAD_SITE.copyrightName, categoryName: cat?.title ?? "CAD", soonNameCounts: SOON_NAME_COUNTS },
        INDEX_SOON_PAGES,
      );
    }
    return {
      title: `${tool.name} — ${CAD_SITE.copyrightName}`,
      description: tool.description,
      alternates: {
        canonical: `/cad/${tool.slug}`,
      },
      ...(isHeldBack("cad", tool.slug) ? { robots: { index: false, follow: true } } : {}),
    };
  }

  return { title: "Not Found — Racira" };
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  
  for (const cat of categories) {
    const liveTools = cat.tools.filter((t) => isLiveTool(t, "cad") && Boolean(TOOL_COMPONENTS[t.slug]));
    if (liveTools.length === 0) continue;
    params.push({ slug: toSlug(cat.title) });
    for (const tool of liveTools) {
      params.push({ slug: tool.slug });
    }
  }

  return params;
}

// ==========================================
// VIEWS
// ==========================================
function CategoryView({ category }: { category: typeof categories[0] }) {
  const liveTools = category.tools.filter((tool: any) => isLiveTool(tool, "cad") && Boolean(TOOL_COMPONENTS[tool.slug]));
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName="CAD" />
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/cad" className="hover:text-foreground transition-colors">CAD</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{category.title}</span>
          </nav>
        </div>

        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container text-center">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
              {category.title}
            </h1>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-6">
              Explore free browser-based tools for {category.title}.
            </p>
          </div>
        </section>

        <div className="racira-page-container pb-16 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveTools.map((tool: any) => {
              const Icon = tool.icon || inferIcon(tool.name, tool.slug);
              return (
                <SubcategoryCard
                  key={tool.slug}
                  title={tool.name}
                  icon={Icon}
                  count={0}
                  basePath={`/cad/${tool.slug}`}
                  label="tool"
                />
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ==========================================
// TOOL VIEW
// ==========================================

// A registry "live" flag is only truthful if the slug has a wired component
// here — same guarantee the developers domain enforces via its component
// registry. Adding a tool to ACTIVE_SLUGS without a component below would
// 404 instead of silently rendering nothing.
const TOOL_COMPONENTS: Record<string, React.ComponentType> = {
  "2d-cad-sketch-tool": SketchToolClient,
  ...EASY_TOOL_COMPONENTS,
  ...MEDIUM_TOOL_COMPONENTS,
};

function ToolView({ tool }: { tool: (typeof categories)[number]["tools"][number] }) {
  const cat = findCategoryForTool(tool.slug);
  const Component = TOOL_COMPONENTS[tool.slug];
  const seo = getToolSeo(tool.slug);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName="CAD" />
      <main className="flex-1">
        <ToolPageHeader
          breadcrumbItems={[
            { label: "Home", href: "/" },
            { label: "CAD", href: "/cad" },
            { label: cat?.title ?? "CAD", href: cat ? `/cad/${toSlug(cat.title)}` : "/cad" },
            { label: tool.name, href: null },
          ]}
          title={tool.name}
        />
        <div className="racira-page-container pb-16">
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
            <Component />
          </div>
          {seo && <SeoContent seo={seo} />}
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ==========================================
// POLYMORPHIC ENTRY POINT
// ==========================================
export default async function PolymorphicPage({ params }: PageProps) {
  const { slug } = await params;

  // 1. Is it a category with live tools?
  const category = categories.find(
    (c) => toSlug(c.title) === slug && c.tools.some((t) => isLiveTool(t, "cad") && Boolean(TOOL_COMPONENTS[t.slug]))
  );
  if (category) {
    return <CategoryView category={category} />;
  }

  // 2. Is it a genuinely-live tool with a wired component?
  const tool = TOOLS_BY_SLUG.get(slug);
  if (tool && isLiveTool(tool, "cad") && TOOL_COMPONENTS[tool.slug]) {
    return <ToolView tool={tool} />;
  }

  // 3. Upcoming tools render a Coming Soon page instead of 404ing.
  if (tool && hasComingSoonPage(tool, "cad")) {
    const cat = findCategoryForTool(slug);
    const catName = cat?.title ?? "CAD";
    const related = pickRelatedTools(allTools, {
      currentSlug: slug,
      basePath: "/cad",
      isLive: (t) => isLiveTool(t, "cad"),
      sameGroup: (t) => findCategoryForTool(t.slug)?.title === catName,
    });
    return (
      <ComingSoonToolPage
        toolName={tool.name}
        toolDescription={tool.description}
        icon={tool.icon}
        siteName={CAD_SITE.copyrightName}
        domainLabel="CAD"
        domainHref="/cad"
        categoryName={catName}
        categoryHref={`/cad/${toSlug(catName)}`}
        relatedLive={related.live}
        relatedSoon={related.soon}
      />
    );
  }

  // 4. Not found
  notFound();
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card/40 mt-auto">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-muted-foreground sm:flex-row">
        <p>{copyrightLine(CAD_SITE)}</p>
        <p>{totalCount}+ tools · No signup · Runs in your browser</p>
      </div>
    </footer>
  );
}
