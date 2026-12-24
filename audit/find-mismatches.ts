import { calculatorRegistry } from "../src/domains/calculator/registry";
import { isAliasSlug } from "../src/domains/calculator/canonicalSlugs";
import { isLiveTool } from "../src/lib/tools/liveToolFilters";
import { CALCULATOR_STUB_SLUGS } from "../src/lib/tools/calculatorStubSlugs";

const fs = require('fs');
const lazyContent = fs.readFileSync('src/app/calculator/lazyComponents.tsx', 'utf8');
const match = lazyContent.match(/const calculatorComponents: Record<string, \(\) => Promise<any>> = \{([\s\S]*?)\};/);
const lazyKeys = new Set();
if (match) {
  // Match "key": pattern - capture just the key without quotes or colon
  const keys = match[1].match(/"([^"]+)"\s*:/g);
  if (keys) {
    keys.forEach(k => {
      const key = k.match(/"([^"]+)"/)[1];
      lazyKeys.add(key);
    });
  }
}
console.log('LazyComponents count:', lazyKeys.size);

const stubSet = new Set(CALCULATOR_STUB_SLUGS);

// Get all live tools from registry (including aliases and tier-hidden)
const liveRegistryTools = calculatorRegistry.filter(t => t.status === "live");
console.log('Registry live tools:', liveRegistryTools.length);

// Get genuinely live tools (what LIVE_CALCULATORS uses)
const genuinelyLive = liveRegistryTools.filter(t => {
  const slug = t.slug || "";
  if (stubSet.has(slug)) return false;
  if (isAliasSlug(slug)) return false;
  return true;
});
console.log('Genuinely live (no stubs, no aliases):', genuinelyLive.length);

// Find live registry tools WITHOUT a component
const liveWithoutComponent = liveRegistryTools.filter(t => !lazyKeys.has(t.slug));
console.log('\nLive registry tools WITHOUT component:', liveWithoutComponent.length);
if (liveWithoutComponent.length > 0) {
  console.log('First 20:', liveWithoutComponent.slice(0, 20).map(t => t.slug));
  // Show by category
  const byCat = {};
  liveWithoutComponent.forEach(t => {
    byCat[t.category] = (byCat[t.category] || 0) + 1;
  });
  console.log('By category:', byCat);
}

// Find components WITHOUT a registry entry
const componentsWithoutRegistry = [...lazyKeys].filter(slug => {
  return !calculatorRegistry.some(t => t.slug === slug);
});
console.log('\nComponents WITHOUT registry entry:', componentsWithoutRegistry.length);
if (componentsWithoutRegistry.length > 0) {
  console.log('First 20:', componentsWithoutRegistry.slice(0, 20));
}

// Find live tools that are aliases
const aliasLive = liveRegistryTools.filter(t => isAliasSlug(t.slug));
console.log('\nLive alias tools:', aliasLive.length);

// Check canonical targets for aliases - do they have components?
const CANONICAL_SLUG_MAP = require("../src/domains/calculator/canonicalSlugs").CANONICAL_SLUG_MAP;
const missingCanonicalComponents = aliasLive.filter(t => {
  const canonical = CANONICAL_SLUG_MAP[t.slug];
  return canonical && !lazyKeys.has(canonical);
});
console.log('Aliases whose canonical lacks component:', missingCanonicalComponents.length);
if (missingCanonicalComponents.length > 0) {
  console.log(missingCanonicalComponents.map(t => t.slug + ' -> ' + CANONICAL_SLUG_MAP[t.slug]));
}
