import { calculatorRegistry } from "../src/domains/calculator/registry";

const slugCounts = new Map<string, number>();
calculatorRegistry.forEach(t => {
  const slug = t.slug || "";
  slugCounts.set(slug, (slugCounts.get(slug) || 0) + 1);
});

const duplicates = [...slugCounts.entries()].filter(([_, count]) => count > 1);
console.log('Duplicate slugs in registry:', duplicates.length);
if (duplicates.length > 0) {
  duplicates.forEach(([slug, count]) => {
    console.log(`  ${slug}: ${count} entries`);
  });
}

// Also check for slugs that differ only by case (shouldn't happen but let's verify)
const lowerSlugs = new Map<string, string[]>();
calculatorRegistry.forEach(t => {
  const slug = t.slug || "";
  const lower = slug.toLowerCase();
  if (!lowerSlugs.has(lower)) lowerSlugs.set(lower, []);
  lowerSlugs.get(lower)!.push(slug);
});
const caseVariants = [...lowerSlugs.entries()].filter(([_, arr]) => arr.length > 1);
console.log('\nCase variant slugs:', caseVariants.length);
if (caseVariants.length > 0) {
  caseVariants.forEach(([lower, originals]) => {
    console.log(`  ${lower}: ${originals.join(', ')}`);
  });
}
