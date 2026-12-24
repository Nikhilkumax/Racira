const fs = require("fs");
const raw = fs.readFileSync("audit/calculator-qa.csv", "utf8");
const lines = raw.split("\n");
const d = [];
for (const l of lines.slice(1)) {
  if (!l.trim()) continue;
  const f = [];
  let i = 0, q = false;
  for (const c of l) {
    if (c === '"') q = !q;
    else if (c === ',' && !q) { f.push(""); i++; continue; }
    f[i] = (f[i] || "") + c;
  }
  d.push(f);
}
const slugs = ['1031-exchange-timeline-calculator','457(b)-plan-calculator','active-metabolic-rate-calculator','barbell-plate-calculator','adjustable-rate-mortgage-calculator','baking-ingredient-converter','absolute-value-calculator','angle-converter','accounts-receivable-calculator','altman-z-score-calculator'];
for (const r of d) {
  if (slugs.includes(r[0])) {
    console.log(r[0] + " | cat:" + r[1] + " | sub:" + r[2] + " | cScore:" + r[16] + " | tier:" + r[22] + " | C-fails:" + r[23] + " | words:" + r[24] + " | h2:" + r[25] + " | faqs:" + r[26] + " | jsonld:" + r[27] + " | links:" + r[28] + " | descLen:" + r[29] + " | titleLen:" + r[30] + " | c11:" + r[31] + " | c11faq:" + r[32]);
  }
}
