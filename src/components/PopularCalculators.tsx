"use client";

import { useRelatedCalculators } from "@/domains/calculator/loading/related-calculators-context";

// Keep calculator call sites unchanged. The generator reads their literal
// exclusions so the server selects the exact same eight related cards.
const PopularCalculators = (_props: { exclude?: string; currentSlug?: string }) => {
  return useRelatedCalculators();
};

export default PopularCalculators;
