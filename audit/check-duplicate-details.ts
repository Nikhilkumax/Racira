import { calculatorRegistry } from "../src/domains/calculator/registry";

const duplicateSlugs = [
  'auto-loan-vs-lease-comparison-calculator',
  'baseball-on-base-percentage-calculator',
  'basketball-shooting-percentage-calculator'
];

duplicateSlugs.forEach(slug => {
  const entries = calculatorRegistry.filter(t => t.slug === slug);
  console.log(`\n${slug} (${entries.length} entries):`);
  entries.forEach((e, i) => {
    console.log(`  Entry ${i+1}:`);
    console.log(`    name: ${e.name}`);
    console.log(`    category: ${e.category}`);
    console.log(`    subcategory: ${e.subcategory}`);
    console.log(`    status: ${e.status}`);
    console.log(`    tier: ${e.tier || 'none'}`);
    console.log(`    priorityScore: ${e.priorityScore || 'none'}`);
    console.log(`    updatedAt: ${e.updatedAt || 'none'}`);
  });
});
