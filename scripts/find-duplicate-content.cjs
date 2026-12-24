const fs = require('fs');
const path = require('path');

// Read the measured CSV when ready
const measuredCSV = path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.csv');

// For now, let's analyze duplicate content patterns in the registry
// by looking at descriptions

const registryFiles = [
  'finance.ts', 'business.ts', 'health.ts', 'math.ts', 'science.ts',
  'engineering.ts', 'technology.ts', 'environment.ts', 'everyday-life.ts',
  'transportation.ts', 'construction.ts', 'education.ts', 'utilities.ts', 'orphans.ts'
];

const registryDir = path.join(__dirname, '..', 'src', 'domains', 'calculator', 'registry');

const allDescriptions = [];

for (const file of registryFiles) {
  const filePath = path.join(registryDir, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Extract descriptions
    const descRegex = /description:\s*"([^"]+)"/g;
    let match;
    while ((match = descRegex.exec(content)) !== null) {
      allDescriptions.push({
        description: match[1],
        file: file
      });
    }
  }
}

console.log(`Total descriptions extracted: ${allDescriptions.length}`);

// Find duplicate/near-duplicate descriptions
const descMap = new Map();
for (const d of allDescriptions) {
  const normalized = d.description.toLowerCase().trim();
  if (!descMap.has(normalized)) {
    descMap.set(normalized, []);
  }
  descMap.get(normalized).push(d);
}

const duplicates = Array.from(descMap.entries()).filter(([_, entries]) => entries.length > 1);
console.log(`\nExact duplicate descriptions: ${duplicates.length}`);

duplicates.forEach(([desc, entries]) => {
  console.log(`\n"${desc}" (${entries.length} times):`);
  entries.forEach(e => console.log(`  - ${e.file}`));
});

// Also find similar descriptions (same first 50 chars)
const prefixMap = new Map();
for (const d of allDescriptions) {
  const prefix = d.description.substring(0, 50).toLowerCase();
  if (!prefixMap.has(prefix)) {
    prefixMap.set(prefix, []);
  }
  prefixMap.get(prefix).push(d);
}

const similar = Array.from(prefixMap.entries()).filter(([_, entries]) => entries.length > 1);
console.log(`\nSimilar prefixes (first 50 chars): ${similar.length}`);

similar.slice(0, 20).forEach(([prefix, entries]) => {
  console.log(`\n"${prefix}..." (${entries.length} times):`);
  entries.forEach(e => console.log(`  - ${e.file}: "${e.description.substring(0, 80)}..."`));
});

// Common boilerplate patterns
const boilerplatePatterns = [
  'calculator online with our free tool',
  'calculate.*online with our free tool',
  'free online.*calculator',
  'estimate.*with our.*calculator',
  'calculate.*with.*calculator',
];

console.log('\n--- Boilerplate pattern matches ---');
for (const pattern of boilerplatePatterns) {
  const regex = new RegExp(pattern, 'i');
  const matches = allDescriptions.filter(d => regex.test(d.description));
  if (matches.length > 0) {
    console.log(`\nPattern: "${pattern}" - ${matches.length} matches:`);
    matches.slice(0, 10).forEach(m => console.log(`  - ${m.file}: "${m.description.substring(0, 80)}..."`));
  }
}