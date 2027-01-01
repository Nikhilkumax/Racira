import { Metadata } from "next";
import Link from "next/link";
import { Search,  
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
  GraduationCap 
 } from "lucide-react";
import SearchCalculators from "@/components/SearchCalculators";
import { inferIcon } from "@/components/shared/icon-map";
import { SubcategoryCard } from "@/components/shared/SubcategoryCard";
import { CATEGORY_SUMMARY } from "./summaryData";
import { toSlug } from "@/lib/utils/slug";
import { CALCULATOR_SITE } from "@/domains/calculator/site";
import {
  LIVE_CALCULATORS,
  SHOW_SUBCATEGORIES,
  getLiveCalculatorsForCategory,
  hasCalculatorCategoryPage,
} from "@/domains/calculator/scope";
import { ClientGrid } from "./[slug]/ClientGrid";

const FULL_SCOPE = LIVE_CALCULATORS;
const FULL_SCOPE_COUNT = FULL_SCOPE.length;
// Marketing display total derived directly from live tools.
const DISPLAY_COUNT = FULL_SCOPE_COUNT.toLocaleString();
const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;
const fullCategoryCount = (cat: string) =>
  FULL_SCOPE.filter((c) => (c as any).category === cat).length;
const fullSubcategoryCount = (cat: string, sub: string) =>
  FULL_SCOPE.filter(
    (c) =>
      (c as any).category === cat && ((c as any).subcategory || "General") === sub
  ).length;

export const metadata: Metadata = {
  title: CALCULATOR_SITE.title,
  description: `${FULL_SCOPE_COUNT.toLocaleString()} free online calculators across finance, business, math, science, construction, education, and more. Fast, accurate, and free — no signup required.`,
  alternates: {
    canonical: "https://racira.com/calculator",
  },
  openGraph: {
    title: CALCULATOR_SITE.title,
  },
  twitter: {
    card: "summary",
    title: CALCULATOR_SITE.title,
  },
};

const formatCategory = (cat: string) => {
  if (cat === 'EVERYDAY_LIFE') return 'Everyday Life';
  return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
};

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

export default function Home() {
  const categoryOrder = [
    "FINANCE", "BUSINESS", "HEALTH", "MATH", "SCIENCE", 
    "ENGINEERING", "TECHNOLOGY", "ENVIRONMENT", "EVERYDAY_LIFE", 
    "TRANSPORTATION", "CONSTRUCTION", "EDUCATION"
  ];

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="racira-page-container">
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            {DISPLAY_COUNT} Free Calculators —{" "}
            <span className="hero-gradient-text">Fast, Accurate &amp; Free</span>
          </h1>
          <p className="text-base text-muted-foreground mb-6">
            Professional-grade financial, business, health, math, science, engineering, and everyday calculators. Choose a calculator by topic or search for the calculation you need.
          </p>
          <SearchCalculators count={FULL_SCOPE_COUNT} countLabel={DISPLAY_COUNT} />
        </div>
      </section>

      {/* Category Grid */}
      <div className="racira-page-container pb-4 sm:pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 justify-items-center calculator-category-grid">
          {categoryOrder.map(cat => {
            const totalCount = fullCategoryCount(cat);
            if (totalCount === 0) return null;
            const Icon = getCategoryIcon(cat);
            const catSlug = toSlug(formatCategory(cat));
            const href = hasCalculatorCategoryPage(cat) ? `/calculator/${catSlug}` : `#${catSlug}`;
            return (
              <Link
                key={cat}
                href={href}
                className="category-nav-card group calculator-category-card hover:cursor-pointer hover:shadow-md transition-all duration-200"
              >
                <div className="tool-card-icon h-14 w-14 mb-5 rounded-2xl flex items-center justify-center">
                  <Icon className="h-[30.6px] w-[30.6px] text-primary" />
                </div>
                <p className="text-[13.6px] font-bold text-foreground leading-tight text-center">{formatCategory(cat)}</p>
                <p className="text-[11.9px] text-muted-foreground mt-2">{totalCount} tool{totalCount === 1 ? "" : "s"}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* All Categories with Tools */}
      <div className="racira-page-container pb-16">
        {categoryOrder.map((cat, idx) => {
          const summary = CATEGORY_SUMMARY.find(c => c.category === cat);
          if (!summary) return null;
          const liveCount = fullCategoryCount(cat);
          if (liveCount === 0) return null;
          const catSlug = toSlug(formatCategory(cat));
          const catName = formatCategory(cat);
          const hasPage = hasCalculatorCategoryPage(cat);
          const liveSubcategories = SHOW_SUBCATEGORIES
            ? summary.subcategories.filter(sub => fullSubcategoryCount(cat, sub.name) > 0)
            : [];
          if (SHOW_SUBCATEGORIES && liveSubcategories.length === 0) return null;
          const catTools = SHOW_SUBCATEGORIES ? [] : getLiveCalculatorsForCategory(cat);

          return (
            <section
              key={cat}
              id={catSlug}
              className={`${idx > 0 ? "mt-14" : "mt-4"} scroll-mt-20`}
            >
              <h2 className="text-xl font-bold text-foreground mb-2">
                {hasPage ? (
                  <Link href={`/calculator/${catSlug}`} className="cursor-pointer">
                    {catName}
                  </Link>
                ) : (
                  catName
                )}
              </h2>
              <p className="text-sm text-muted-foreground mb-5">{plural(liveCount, "calculator")}</p>

              {SHOW_SUBCATEGORIES ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {liveSubcategories.map(sub => {
                    const subSlug = toSlug(sub.name);
                    const Icon = inferIcon(sub.name, subSlug);
                    return (
                      <SubcategoryCard
                        key={sub.name}
                        title={sub.name}
                        icon={Icon}
                        count={fullSubcategoryCount(cat, sub.name)}
                        basePath={`/calculator/${subSlug}`}
                        label="calculators"
                      />
                    );
                  })}
                </div>
              ) : (
                <ClientGrid
                  tools={catTools.map(({ icon, ...rest }) => rest)}
                  subcategoryName={catName}
                  slug={catSlug}
                  showSearch={false}
                />
              )}
            </section>
          );
        })}
      </div>

      {/* SEO Content */}
      <section className="racira-page-container pb-16 prose-finance">
        <h2>Why Use Racira Calculator?</h2>
        <p>
          Managing personal finances, tracking health metrics, solving math problems, or planning construction projects — 
          having the right tools at your fingertips makes all the difference.
          Racira Calculator provides a comprehensive suite of {DISPLAY_COUNT} free calculators designed to help you make
          informed decisions in every area of life.
        </p>
        <p>
          You can use the calculators without signing in. Our <Link href="/privacy-policy" className="underline">privacy policy</Link> explains how the site and its advertising services handle data.
        </p>

        <h2>Our Calculator Categories</h2>
        <p>
          <strong>Finance:</strong> Mortgages, loans, personal finance, investing, business and crypto.
        </p>
        <p>
          <strong>Health &amp; Fitness:</strong> Calorie estimates, body metrics and classroom health models.
        </p>
        <p>
          <strong>Math &amp; Science:</strong> Statistics, algebra, geometry, physics, and chemistry tools.
        </p>
        <p>
          <strong>Everyday Life &amp; Education:</strong> Time, dates, lifestyle conversions, and educational calculators.
        </p>
        <p>
          <strong>Construction &amp; Automobile:</strong> Vehicle costs, fuel economy and loan payments.
        </p>

        <h2>Trusted, Accurate, and Free</h2>
        <p>
          Racira Calculator is built for accuracy. Our formulas follow industry-standard methods. While our results are 
          estimates and should not replace professional advice, they provide a reliable starting point for your planning.
        </p>
      </section>
    </div>
  );
}
