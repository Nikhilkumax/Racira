import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { publicCadCategories, publicCadTools, TOOLS_BY_SLUG, findCategoryForTool, CAD_SITE, type Category, type Tool } from "@/domains/cad/registry";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import { isHeldBack } from "@/lib/tools/indexability";
import { CadFooter } from "@/domains/cad/components/CadFooter";
import { CadAdvertisement } from "@/domains/cad/components/CadAdvertisement";
import { SubcategoryCard } from "@/components/shared/SubcategoryCard";
import { inferIcon } from "@/components/shared/icon-map";
import Header from "@/components/Header";
import ToolPageHeader from "@/components/tools/shared/ToolPageHeader";
import { SketchToolClient } from "@/domains/cad/components/tools/sketch-tool-client";
import { EASY_TOOL_COMPONENTS } from "@/domains/cad/components/tools/easy/registry";
import { MEDIUM_TOOL_COMPONENTS } from "@/domains/cad/components/tools/medium/registry";
import { getToolSeo } from "@/domains/cad/registry/tool-seo";
import { publicCadDescriptions } from "@/domains/cad/registry/public-guides";
import SeoContent from "@/domains/cad/components/SeoContent";

type PageProps = {
  params: Promise<{ slug: string }>;
};

// ==========================================
// METADATA
// ==========================================
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  // 1. Check Category
  const category = publicCadCategories.find((c) => c.key === slug);
  if (category) {
    const title = `${category.title} — ${CAD_SITE.copyrightName}`;
    const description = CATEGORY_INTROS[slug];
    return {
      title,
      description,
      alternates: {
        canonical: `/cad/${slug}`,
      },
      openGraph: {
        title,
        description,
        url: `/cad/${slug}`,
        type: "website",
      },
      twitter: {
        card: "summary",
        title,
        description,
      },
    };
  }

  // 2. Check Tool
  const tool = TOOLS_BY_SLUG.get(slug);
  if (tool && isLiveTool(tool, "cad") && TOOL_COMPONENTS[slug]) {
    const title = `${tool.name} — ${CAD_SITE.copyrightName}`;
    const description = publicCadDescriptions[slug];
    return {
      title,
      description,
      alternates: {
        canonical: `/cad/${tool.slug}`,
      },
      openGraph: {
        title,
        description,
        url: `/cad/${tool.slug}`,
        type: "website",
      },
      twitter: {
        card: "summary",
        title,
        description,
      },
      ...(isHeldBack("cad", tool.slug) ? { robots: { index: false, follow: true } } : {}),
    };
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
const CATEGORY_INTROS: Record<string, string> = {
  "2d-drafting": "Sketch lines and curves on a calibrated grid, plan major and minor intersections, compare sheet sizes, or build a ruler for a scaled drawing. Check the sheet’s printable area before choosing an export size.",
  "measurement-and-geometry": "Work from known points, radii and measured deviations. The calculators cover distance, coordinates, area and linear tolerances. Use the drawing’s units and datum conventions when comparing a result.",
  "cnc-and-fabrication": "Calculate programmed feed per tooth and estimate material removal rate from your cutter engagement. Compare the output with the toolmaker’s data for the cutter and operation you intend to run.",
  "cad-utilities": "Derive a drawing scale from two measured lengths, draft the identification text for a drawing sheet, or build and copy a parts list. Recheck drawing identifiers and item quantities before release.",
};

function CategoryView({ category }: { category: Category }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName="CAD" />
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex flex-wrap items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/cad" className="hover:text-foreground transition-colors">CAD</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{category.title}</span>
          </nav>
        </div>

        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
              {category.title}
            </h1>
            <p className="mb-6 text-base text-muted-foreground">
              {category.tools.length} {category.tools.length === 1 ? "tool" : "tools"}
            </p>
            {CATEGORY_INTROS[category.key] && (
              <p
                data-testid="subcategory-intro"
                className="text-sm leading-relaxed text-muted-foreground text-left"
              >
                {CATEGORY_INTROS[category.key]}
              </p>
            )}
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
      <CadFooter />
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
  const adPath = seo && isLiveTool(tool, "cad") && !isHeldBack("cad", tool.slug) ? `/cad/${tool.slug}` : undefined;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName="CAD" />
      <main className="flex-1" data-advertising-path={adPath}>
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
          {adPath && <CadAdvertisement />}
        </div>
      </main>
      <CadFooter />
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

  notFound();
}
