const fs = require("fs");
const slugs = ['1031-exchange-timeline-calculator','457(b)-plan-calculator','active-metabolic-rate-calculator','barbell-plate-calculator','adjustable-rate-mortgage-calculator','baking-ingredient-converter','absolute-value-calculator','angle-converter','accounts-receivable-calculator','altman-z-score-calculator'];
const dir = 'src/domains/calculator/components';
const files = fs.readdirSync(dir);
for (const slug of slugs) {
  const firstWord = slug.split('-')[0].toLowerCase();
  const matches = files.filter(f => f.toLowerCase().includes(firstWord));
  console.log(slug + ' -> ' + matches.join(', '));
}
