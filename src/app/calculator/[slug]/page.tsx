import React, { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { inferIcon } from "@/components/shared/icon-map";
import { SubcategoryCard } from "@/components/shared/SubcategoryCard";
import { 
  DollarSign, 
  Briefcase, 
  Heart, 
  Calculator, 
  Atom, 
  Settings, 
  Cpu, 
  Leaf, 
  Clock, 
  Car, 
  HardHat, 
  GraduationCap,
  ChevronRight
} from "lucide-react";
import { calculatorRegistry } from "@/domains/calculator/registry";
import { isCalculatorAllowed } from "@/domains/calculator/allowlist";
import { CalculatorAdvertisement, CalculatorGuideContent } from "@/domains/calculator/guides/CalculatorGuide";
import { getCalculatorGuide } from "@/domains/calculator/guides";
import { CALCULATOR_SITE } from "@/domains/calculator/site";
import { CATEGORY_SUMMARY } from "../summaryData";
import { toSlug } from "@/lib/utils/slug";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import {
  SHOW_SUBCATEGORIES,
  formatCalculatorCategory as formatCategory,
  getLiveCalculatorsForCategory,
  getLiveCalculatorsForSubcategory,
  hasCalculatorCategoryPage,
} from "@/domains/calculator/scope";

const fullCategoryCount = (cat: string) =>
  getLiveCalculatorsForCategory(cat).length;
const fullSubcategoryCount = (cat: string, sub: string) =>
  getLiveCalculatorsForSubcategory(cat, sub).length;
import CalculatorSkeleton from "@/domains/calculator/components/ui/CalculatorSkeleton";
import { CalculatorLoader } from "@/domains/calculator/loading/calculator-loader";
import { calculatorLoaderManifest } from "@/domains/calculator/loading/manifest.server";
import { RelatedCalculatorsProvider } from "@/domains/calculator/loading/related-calculators-context";
import PopularCalculatorCards from "@/components/PopularCalculators.server";
import SearchCalculators from "@/components/SearchCalculators";
import { ClientGrid } from "./ClientGrid";

const getCategoryIcon = (category: string) => {
  const upper = category.toUpperCase().replace(/ /g, '_');
  const icons: Record<string, any> = {
    "FINANCE": DollarSign,
    "BUSINESS": Briefcase,
    "HEALTH": Heart,
    "MATH": Calculator,
    "SCIENCE": Atom,
    "ENGINEERING": Settings,
    "TECHNOLOGY": Cpu,
    "ENVIRONMENT": Leaf,
    "EVERYDAY_LIFE": Clock,
    "TRANSPORTATION": Car,
    "CONSTRUCTION": HardHat,
    "EDUCATION": GraduationCap
  };
  return icons[upper] || Calculator;
};

interface Props {
  params: Promise<{ slug: string }>;
}

const findToolBySlug = (slug: string) => isCalculatorAllowed(slug)
  ? calculatorRegistry.find(tool => tool.slug === slug)
  : undefined;

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  
  // 1. Add category routes (only categories with a category page)
  CATEGORY_SUMMARY.forEach(c => {
    if (hasCalculatorCategoryPage(c.category)) {
      params.push({ slug: toSlug(formatCategory(c.category)) });
    }
  });

  // 2. Add subcategory routes (only when SHOW_SUBCATEGORIES is enabled)
  if (SHOW_SUBCATEGORIES) {
    CATEGORY_SUMMARY.forEach(c => {
      c.subcategories.forEach(sub => {
        if (fullSubcategoryCount(c.category, sub.name) > 0) {
          params.push({ slug: toSlug(sub.name) });
        }
      });
    });
  }

  // 3. Add up to 50 public tool routes by priorityScore; remaining
  //    calculators are rendered on-demand via dynamicParams = true.
  const seen = new Set(params.map(p => p.slug));
  const topTools = calculatorRegistry
    .filter(t => {
      return isLiveTool(t, "calculator");
    })
    .sort((a, b) => (b.priorityScore ?? 0) - (a.priorityScore ?? 0));

  let addedTools = 0;
  for (const t of topTools) {
    if (addedTools >= 50) break;
    const toolSlug = (t as any).slug || toSlug((t as any).name);
    if (!seen.has(toolSlug)) {
      seen.add(toolSlug);
      params.push({ slug: toolSlug });
      addedTools++;
    }
  }

  // Remaining public calculators render on demand.

  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  
  // Check if it's a category
  const summary = CATEGORY_SUMMARY.find(c => toSlug(formatCategory(c.category)) === resolvedParams.slug);
  if (summary) {
    if (!hasCalculatorCategoryPage(summary.category)) {
      return { title: "Not Found" };
    }
    const total = fullCategoryCount(summary.category);
    const catName = formatCategory(summary.category);
    const title = `${catName} Calculators — ${CALCULATOR_SITE.copyrightName}`;
    const description = `Browse ${total.toLocaleString()} free online ${catName.toLowerCase()} calculator${total === 1 ? "" : "s"}.`;
    const url = `https://racira.com/calculator/${resolvedParams.slug}`;
    return { title, description, alternates: { canonical: url } };
  }

  // Check if it's a subcategory
  if (SHOW_SUBCATEGORIES) {
    for (const c of CATEGORY_SUMMARY) {
      const sub = c.subcategories.find(s => toSlug(s.name) === resolvedParams.slug);
      if (sub) {
        const fullCount = fullSubcategoryCount(c.category, sub.name);
        if (fullCount === 0) {
          return { title: "Not Found" };
        }
        const title = `${sub.name} Calculators — ${CALCULATOR_SITE.copyrightName}`;
        const description = `Browse ${fullCount.toLocaleString()} free online ${sub.name.toLowerCase()} calculator${fullCount === 1 ? "" : "s"}.`;
        const url = `https://racira.com/calculator/${resolvedParams.slug}`;
        return { title, description, alternates: { canonical: url } };
      }
    }
  }

  const tool = findToolBySlug(resolvedParams.slug);

  if (tool && isLiveTool(tool, "calculator")) {
    const guide = getCalculatorGuide(resolvedParams.slug);
    return {
      title: `${tool.name} | Racira`,
      description: guide?.description ?? tool.description,
      alternates: { canonical: `https://racira.com/calculator/${resolvedParams.slug}` },
    };
  }

  return { title: "Not Found" };
}

// ==========================================
// CATEGORY VIEW
// ==========================================
function CategoryView({ summary }: { summary: any }) {
  const catName = formatCategory(summary.category);
  const catSlug = toSlug(catName);
  const Icon = getCategoryIcon(summary.category);
  const liveSubcategories = SHOW_SUBCATEGORIES
    ? summary.subcategories.filter(
        (sub: any) => fullSubcategoryCount(summary.category, sub.name) > 0
      )
    : [];
  const tools = SHOW_SUBCATEGORIES ? [] : getLiveCalculatorsForCategory(summary.category);
  const totalCount = fullCategoryCount(summary.category);

  return (
    <div className="flex flex-col">
      <div className="racira-page-container pt-3 pb-0">
        <nav aria-label="breadcrumb" className="md:hidden flex items-center mb-6">
          <Link href="/calculator" className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
            <span aria-hidden="true">←</span>Calculators
          </Link>
        </nav>
        <nav aria-label="breadcrumb" className="hidden md:flex items-center flex-wrap text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <Link href="/calculator" className="hover:text-foreground transition-colors">Calculators</Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <span className="text-foreground font-medium">{catName}</span>
        </nav>
      </div>

      <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
        <div className="racira-page-container">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 mb-6">
            <Icon className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            {catName} Calculators
          </h1>
          <p className="text-base text-muted-foreground mb-6">
            {SHOW_SUBCATEGORIES
              ? `Browse ${totalCount.toLocaleString()} calculator${totalCount === 1 ? "" : "s"} across ${liveSubcategories.length} subcategor${liveSubcategories.length === 1 ? "y" : "ies"}.`
              : `Browse ${totalCount.toLocaleString()} free online ${catName.toLowerCase()} calculator${totalCount === 1 ? "" : "s"}.`}
          </p>
          <SearchCalculators count={totalCount} category={summary.category} />
        </div>
      </section>

      <div className="racira-page-container pb-16 w-full">
        {SHOW_SUBCATEGORIES ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveSubcategories.map((sub: any) => {
              const subSlug = toSlug(sub.name);
              const SubIcon = inferIcon(sub.name, subSlug);
              return (
                <SubcategoryCard
                  key={sub.name}
                  title={sub.name}
                  icon={SubIcon}
                  count={fullSubcategoryCount(summary.category, sub.name)}
                  basePath={`/calculator/${subSlug}`}
                  label="calculators"
                />
              );
            })}
          </div>
        ) : (
          <ClientGrid
            tools={tools.map(({ icon, ...rest }) => rest)}
            subcategoryName={catName}
            slug={catSlug}
            showSearch={false}
          />
        )}
      </div>
    </div>
  );
}

// ==========================================
// SUBCATEGORY VIEW
// ==========================================
function SubcategoryView({ parentCategory, subcategory, slug }: { parentCategory: any, subcategory: any, slug: string }) {
  const categoryName = parentCategory.category;
  const formattedCategoryName = formatCategory(categoryName);
  const categorySlug = toSlug(formattedCategoryName);

  // Only genuinely-live calculators are shown in the subcategory grid (same predicate as manifest & sitemaps).
  const tools = getLiveCalculatorsForSubcategory(categoryName, subcategory.name);

  return (
    <div className="flex flex-col">
      <div className="racira-page-container pt-3 pb-0">
        <nav aria-label="breadcrumb" className="md:hidden flex items-center mb-6">
          <Link href={`/calculator/${categorySlug}`} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
            <span aria-hidden="true">←</span>{formattedCategoryName}
          </Link>
        </nav>
        <nav aria-label="breadcrumb" className="hidden md:flex items-center flex-wrap text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <Link href="/calculator" className="hover:text-foreground transition-colors">Calculators</Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <Link href={`/calculator/${categorySlug}`} className="hover:text-foreground transition-colors">
            {formattedCategoryName}
          </Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <span className="text-foreground font-medium">{subcategory.name}</span>
        </nav>
      </div>

      <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
        <div className="racira-page-container">
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            {subcategory.name} Calculators
          </h1>
          <p className="text-base text-muted-foreground mb-6">
            Explore {tools.length.toLocaleString()} professional-grade calculator{tools.length === 1 ? "" : "s"} for {subcategory.name.toLowerCase()}.
          </p>
        </div>
      </section>

      <div className="racira-page-container pb-16 w-full">
        <ClientGrid 
          tools={tools.map(({ icon, ...rest }) => rest)} 
          subcategoryName={subcategory.name} 
          slug={slug} 
        />
      </div>
    </div>
  );
}

// ==========================================
// TOOL VIEW
// ==========================================
function ToolView({ slug, tool }: { slug: string, tool: any }) {
  const summary = CATEGORY_SUMMARY.find(c => toSlug(c.category) === toSlug(tool.category || ""));
  const categoryName = summary?.category || tool.category || "";
  const formattedCategoryName = formatCategory(categoryName);
  const categorySlug = toSlug(formattedCategoryName);

  const subcategoryName = tool.subcategory || "General";
  const subcategory = summary?.subcategories?.find((s: any) => toSlug(s.name) === toSlug(subcategoryName));
  const formattedSubcategoryName = subcategory?.name || subcategoryName;
  const subcategorySlug = toSlug(formattedSubcategoryName);

  const categoryHref = hasCalculatorCategoryPage(categoryName)
    ? `/calculator/${categorySlug}`
    : `/calculator#${categorySlug}`;
  const hasSubcategoryPage = SHOW_SUBCATEGORIES &&
    Boolean(subcategory) && fullSubcategoryCount(categoryName, formattedSubcategoryName) > 0;
  const guide = getCalculatorGuide(slug);

  const componentSlug = tool.slug || slug;
  const loader = calculatorLoaderManifest[componentSlug];
  if (!loader) notFound();

  const breadcrumbItems = [
    { label: "Home",                    href: "/" },
    { label: "Calculators",             href: "/calculator" },
    { label: formattedCategoryName, href: categoryHref },
    ...(hasSubcategoryPage ? [{ label: formattedSubcategoryName, href: `/calculator/${subcategorySlug}` }] : []),
    { label: tool.name,                 href: null as string | null },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbItems.map((crumb, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": crumb.label,
      ...(crumb.href ? { "item": `https://racira.com${crumb.href}` } : {}),
    })),
  };

  const mobileBackHref = hasSubcategoryPage ? `/calculator/${subcategorySlug}` : categoryHref;
  const mobileBackLabel = hasSubcategoryPage ? formattedSubcategoryName : formattedCategoryName;

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="racira-page-container pt-3 pb-0">
        <nav aria-label="breadcrumb" className="md:hidden flex items-center mb-6">
          <Link href={mobileBackHref} className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
            <span aria-hidden="true">←</span>{mobileBackLabel}
          </Link>
        </nav>
        <nav aria-label="breadcrumb" className="hidden md:flex items-center flex-wrap text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <Link href="/calculator" className="hover:text-foreground transition-colors">Calculators</Link>
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <Link href={categoryHref} className="hover:text-foreground transition-colors">
            {formattedCategoryName}
          </Link>
          {hasSubcategoryPage && (
            <>
              <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
              <Link href={`/calculator/${subcategorySlug}`} className="hover:text-foreground transition-colors">
                {formattedSubcategoryName}
              </Link>
            </>
          )}
          <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
          <span className="text-foreground font-medium">{tool.name}</span>
        </nav>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mt-1 mb-4">{tool.name}</h1>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .tool-wrapper nav[aria-label="Breadcrumb"],
        .tool-wrapper nav[aria-label="breadcrumb"] { display: none !important; }
        .tool-wrapper h1:first-of-type { display: none !important; }
        .tool-wrapper .racira-page-container { padding-top: 0 !important; padding-bottom: 0 !important; }
        .tool-wrapper .card-calculator {
          box-shadow: 0 4px 16px -4px hsl(222 47% 11% / 0.08), 0 1px 4px hsl(222 47% 11% / 0.04) !important;
          border: 1px solid hsl(var(--border)) !important;
          padding: 1rem !important;
        }
        @media (min-width: 640px) {
          .tool-wrapper .card-calculator {
            padding: 1.25rem !important;
          }
        }
      `}} />

      <div className="tool-wrapper">
        <RelatedCalculatorsProvider related={<PopularCalculatorCards exclude={`/calculator/${componentSlug}`} {...loader.related} />}>
          <Suspense fallback={<CalculatorSkeleton />}>
            <CalculatorLoader slug={componentSlug} category={loader.category} />
          </Suspense>
        </RelatedCalculatorsProvider>
      </div>
      {guide && (
        <>
          <CalculatorGuideContent guide={guide} />
          <CalculatorAdvertisement path={`/calculator/${slug}`} />
        </>
      )}
    </div>
  );
}

// ==========================================
// POLYMORPHIC ENTRY POINT
// ==========================================
export default async function PolymorphicPage({ params }: Props) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  // 1. Is it a category?
  const summary = CATEGORY_SUMMARY.find(c => toSlug(formatCategory(c.category)) === slug);
  if (summary) {
    if (!hasCalculatorCategoryPage(summary.category)) {
      notFound();
    }
    return <CategoryView summary={summary} />;
  }

  // 2. Is it a subcategory?
  if (SHOW_SUBCATEGORIES) {
    for (const c of CATEGORY_SUMMARY) {
      const sub = c.subcategories.find(s => toSlug(s.name) === slug);
      if (sub) {
        if (fullSubcategoryCount(c.category, sub.name) === 0) {
          notFound();
        }
        return <SubcategoryView parentCategory={c} subcategory={sub} slug={slug} />;
      }
    }
  }

  const tool = findToolBySlug(slug);

  if (tool && isLiveTool(tool, "calculator")) {
    return <ToolView slug={slug} tool={tool} />;
  }

  // 4. Not found (hidden tools, aliases of hidden tools, and coming-soon URLs 404)
  notFound();
}
