import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { categories, allToolsWithComponents, findToolWithComponent } from "@/domains/typography/registry";
import { toSlug } from "@/lib/utils/slug";
import { isLiveTool, onlyLive } from "@/lib/tools/liveToolFilters";
import { isHeldBack } from "@/lib/tools/indexability";
import { inferIcon } from "@/components/shared/icon-map";
import Header from "@/components/Header";
import ToolPageHeader from "@/components/tools/shared/ToolPageHeader";
import SeoContent from "@/components/shared/SeoContent";
import { RelatedTools } from "@/domains/typography/components/related-tools";
import { FontCatalogNotice } from "@/domains/typography/components/font-catalog-notice";
import { getToolSeo } from "@/domains/typography/registry/tool-seo";
import { FONT_STYLESHEET, usesPreviewFonts } from "@/domains/typography/components/tools/fonts";
import { TYPOGRAPHY_SITE } from "@/domains/typography/site";

type PageProps = { params: Promise<{ slug: string }> };

const LIVE_TYPOGRAPHY_SLUGS = onlyLive(allToolsWithComponents, "typography").filter((tool) => tool.component).map((t) => t.slug);

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find(
    (c) => toSlug(c.name) === slug && onlyLive(c.tools, "typography").length > 0
  );
  if (category) return { title: `${category.name} — ${TYPOGRAPHY_SITE.copyrightName}`, description: `Free browser-based ${category.name} tools.`, alternates: { canonical: `/typography/${slug}` } };
  const result = findToolWithComponent(slug);
  if (result?.tool.component && isLiveTool(result.tool, "typography")) {
    return {
      title: `${result.tool.name} — ${TYPOGRAPHY_SITE.copyrightName}`,
      description: getToolSeo(slug)?.metaDescription ?? result.tool.desc,
      alternates: { canonical: `/typography/${slug}` },
      ...(isHeldBack("typography", result.tool.slug) ? { robots: { index: false, follow: true } } : {}),
    };
  }
  return { title: "Not Found — Racira" };
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  for (const cat of categories) {
    if (onlyLive(cat.tools, "typography").length > 0) {
      params.push({ slug: toSlug(cat.name) });
    }
  }
  for (const tool of allToolsWithComponents) {
    if (tool.component && isLiveTool(tool, "typography")) {
      params.push({ slug: tool.slug });
    }
  }
  return params;
}

function CategoryView({ category }: { category: typeof categories[0] }) {
  const liveTools = onlyLive(category.tools, "typography");
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName={TYPOGRAPHY_SITE.shortName} />
      <main className="flex-1 min-w-0" data-advertising-path={`/typography/${toSlug(category.name)}`}>
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex flex-wrap items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/typography" className="hover:text-foreground transition-colors">{TYPOGRAPHY_SITE.shortName}</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{category.name}</span>
          </nav>
        </div>
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">{category.name}</h1>
            <p className="text-base text-muted-foreground">{liveTools.length} browser-based {category.name} {liveTools.length === 1 ? "tool" : "tools"}.</p>
          </div>
        </section>
        <div className="racira-page-container pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {liveTools.map((tool: any) => {
              const Icon = tool.icon || inferIcon(tool.name, tool.slug);
              return (
                <Link key={tool.slug} href={`/typography/${tool.slug}`} className="tool-card group hover:-translate-y-[3px]">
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
      </main>
    </div>
  );
}

function ToolView({ tool, categoryName }: { tool: any; categoryName: string }) {
  const Cmp = tool.component;
  const seo = getToolSeo(tool.slug);
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName={TYPOGRAPHY_SITE.shortName} />
      <main className="flex-1 min-w-0" data-advertising-path={`/typography/${tool.slug}`}>
        {usesPreviewFonts(tool.slug) && <link data-typography-fonts rel="stylesheet" href={FONT_STYLESHEET} referrerPolicy="no-referrer" />}
        <ToolPageHeader
          breadcrumbItems={[
            { label: "Home", href: "/" },
            { label: TYPOGRAPHY_SITE.shortName, href: "/typography" },
            { label: categoryName, href: `/typography/${toSlug(categoryName)}` },
            { label: tool.name, href: null },
          ]}
          title={tool.name}
        />
        <div className="racira-page-container pb-16">
          <div className="min-w-0 rounded-xl border border-border bg-card p-3 [overflow-wrap:anywhere] sm:p-6 min-h-[400px]">
            {usesPreviewFonts(tool.slug) && <FontCatalogNotice />}
            {React.createElement(Cmp)}
          </div>
          {/* Related tools — a separate full-width row, not part of the SEO block. */}
          <RelatedTools currentSlug={tool.slug} category={categoryName} />
          {/* Editorial SEO block — full container width, unboxed, rendered by the
              shared component so the locked structure stays identical across
              domains. Link targets resolve against /typography. */}
          {seo && <SeoContent seo={seo} toolName={tool.name} basePath="/typography" linkableToolSlugs={LIVE_TYPOGRAPHY_SLUGS} />}
        </div>
      </main>
    </div>
  );
}

export default async function PolymorphicPage({ params }: PageProps) {
  const { slug } = await params;
  const category = categories.find(
    (c) => toSlug(c.name) === slug && onlyLive(c.tools, "typography").length > 0
  );
  if (category) return <CategoryView category={category} />;
  const result = findToolWithComponent(slug);
  if (result?.tool.component && isLiveTool(result.tool, "typography")) return <ToolView tool={result.tool} categoryName={result.category} />;

  notFound();
}
