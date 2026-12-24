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

const allLiveCalculators = calculatorRegistry.filter(c => c.status === "live");
const discoverableCalculators = allLiveCalculators.filter(isLiveToolCalc);

const slugs = discoverableCalculators.map(c => c.slug).sort();

// Check for duplicates in discoverable
const slugCounts = new Map<string, number>();
for (const s of slugs) {
  slugCounts.set(s, (slugCounts.get(s) || 0) + 1);
}
const duplicates = Array.from(slugCounts.entries()).filter(([_, count]) => count > 1);
console.log(`Discoverable slugs (with duplicates): ${slugs.length}`);
console.log(`Unique discoverable slugs: ${slugCounts.size}`);
console.log(`Duplicate slugs: ${duplicates.length}`);
duplicates.forEach(([slug, count]) => console.log(`  ${slug}: ${count} times`));

// Also check the live manifest
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "src", "generated", "live-manifest.json"), "utf-8"));
const manifestCalcSlugs = manifest.calculator?.tools || [];

// Check for duplicates in manifest
const manifestSlugCounts = new Map<string, number>();
for (const s of manifestCalcSlugs) {
  manifestSlugCounts.set(s, (manifestSlugCounts.get(s) || 0) + 1);
}
const manifestDuplicates = Array.from(manifestSlugCounts.entries()).filter(([_, count]) => count > 1);
console.log(`\nManifest slugs (with duplicates): ${manifestCalcSlugs.length}`);
console.log(`Unique manifest slugs: ${manifestSlugCounts.size}`);
console.log(`Manifest duplicate slugs: ${manifestDuplicates.length}`);
manifestDuplicates.forEach(([slug, count]) => console.log(`  ${slug}: ${count} times`));

// Find difference using unique sets
const discoverableSet = new Set(slugs);
const manifestSet = new Set(manifestCalcSlugs);
const inDiscoverableNotManifest = Array.from(discoverableSet).filter(s => !manifestSet.has(s));
const inManifestNotDiscoverable = Array.from(manifestSet).filter(s => !discoverableSet.has(s));
console.log(`\nIn discoverable but not manifest: ${inDiscoverableNotManifest.length}`);
console.log(`In manifest but not discoverable: ${inManifestNotDiscoverable.length}`);
if (inDiscoverableNotManifest.length > 0) {
  console.log("  Missing from manifest:", inDiscoverableNotManifest.slice(0, 20).join(", "));
}
if (inManifestNotDiscoverable.length > 0) {
  console.log("  Extra in manifest:", inManifestNotDiscoverable.slice(0, 20).join(", "));
}