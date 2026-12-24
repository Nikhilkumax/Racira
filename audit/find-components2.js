const fs = require("fs");
const slugs = ['1031-exchange-timeline-calculator','457(b)-plan-calculator','active-metabolic-rate-calculator','barbell-plate-calculator','adjustable-rate-mortgage-calculator','baking-ingredient-converter','absolute-value-calculator','angle-converter','accounts-receivable-calculator','altman-z-score-calculator'];
const dir = 'src/domains/calculator/components';
const files = fs.readdirSync(dir);

// Convert slug to PascalCase component name
function slugToComponent(slug) {
  let base = slug;
  let addCalc = false;
  if (base.endsWith('-calculator')) { base = base.slice(0, -11); addCalc = true; }
  const name = base.split('-').map(w => w.replace(/[^a-z0-9]/gi, '').replace(/\b\w/g, c => c.toUpperCase())).join('');
  return addCalc ? name + 'Calculator' : name;
}

for (const slug of slugs) {
  const compName = slugToComponent(slug);
  const tsx = compName + '.tsx';
  const ts = compName + '.ts';
  if (files.includes(tsx)) {
    console.log(slug + ' -> ' + dir + '/' + tsx);
  } else if (files.includes(ts)) {
    console.log(slug + ' -> ' + dir + '/' + ts);
  } else {
    // fuzzy match
    const first = slug.split('-')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const matches = files.filter(f => f.toLowerCase().includes(first));
    console.log(slug + ' -> NOT FOUND (tried ' + compName + ') possible: ' + matches.slice(0,5).join(', '));
  }
}
