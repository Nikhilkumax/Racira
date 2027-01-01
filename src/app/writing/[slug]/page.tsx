import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ChevronRight } from "lucide-react";
import { publicWritingCategories, publicWritingTools, findTool, type Tool as WritingTool } from "@/domains/writing/registry";
import { WRITING_ALLOWLIST, isWritingAllowed, isHiddenWritingPreviewEnabled } from "@/domains/writing/allowlist";
import { WRITING_SITE } from "@/domains/writing/site";
import { toSlug } from "@/lib/utils/slug";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import { isHeldBack } from "@/lib/tools/indexability";
import { hasComingSoonPage } from "@/lib/tools/comingSoonPage";
import { pickRelatedTools } from "@/lib/tools/soonRelated";
import { ComingSoonToolPage } from "@/components/shared/ComingSoonToolPage";
import { inferIcon } from "@/components/shared/icon-map";
import Header from "@/components/Header";
import ToolPageHeader from "@/components/tools/shared/ToolPageHeader";
import SeoContent from "@/components/shared/SeoContent";
import { getPublicWritingSeo, RelatedTools } from "@/domains/writing/components/related-tools";
import { WRITING_TOOL_COMPONENTS } from "@/domains/writing/components/tools/registry";
import { WritingGuide } from "@/domains/writing/components/writing-guide";
import { WritingAdvertisement } from "@/domains/writing/components/writing-advertisement";

type PageProps = { params: Promise<{ slug: string }> };

/**
 * A registry `live` flag is only truthful when the slug has a component in
 * `WRITING_TOOL_COMPONENTS`. Both this page and the index page ask
 * `isLiveTool(tool, "writing")`, and the pre-push gate
 * `_scripts/writing-reconcile.mjs` fails if a live slug has no component — so a
 * live flag can never point at a 404.
 */
function hasComponent(slug: string): boolean {
  return Boolean(WRITING_TOOL_COMPONENTS[slug]);
}

function findRouteTool(slug: string) {
  if (isWritingAllowed(slug)) return findTool(slug);
  if (isHiddenWritingPreviewEnabled("localhost") && isHiddenWritingPreviewEnabled(headers().get("host") ?? "")) {
    return findTool(slug);
  }
  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const category = publicWritingCategories.find((category) => toSlug(category.name) === slug);
  if (category) {
    return {
      title: `${category.name} — ${WRITING_SITE.copyrightName}`,
      description: `Free browser-based ${category.name.toLowerCase()} tools. Everything runs in your browser — no signup required.`,
      alternates: { canonical: `/writing/${slug}` },
    };
  }

  const result = findRouteTool(slug);
  if (result) {
    if (!isWritingAllowed(slug)) {
      return { title: result.tool.name, description: result.tool.description, robots: { index: false, follow: false } };
    }
    return {
      title: `${result.tool.name} — ${WRITING_SITE.copyrightName}`,
      description: result.tool.description,
      alternates: { canonical: `/writing/${slug}` },
      ...(isHeldBack("writing", result.tool.slug) ? { robots: { index: false, follow: true } } : {}),
    };
  }

  return { title: "Not Found — Racira" };
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  for (const category of publicWritingCategories) {
    const liveTools = category.tools.filter((t) => isLiveTool(t, "writing") && hasComponent(t.slug));
    if (liveTools.length === 0) continue;
    params.push({ slug: toSlug(category.name) });
    for (const tool of liveTools) {
      params.push({ slug: tool.slug });
    }
  }
  return params;
}

function CategoryView({ category }: { category: typeof publicWritingCategories[number] }) {
  const liveTools = category.tools.filter(
    (tool: WritingTool) => isLiveTool(tool, "writing") && hasComponent(tool.slug)
  );
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName="Writing" />
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex flex-wrap items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/writing" className="hover:text-foreground transition-colors">
              Writing
            </Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{category.name}</span>
          </nav>
        </div>
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">{category.name}</h1>
            <p className="text-base text-muted-foreground">
              Free browser-based {category.name.toLowerCase()} tools.
            </p>
          </div>
        </section>
        <div className="racira-page-container pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {liveTools.map((tool: WritingTool) => {
              const Icon = tool.icon || inferIcon(tool.name, tool.slug);
              return (
                <Link key={tool.slug} href={`/writing/${tool.slug}`} className="tool-card group hover:-translate-y-[3px]">
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground leading-snug">{tool.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{tool.description}</p>
                </Link>
              );
            })}
          </div>
          <WritingGuide page={toSlug(category.name)} />
          <WritingAdvertisement />
        </div>
      </main>
    </div>
  );
}

function ToolView({ tool, categoryName }: { tool: WritingTool; categoryName: string }) {
  const Component = WRITING_TOOL_COMPONENTS[tool.slug];
  // The tool definition carries its `seo` field; the authored block itself lives
  // in registry/tool-seo.ts so it never ships in a client bundle.
  const published = isWritingAllowed(tool.slug);
  const seo = published ? getPublicWritingSeo(tool.slug, categoryName) : undefined;
  const categorySlug = toSlug(categoryName);
  const categoryHref = publicWritingCategories.some(({ name }) => name === categoryName)
    ? `/writing/${categorySlug}` : null;

  // Mirrors the visual breadcrumb below, four levels deep, on flat URLs.
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Writing", item: "/writing" },
      { "@type": "ListItem", position: 3, name: categoryName, item: `/writing/${categorySlug}` },
      { "@type": "ListItem", position: 4, name: tool.name, item: `/writing/${tool.slug}` },
    ],
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: `/writing/${tool.slug}`,
    description: tool.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {published && <script
        type="application/ld+json"
        id="writing-tool-breadcrumb-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />}
      {published && <script
        type="application/ld+json"
        id="writing-tool-software-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />}
      <Header mode="category" categoryName="Writing" />
      <main className="flex-1">
        <ToolPageHeader
          breadcrumbItems={[
            { label: "Home", href: "/" },
            { label: "Writing", href: "/writing" },
            { label: categoryName, href: categoryHref },
            { label: tool.name, href: null },
          ]}
          title={tool.name}
        />
        <div className="racira-page-container pb-16">
          <Component />
          {/* Related tools — a separate full-width row, not part of the SEO block. */}
          <RelatedTools currentSlug={tool.slug} category={categoryName} />
          {/* Editorial SEO block — full container width, unboxed, rendered by the
              shared component so the locked structure stays identical across
              domains. Link targets resolve against /writing. */}
          {seo && <SeoContent seo={seo} toolName={tool.name} basePath="/writing" linkableToolSlugs={WRITING_ALLOWLIST} />}
          {seo && <WritingAdvertisement />}
        </div>
      </main>
    </div>
  );
}

export default async function PolymorphicPage({ params }: PageProps) {
  const { slug } = await params;

  const category = publicWritingCategories.find((category) => toSlug(category.name) === slug);
  if (category) return <CategoryView category={category} />;

  const result = findRouteTool(slug);
  if (result && isLiveTool(result.tool, "writing") && hasComponent(result.tool.slug)) {
    return <ToolView tool={result.tool} categoryName={result.category} />;
  }

  // A local preview can still open the original stub.
  if (result && hasComingSoonPage(result.tool, "writing")) {
    const related = pickRelatedTools(publicWritingTools, {
      currentSlug: slug,
      basePath: "/writing",
      isLive: (t) => isLiveTool(t, "writing") && hasComponent(t.slug),
      sameGroup: (t) => t.category === result.category,
    });
    return (
      <ComingSoonToolPage
        toolName={result.tool.name}
        toolDescription={result.tool.description}
        icon={result.tool.icon}
        siteName={WRITING_SITE.copyrightName}
        domainLabel="Writing"
        domainHref="/writing"
        categoryName={result.category}
        categoryHref={publicWritingCategories.some(({ name }) => name === result.category)
          ? `/writing/${toSlug(result.category)}` : undefined}
        relatedLive={related.live}
        relatedSoon={related.soon}
      />
    );
  }

  notFound();
}
