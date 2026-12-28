import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import manifest from "@/generated/live-manifest.json";
import { isHiddenPdfPreviewEnabled, isPdfAllowed } from "@/domains/pdf/allowlist";
import { LIVE_PDF_SUBCATEGORIES, LIVE_PDF_TOOLS, tools, validatePdfAllowlist } from "@/domains/pdf/registry/tools";
import { IMPLEMENTED_SLUGS } from "@/domains/pdf/registry/implementedSlugs";
import { getToolSeo } from "@/domains/pdf/registry/tool-seo";
import { PDF_SITE } from "@/domains/pdf/site";
import ToolPage from "@/domains/pdf/tools/ToolPage";

type PageProps = { params: Promise<{ slug: string }> };
const toolBySlug = new Map(tools.map(tool => [tool.slug, tool]));

function resolveTool(slug: string) {
  const tool = toolBySlug.get(slug);
  if (!tool) notFound();
  if (isPdfAllowed(slug)) return tool;
  if (
    process.env.NODE_ENV === "development" &&
    IMPLEMENTED_SLUGS.has(slug) &&
    isHiddenPdfPreviewEnabled(headers().get("host") ?? "")
  ) return tool;
  notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = LIVE_PDF_SUBCATEGORIES.get(slug);
  if (category) {
    return {
      title: `${category} — ${PDF_SITE.copyrightName}`,
      description: `Free browser-based ${category} PDF tools.`,
      alternates: { canonical: `/pdf/${slug}` },
    };
  }

  const tool = resolveTool(slug);
  return {
    title: `${tool.name} — ${PDF_SITE.copyrightName}`,
    description: tool.description,
    ...(isPdfAllowed(slug) ? { alternates: { canonical: `/pdf/${slug}` } } : {}),
  };
}

export function generateStaticParams() {
  validatePdfAllowlist();
  const { tools: manifestTools, categories } = manifest.pdf;
  if (
    manifestTools.length !== LIVE_PDF_TOOLS.length || LIVE_PDF_TOOLS.some(tool => !manifestTools.includes(tool.slug)) ||
    categories.length !== LIVE_PDF_SUBCATEGORIES.size || categories.some(slug => !LIVE_PDF_SUBCATEGORIES.has(slug)) ||
    LIVE_PDF_TOOLS.some(tool => !IMPLEMENTED_SLUGS.has(tool.slug))
  ) {
    throw new Error("PDF allow-list, implementations, and generated live manifest must agree. Regenerate the live manifest.");
  }
  return [...LIVE_PDF_SUBCATEGORIES.keys(), ...LIVE_PDF_TOOLS.map(tool => tool.slug)].map(slug => ({ slug }));
}

function SubcategoryView({ catName }: { catName: string }) {
  const catTools = LIVE_PDF_TOOLS.filter(t => t.subCategory === catName);
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/pdf" className="hover:text-foreground transition-colors">PDF</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{catName}</span>
          </nav>
        </div>
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">{catName}</h1>
            <p className="text-base text-muted-foreground">{catTools.length} free browser-based {catName} tool{catTools.length === 1 ? "" : "s"}.</p>
          </div>
        </section>
        <div className="racira-page-container pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {catTools.map(tool => {
              const Icon = tool.icon;
              return (
                <Link key={tool.slug} href={`/pdf/${tool.slug}`} className="tool-card group hover:-translate-y-[3px]">
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground leading-snug">{tool.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{tool.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default async function PolymorphicPage({ params }: PageProps) {
  const { slug } = await params;
  const category = LIVE_PDF_SUBCATEGORIES.get(slug);
  if (category) return <SubcategoryView catName={category} />;
  const tool = resolveTool(slug);
  return <ToolPage seo={getToolSeo(tool)} allowPreview={!isPdfAllowed(slug)} />;
}
