import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ChevronRight } from "lucide-react";
import { publicCadCategories, publicCadTools, TOOLS_BY_SLUG, totalCount, findCategoryForTool, CAD_SITE, type Category, type Tool } from "@/domains/cad/registry";
import { isHiddenCadPreviewEnabled } from "@/domains/cad/allowlist";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import { isHeldBack } from "@/lib/tools/indexability";
import { pickRelatedTools } from "@/lib/tools/soonRelated";
import { ComingSoonToolPage } from "@/components/shared/ComingSoonToolPage";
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

function canPreviewHiddenCadTool() {
  return process.env.NODE_ENV === "development"
    && process.env.SHOW_HIDDEN_CAD_TOOLS === "true"
    && isHiddenCadPreviewEnabled(headers().get("host") ?? "");
}

// ==========================================
// METADATA
// ==========================================
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  // 1. Check Category
  const category = publicCadCategories.find((c) => c.key === slug);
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
  if (tool && isLiveTool(tool, "cad") && TOOL_COMPONENTS[slug]) {
    return {
      title: `${tool.name} — ${CAD_SITE.copyrightName}`,
      description: tool.description,
      alternates: {
        canonical: `/cad/${tool.slug}`,
      },
      ...(isHeldBack("cad", tool.slug) ? { robots: { index: false, follow: true } } : {}),
    };
  }

  if (tool && canPreviewHiddenCadTool()) {
    return { title: tool.name, robots: { index: false, follow: false } };
  }
  return { title: "Not Found — Racira" };
}

export async function generateStaticParams() {
  return [
    ...publicCadCategories.map(({ key }) => ({ slug: key })),
    ...publicCadTools.filter(({ slug }) => TOOL_COMPONENTS[slug]).map(({ slug }) => ({ slug })),
  ];
}

// ==========================================
// VIEWS
// ==========================================
function CategoryView({ category }: { category: Category }) {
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
            {category.tools.map((tool) => {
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

function ToolView({ tool }: { tool: Tool }) {
  const cat = findCategoryForTool(tool.slug);
  const publicCategory = publicCadCategories.find(({ key }) => key === cat?.key);
  const categoryHref = publicCategory ? `/cad/${publicCategory.key}` : "/cad";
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
            { label: cat?.title ?? "CAD", href: categoryHref },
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
  const category = publicCadCategories.find((c) => c.key === slug);
  if (category) {
    return <CategoryView category={category} />;
  }

  // 2. Is it a genuinely-live tool with a wired component?
  const tool = TOOLS_BY_SLUG.get(slug);
  if (tool && isLiveTool(tool, "cad") && TOOL_COMPONENTS[tool.slug]) {
    return <ToolView tool={tool} />;
  }

  // Hidden URLs can be opened directly on the local development server.
  if (tool && canPreviewHiddenCadTool()) {
    if (tool.status === "live" && TOOL_COMPONENTS[slug]) {
      return <ToolView tool={tool} />;
    }
    const cat = findCategoryForTool(slug);
    const publicCategory = publicCadCategories.find(({ key }) => key === cat?.key);
    const related = pickRelatedTools(publicCadTools, {
      currentSlug: slug,
      basePath: "/cad",
      isLive: (t) => isLiveTool(t, "cad"),
      sameGroup: (t) => findCategoryForTool(t.slug)?.key === cat?.key,
    });
    return (
      <ComingSoonToolPage
        toolName={tool.name}
        toolDescription={tool.description}
        icon={tool.icon}
        siteName={CAD_SITE.copyrightName}
        domainLabel="CAD"
        domainHref="/cad"
        categoryName={publicCategory?.title ?? "CAD"}
        categoryHref={publicCategory ? `/cad/${publicCategory.key}` : "/cad"}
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
        <p>{totalCount} tools · No signup · Runs in your browser</p>
      </div>
    </footer>
  );
}
