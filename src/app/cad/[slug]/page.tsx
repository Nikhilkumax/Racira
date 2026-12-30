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
    const title = `${category.title} — ${CAD_SITE.copyrightName}`;
    const description = `Explore free CAD tools for ${category.title} directly in your browser.`;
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
    return {
      title,
      description: tool.description,
      alternates: {
        canonical: `/cad/${tool.slug}`,
      },
      openGraph: {
        title,
        description: tool.description,
        url: `/cad/${tool.slug}`,
        type: "website",
      },
      twitter: {
        card: "summary",
        title,
        description: tool.description,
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
const CATEGORY_INTROS: Record<string, string> = {
  "2d-drafting":
    "2D Drafting tools on Racira cover the core geometry, layout, and scaling tasks needed before and during technical drawing production. Use the 2D CAD Sketch Tool to draft lines, rectangles, circles, and polylines on a calibrated 10 mm snap grid and export true-scale DXF (with $INSUNITS in millimetres), SVG, or PNG files calibrated to physical dimensions. Build accurate graphical rulers with the Scale Bar Tool across 1:X, inch-to-foot, or factor modes with DXF SOLID, SVG, PNG, and PDF output ready for AutoCAD, LibreCAD, or print sheets. Compare over 140 international sheet standards—including ISO A/B/C, ANSI/US, ARCH, JIS B, and traditional imperial formats—with the Scale Paper Tool to calculate exact enlargement or reduction percentages. Plan construction grids and minor snap subdivisions ahead of drafting with the CAD Grid Planner so ordinate dimensions stay consistent across sheets. Every tool runs locally in your browser with zero file uploads, no signup, and no account requirements.",
  "measurement-and-geometry":
    "Measurement & Geometry tools provide exact browser-based calculations for 2D coordinates, curves, polygons, tolerances, and feature callouts. Compute straight-line distances, axis deltas, and bearings with Distance Calculator (2D), or find closed-polygon area, perimeter, and shoelace winding direction with Area Calculator (polygon). Derive arc length, chord, sagitta, and sector area from radius and angle in Arc Length Calculator, and convert seamlessly across micrometres, millimetres, centimetres, metres, inches, and feet in CAD Unit Converter. Switch between Cartesian (X, Y) and polar (r, θ) coordinates with quadrant checks in Coordinate Input Tool. For mechanical inspection and fit analysis, evaluate worst-case and RSS linear stacks in Tolerance Stack-Up Analyzer, compute diametral true position pass or fail in True Position Calculator, and format standard hole and slot callouts in Hole & Slot Dimensioner. All calculations execute instantaneously in client-side JavaScript with zero server round-trips, so your proprietary part dimensions and inspection data never leave your device.",
  "cnc-and-fabrication":
    "CNC & Fabrication tools help machinists, programmers, and shop engineers verify cutting parameters locally in the browser before posting G-code or stepping up to the machine. Chip Load Calculator computes chip load per tooth (fz) from programmed feed rate, spindle RPM, and flute count, alongside material removal rate (MRR) from radial engagement (ae) and axial depth of cut (ap). It checks your programmed feed against typical carbide end-mill ranges across common cutter diameters (3 mm, 6 mm, 10 mm, and 12 mm) and materials including aluminium, steel, stainless steel, and plastic—flagging conservative feeds that risk rubbing or excessive chip loads that risk tool breakage. You can also adjust parameters in real time to balance surface finish, cycle time, and tool life across roughing and finishing passes on three-axis mills and CNC routers. Because every calculation runs client-side with no account, no logging, and no server upload, you can validate proprietary job parameters right at the workstation or CAM desk.",
  "cad-utilities":
    "CAD Utilities streamline the administrative, scaling, and documentation deliverables that accompany every engineering drawing set. Scale Factor Calculator converts between drawn length and real-world length to output exact scale factors, 1:X architect ratios, and full-size percentages for both reduction and enlargement details across metric and imperial units. Drawing Title Block Generator composes an ISO 7200-style title block from company, drawing number, revision date, scale, sheet count, units, and material metadata with a live preview and one-click plain-text copy for CAD text entities or PDM notes. Parts List (BOM) Builder lets you assemble an editable bill of materials with automatic item numbering, total quantity tracking, and properly quoted CSV export compatible with Excel and purchasing workflows. Whether you are preparing a single-sheet shop drawing, checking a vendor print scale, or assembling a multi-sheet engineering release package, every utility runs privately in your browser with zero data transmitted, stored, uploaded, or logged.",
};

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
            {CATEGORY_INTROS[category.key] && (
              <p
                data-testid="subcategory-intro"
                className="text-sm leading-relaxed text-muted-foreground max-w-3xl mx-auto text-left"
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
