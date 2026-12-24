const { calculatorRegistry } = require('./src/domains/calculator/registry');
const { LIVE_CALCULATORS, calculatorSlugKey, calculatorCategorySlug } = require('./src/domains/calculator/scope');
const { isAliasSlug } = require('./src/domains/calculator/canonicalSlugs');
console.log('registry total:', calculatorRegistry.length);
const live = calculatorRegistry.filter(c => c.status === 'live');
console.log('registry live:', live.length);
const soon = calculatorRegistry.filter(c => c.status === 'soon');
console.log('registry soon:', soon.length);
// Categorize registry
const cats = {};
calculatorRegistry.forEach(c => {
  if (!cats[c.category]) cats[c.category] = { total: 0, live: 0, soon: 0 };
  cats[c.category].total++;
  cats[c.category][c.status]++;
});
console.log('\nBy category (registry):');
for (const [cat, d] of Object.entries(cats).sort((a,b) => b[1].total - a[1].total)) {
  console.log(cat.padEnd(18) + ' total=' + d.total.toString().padStart(4) + ' live=' + d.live.toString().padStart(4) + ' soon=' + d.soon.toString().padStart(5));
}
// Live calculators after filtering
console.log('\nLIVE_CALCULATORS count:', LIVE_CALCULATORS.length);
const liveCats = {};
LIVE_CALCULATORS.forEach(c => {
  const cat = c.category || 'general';
  if (!liveCats[cat]) liveCats[cat] = 0;
  liveCats[cat]++;
});
console.log('Live calculators by category:');
for (const [cat, count] of Object.entries(liveCats).sort((a,b) => b[1] - a[1])) {
  console.log(cat.padEnd(18) + count);
}
