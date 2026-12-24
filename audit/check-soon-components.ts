import { calculatorRegistry } from "../src/domains/calculator/registry";

const fs = require('fs');
const lazyContent = fs.readFileSync('src/app/calculator/lazyComponents.tsx', 'utf8');
const match = lazyContent.match(/const calculatorComponents: Record<string, \(\) => Promise<any>> = \{([\s\S]*?)\};/);
const lazyKeys = new Set();
if (match) {
  const keys = match[1].match(/"([^"]+)"\s*:/g);
  if (keys) {
    keys.forEach(k => {
      const key = k.match(/"([^"]+)"/)[1];
      lazyKeys.add(key);
    });
  }
}

// Find soon tools that have components
const soonTools = calculatorRegistry.filter(t => t.status === "soon");
console.log('Soon tools total:', soonTools.length);

const soonWithComponent = soonTools.filter(t => lazyKeys.has(t.slug));
console.log('Soon tools WITH component:', soonWithComponent.length);
if (soonWithComponent.length > 0) {
  console.log('First 20:', soonWithComponent.slice(0, 20).map(t => t.slug));
  const byCat = {};
  soonWithComponent.forEach(t => {
    byCat[t.category] = (byCat[t.category] || 0) + 1;
  });
  console.log('By category:', byCat);
}

// Find live tools that are aliases - they use canonical component
const { isAliasSlug } = require("../src/domains/calculator/canonicalSlugs");
const liveTools = calculatorRegistry.filter(t => t.status === "live");
const aliasLive = liveTools.filter(t => isAliasSlug(t.slug));
console.log('\nLive alias tools:', aliasLive.length);

// Check if canonical targets have components
const CANONICAL_SLUG_MAP = require("../src/domains/calculator/canonicalSlugs").CANONICAL_SLUG_MAP;
const aliasesWithCanonicalComponent = aliasLive.filter(t => {
  const canonical = CANONICAL_SLUG_MAP[t.slug];
  return canonical && lazyKeys.has(canonical);
});
console.log('Aliases with canonical component:', aliasesWithCanonicalComponent.length);

// Components for aliases (should be 0 - aliases use canonical)
const componentsForAliases = [...lazyKeys].filter(slug => {
  return CANONICAL_SLUG_MAP[slug]; // slug is an alias
});
console.log('Components registered under alias slugs:', componentsForAliases.length);
if (componentsForAliases.length > 0) {
  console.log(componentsForAliases);
}
