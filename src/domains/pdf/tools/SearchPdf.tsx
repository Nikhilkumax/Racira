"use client";

import { CategorySearch } from "@/components/CategorySearch";
import { LIVE_PDF_TOOLS, SEARCH_REGISTRY } from "@/domains/pdf/registry/tools";

export function SearchPdf() {
  const totalCount = LIVE_PDF_TOOLS.length;

  return (
    <CategorySearch 
      categorySlug="pdf" 
      placeholder={totalCount > 0 ? `Search ${totalCount} PDF tools...` : "Search PDF tools..."} 
      registry={SEARCH_REGISTRY}
    />
  );
}
