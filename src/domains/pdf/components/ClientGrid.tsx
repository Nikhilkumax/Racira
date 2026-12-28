"use client";

import { LIVE_PDF_SUBCATEGORIES, LIVE_PDF_TOOLS } from "@/domains/pdf/registry/tools";
import { CategorySection } from "@/components/shared/CategorySection";
import { useMemo } from "react";

export default function ClientGrid() {
  const sections = useMemo(() => {
    return Array.from(LIVE_PDF_SUBCATEGORIES.values()).map(
      (subCategory) => ({
        title: subCategory,
        tools: LIVE_PDF_TOOLS.filter((t) => t.subCategory === subCategory),
      })
    );
  }, []);

  return (
    <section className="pb-16 space-y-14">
      <div className="racira-page-container">
        {sections.map((section) => (
          <div key={section.title} className="mb-14 last:mb-0">
            <CategorySection section={section} basePath="/pdf" domain="pdf" />
          </div>
        ))}
      </div>
    </section>
  );
}
