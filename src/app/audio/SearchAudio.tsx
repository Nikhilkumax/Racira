"use client";

import { CategorySearch } from "@/components/CategorySearch";
import { categories } from "@/domains/audio/registry";
import { onlyLive } from "@/lib/tools/liveToolFilters";

export function SearchAudio() {
  const tools = onlyLive(categories.flatMap(cat => cat.tools), "audio");
  const totalCount = tools.length;

  return (
    <CategorySearch
      categorySlug="audio"
      align="start"
      maxResults={totalCount}
      placeholder={totalCount > 0 ? `Search ${totalCount} audio tools...` : "Search audio tools..."}
      registry={tools.map(t => ({ ...t, isBuilt: true, href: `/audio/${t.slug}` }))}
    />
  );
}
