const fs = require("fs");
function parseCsvLine(line) {
  const fields = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      i++;
      let v = "";
      while (i < line.length) {
        if (line[i] === '"' && line[i + 1] === '"') { v += '"'; i += 2; continue; }
        if (line[i] === '"') { i++; break; }
        v += line[i++];
      }
      fields.push(v);
      if (i < line.length && line[i] === ",") i++;
    } else {
      const e = line.indexOf(",", i);
      if (e === -1) { fields.push(line.slice(i)); i = line.length; }
      else { fields.push(line.slice(i, e)); i = e + 1; }
    }
  }
  return fields;
}
const lines = fs.readFileSync("audit/calculator-qa.csv", "utf8").split("\n");
const tiers = {};
for (let i = 1; i < lines.length; i++) {
  if (!lines[i].trim()) continue;
  const cols = parseCsvLine(lines[i]);
  const tier = cols[22];
  tiers[tier] = (tiers[tier] || 0) + 1;
}
console.log("Total data rows:", lines.length - 1);
console.log("Tier counts (proper CSV parse):", JSON.stringify(tiers));
const pmiRow = lines.find(l => l.startsWith("pmi-calculator,"));
console.log("PMI tier:", parseCsvLine(pmiRow)[22]);
