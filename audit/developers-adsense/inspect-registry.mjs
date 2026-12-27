import fs from 'fs';
import path from 'path';

// Load tool-seo.json
const seoPath = path.join(process.cwd(), 'src/domains/developers/registry/tool-seo.json');
const seo = JSON.parse(fs.readFileSync(seoPath, 'utf8'));

function countWordsExcludingPrivacy(entry) {
  if (!entry?.sections) return 0;
  let text = '';
  for (const s of entry.sections) {
    if (s.heading && /privacy/i.test(s.heading)) continue;
    text += ' ' + (s.heading || '') + ' ' + (s.subHeading || '');
    for (const b of (s.content || [])) {
      if (b.text) text += ' ' + b.text.replace(/<[^>]+>/g, ' ');
      if (b.items) text += ' ' + b.items.join(' ').replace(/<[^>]+>/g, ' ');
    }
    for (const p of (s.paragraphs || [])) {
      text += ' ' + p.replace(/<[^>]+>/g, ' ');
    }
  }
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// Parse tools from src/domains/developers/registry.ts using tsx
import { tools, categories } from '../../src/domains/developers/registry.ts';

const rows = tools.map(t => ({
  slug: t.slug,
  name: t.name,
  category: t.category,
  status: t.status,
  description: t.description,
  hasSeo: Boolean(seo[t.slug]),
  seoWords: countWordsExcludingPrivacy(seo[t.slug]),
}));

const outDir = path.join(process.cwd(), 'audit/developers-adsense');
fs.writeFileSync(path.join(outDir, 'tools-inventory.json'), JSON.stringify({ total: rows.length, categories, rows }, null, 2));

const sorted = [...rows].sort((a, b) => a.seoWords - b.seoWords);
console.log('Total tools:', rows.length);
console.log('Live:', rows.filter(r => r.status === 'live').length, 'Soon:', rows.filter(r => r.status === 'soon').length);
console.log('Missing SEO:', rows.filter(r => !r.hasSeo).map(r => `${r.slug} (${r.status})`));
console.log('\nShortest 15 SEO word counts:');
for (const r of sorted.slice(0, 15)) {
  console.log(`  ${r.seoWords.toString().padStart(4)}w | ${r.status.padEnd(4)} | ${r.category.padEnd(26)} | ${r.slug}`);
}
console.log('\nLongest 5 SEO word counts:');
for (const r of sorted.slice(-5)) {
  console.log(`  ${r.seoWords.toString().padStart(4)}w | ${r.status.padEnd(4)} | ${r.category.padEnd(26)} | ${r.slug}`);
}
