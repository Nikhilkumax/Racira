"use client";

import { CategorySearch } from "@/components/CategorySearch";
import Header from "@/components/Header";
import Link from "next/link";
import { publicCadCategories, SEARCH_REGISTRY, totalCount, CAD_SITE } from "@/domains/cad/registry";
import { copyrightLine } from "@/lib/site-identity";
import { CategorySection } from "@/components/shared/CategorySection";

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Header mode="category" categoryName="CAD" />
      <main>
        <Hero />
        <section className="racira-page-container pb-24 space-y-16">
          {publicCadCategories.map((c) => (
            <CategorySection
              key={c.key}
              section={{ title: c.title, tools: c.tools as any }}
              basePath="/cad"
              domain="cad"
            />
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Hero() {
  return (
          <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="racira-page-container text-center">
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            Free CAD Tools —{" "}
            <span className="hero-gradient-text">Sketch, Draft & Measure</span>
          </h1>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-6">
            Draft on a precision grid with snapping and live measurements, right in your browser. No signup required.
          </p>
          <CategorySearch
            categorySlug="cad"
            placeholder={
              totalCount > 0
                ? `Search ${totalCount} CAD tool${totalCount === 1 ? "" : "s"}...`
                : "Search CAD tools..."
            }
            registry={SEARCH_REGISTRY}
          />
        </div>
      </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-muted-foreground sm:flex-row">
        <p>{copyrightLine(CAD_SITE)}</p>
        <p>No signup · Runs in your browser</p>
      </div>
    </footer>
  );
}
