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

console.log(`Total live: ${allLiveCalculators.length}`);
console.log(`Discoverable: ${discoverableCalculators.length}`);
console.log(`Aliases: ${allLiveCalculators.filter(c => isAliasSlug(c.slug)).length}`);
console.log(`Hidden: ${allLiveCalculators.filter(c => c.slug && isTierHidden("calculator", c.slug)).length}`);
console.log(`Holdback: ${allLiveCalculators.filter(c => c.slug && isTierHeldBack("calculator", c.slug)).length}`);
console.log(`Stubs: ${allLiveCalculators.filter(c => c.slug && stubSlugs.has(c.slug)).length}`);

// Output discoverable slugs
const slugs = discoverableCalculators.map(c => c.slug).sort();
fs.writeFileSync(path.join(__dirname, "..", "audit", "discoverable-slugs.txt"), slugs.join("\n"));
console.log(`\nWrote ${slugs.length} discoverable slugs to audit/discoverable-slugs.txt`);

// Also check the live manifest
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "src", "generated", "live-manifest.json"), "utf-8"));
const manifestCalcSlugs = manifest.calculator?.tools || [];
console.log(`Manifest calculator slugs: ${manifestCalcSlugs.length}`);

// Find difference
const discoverableSet = new Set(slugs);
const manifestSet = new Set(manifestCalcSlugs);
const inDiscoverableNotManifest = slugs.filter(s => !manifestSet.has(s));
const inManifestNotDiscoverable = manifestCalcSlugs.filter(s => !discoverableSet.has(s));
console.log(`In discoverable but not manifest: ${inDiscoverableNotManifest.length}`);
console.log(`In manifest but not discoverable: ${inManifestNotDiscoverable.length}`);
if (inDiscoverableNotManifest.length > 0) {
  console.log("  Missing from manifest:", inDiscoverableNotManifest.slice(0, 20).join(", "));
}
if (inManifestNotDiscoverable.length > 0) {
  console.log("  Extra in manifest:", inManifestNotDiscoverable.slice(0, 20).join(", "));
}