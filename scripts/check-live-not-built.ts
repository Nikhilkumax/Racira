import { calculatorRegistry } from "../src/domains/calculator/registry";
import { canonicalSlug, isAliasSlug } from "../src/domains/calculator/canonicalSlugs";
import { isTierHidden, isTierHeldBack } from "../src/lib/tools/guideTiers";
import { CALCULATOR_STUB_SLUGS } from "../src/lib/tools/calculatorStubSlugs";
import * as fs from "fs";
import * as path from "path";

const stubSlugs = new Set<string>(CALCULATOR_STUB_SLUGS);

function isLiveToolCalc(tool: typeof calculatorRegistry[0]): boolean {
  if (!tool) return false;
  if (tool.status !== "live") return false;
  if (tool.slug && stubSlugs.has(tool.slug)) return false;
  if (isAliasSlug(tool.slug)) return false;
  if (tool.slug && isTierHidden("calculator", tool.slug)) return false;
  return true;
}

// Find all status=live, isBuilt=false
const liveNotBuilt = calculatorRegistry.filter(c => c.status === "live" && c.isBuilt === false);
console.log(`Status=live, isBuilt=false: ${liveNotBuilt.length}`);

// Check which have components in lazyComponents
import { lazyComponents } from "../src/app/calculator/lazyComponents";

const results = liveNotBuilt.map(calc => {
  const hasComponent = calc.slug in lazyComponents;
  const isAlias = isAliasSlug(calc.slug);
  const isHidden = calc.slug && isTierHidden("calculator", calc.slug);
  const isHoldback = calc.slug && isTierHeldBack("calculator", calc.slug);
  const isStub = calc.slug && stubSlugs.has(calc.slug);
  const isDiscoverable = isLiveToolCalc(calc);
  
  return {
    slug: calc.slug,
    name: calc.name,
    category: calc.category,
    subcategory: calc.subcategory,
    tier: calc.tier,
    priorityScore: calc.priorityScore,
    isBuilt: calc.isBuilt,
    status: calc.status,
    hasComponentInLazy: hasComponent,
    isAlias,
    isHidden,
    isHoldback,
    isStub,
    isDiscoverable,
    componentExport: hasComponent ? Object.keys(lazyComponents).find(k => k === calc.slug) : null
  };
});

// Output as CSV
const headers = [
  "slug", "name", "category", "subcategory", "tier", "priorityScore",
  "isBuilt", "status", "hasComponentInLazy", "isAlias", "isHidden",
  "isHoldback", "isStub", "isDiscoverable"
];

const csvRows = results.map(r => [
  r.slug, r.name, r.category, r.subcategory, r.tier, r.priorityScore,
  r.isBuilt, r.status, r.hasComponentInLazy, r.isAlias, r.isHidden,
  r.isHoldback, r.isStub, r.isDiscoverable
].join(","));

const csvContent = [headers.join(","), ...csvRows].join("\n");
const outputPath = path.join(__dirname, "..", "audit", "live-not-built-check.csv");
fs.writeFileSync(outputPath, csvContent);
console.log(`CSV written to ${outputPath}`);

// Summary
console.log("\nSummary:");
console.log(`Total live, not built: ${results.length}`);
console.log(`Has component in lazyComponents: ${results.filter(r => r.hasComponentInLazy).length}`);
console.log(`No component: ${results.filter(r => !r.hasComponentInLazy).length}`);
console.log(`Aliases: ${results.filter(r => r.isAlias).length}`);
console.log(`Hidden: ${results.filter(r => r.isHidden).length}`);
console.log(`Holdback: ${results.filter(r => r.isHoldback).length}`);
console.log(`Stubs: ${results.filter(r => r.isStub).length}`);
console.log(`Discoverable: ${results.filter(r => r.isDiscoverable).length}`);

// Show those without components
console.log("\n--- Without components ---");
results.filter(r => !r.hasComponentInLazy).forEach(r => {
  console.log(`  ${r.slug} (${r.category}/${r.subcategory}) - alias:${r.isAlias} hidden:${r.isHidden} holdback:${r.isHoldback}`);
});