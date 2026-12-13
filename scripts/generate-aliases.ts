/**
 * Generates src/lib/tools/aliases.json from canonicalSlugs.ts
 */
import fs from 'fs';
import path from 'path';
import { CANONICAL_SLUG_MAP } from '../src/domains/calculator/canonicalSlugs';

const outputPath = path.join(process.cwd(), 'src/lib/tools/aliases.json');

// Validate: no alias points to another alias (no redirect chains)
const errors: string[] = [];
for (const [alias, canonical] of Object.entries(CANONICAL_SLUG_MAP)) {
  if (CANONICAL_SLUG_MAP[canonical]) {
    errors.push(`Redirect chain: ${alias} -> ${canonical} -> ${CANONICAL_SLUG_MAP[canonical]}`);
  }
}

if (errors.length > 0) {
  console.error('FATAL: Redirect chains detected in CANONICAL_SLUG_MAP:');
  errors.forEach(e => console.error(' ', e));
  process.exit(1);
}

// Build aliases.json structure
const aliases: Record<string, Record<string, string>> = {
  calculator: CANONICAL_SLUG_MAP,
  // No other domains have aliases currently
};

const json = JSON.stringify(aliases, null, 2) + '\n';
fs.writeFileSync(outputPath, json, 'utf8');

console.log(`Written ${outputPath}`);
console.log(`calculator aliases: ${Object.keys(CANONICAL_SLUG_MAP).length}`);
console.log('No redirect chains detected. All OK.');
