"use client";

import { CategorySearch } from "@/components/CategorySearch";
import Header from "@/components/Header";
import { publicCadCategories, SEARCH_REGISTRY, totalCount } from "@/domains/cad/registry";
import { CadFooter } from "@/domains/cad/components/CadFooter";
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
        <section className="racira-page-container seo-prose pb-16">
          <h2>Choose a tool for your drawing task</h2>
          <p>Start with 2D Drafting to lay out geometry or prepare a graphic scale. Use Measurement &amp; Geometry when you have coordinates or dimensions and need a check against a drawing. Each tool has a worked example you can reproduce before entering job data.</p>
          <p>For machining, use the programmed feed and the cutter manufacturer’s reference values. For drawing handoff, use CAD Utilities to assemble a title block or a bill of materials, then check the result against your release template.</p>
          <p>The CAD widgets process drawing geometry, dimensions and table entries locally. Loading the pages and their assets still makes ordinary site requests. The privacy policy explains how site traffic and optional advertising are handled.</p>
        </section>
      </main>
      <CadFooter />
    </div>
  );
}

function Hero() {
  return (
          <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="racira-page-container">
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            Free CAD Tools —{" "}
            <span className="hero-gradient-text">Sketch, Draft & Measure</span>
          </h1>
          <p className="mb-6 text-base text-muted-foreground">
            Explore {totalCount} tools for sketching, measuring geometry, planning print scales, checking machining calculations, and preparing drawing records.
          </p>
          <CategorySearch
            align="start"
            trackQuery={false}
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
