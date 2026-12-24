import fs from "fs";
import path from "path";
import { calculatorRegistry } from "../../src/domains/calculator/registry";
import { canonicalSlug, isAliasSlug } from "../../src/domains/calculator/canonicalSlugs";
import { isLiveTool } from "../../src/lib/tools/liveToolFilters";
import { isHeldBack } from "../../src/lib/tools/indexability";
import { CALCULATOR_STUB_SLUGS } from "../../src/lib/tools/calculatorStubSlugs";

const STUB_SET = new Set<string>(CALCULATOR_STUB_SLUGS);

const live = calculatorRegistry.filter((c) => c.status === "live");
console.log("Total status=live:", live.length);

const counts = { real: 0, alias: 0, stub: 0, "held-back": 0 };
const nonReal: any[] = [];
const realSlugs: string[] = [];

for (const c of live) {
  const slug = c.slug;
  let kind: "real" | "alias" | "stub" | "held-back" = "real";
  let reason = "";

  if (isAliasSlug(slug)) {
    kind = "alias";
    reason = `canonical -> ${canonicalSlug(slug)}`;
  } else if (STUB_SET.has(slug)) {
    kind = "stub";
    reason = "in CALCULATOR_STUB_SLUGS";
  } else if (isHeldBack("calculator", slug) || !isLiveTool(c, "calculator")) {
    kind = "held-back";
    reason = isHeldBack("calculator", slug) ? "isHeldBack=true" : "isLiveTool=false";
  }

  counts[kind]++;
  if (kind === "real") {
    realSlugs.push(slug);
  } else {
    nonReal.push({
      slug,
      url: `/calculator/${slug}`,
      category: c.category,
      classification: kind,
      reason,
    });
  }
}

console.log("Classification counts:", counts);
fs.writeFileSync("audits/calculator/classification_summary.json", JSON.stringify({ total: live.length, counts, realSlugs, nonReal }, null, 2));
