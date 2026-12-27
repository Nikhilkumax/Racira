import fs from 'fs';
import path from 'path';

const inv = JSON.parse(fs.readFileSync('audit/developers-adsense/tools-inventory.json', 'utf8'));
const seo = JSON.parse(fs.readFileSync('src/domains/developers/registry/tool-seo.json', 'utf8'));

function extractText(entry) {
  if (!entry?.sections) return '';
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
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function shingles(text, k = 5) {
  const words = text.split(' ').filter(Boolean);
  const set = new Set();
  for (let i = 0; i <= words.length - k; i++) {
    set.add(words.slice(i, i + k).join(' '));
  }
  return set;
}

const docs = inv.rows.map(r => {
  const txt = extractText(seo[r.slug]);
  return {
    slug: r.slug,
    category: r.category,
    words: r.seoWords,
    shingles: shingles(txt, 5),
  };
});

// Find pairs with Jaccard >= 0.45
const pairs = [];
for (let i = 0; i < docs.length; i++) {
  if (docs[i].shingles.size === 0) continue;
  for (let j = i + 1; j < docs.length; j++) {
    if (docs[j].shingles.size === 0) continue;
    let inter = 0;
    for (const s of docs[i].shingles) {
      if (docs[j].shingles.has(s)) inter++;
    }
    if (inter === 0) continue;
    const union = docs[i].shingles.size + docs[j].shingles.size - inter;
    const jaccard = inter / union;
    if (jaccard >= 0.45) {
      pairs.push({
        a: docs[i].slug,
        b: docs[j].slug,
        catA: docs[i].category,
        catB: docs[j].category,
        jaccard: Number(jaccard.toFixed(3)),
      });
    }
  }
}

pairs.sort((x, y) => y.jaccard - x.jaccard);
fs.writeFileSync('audit/developers-adsense/duplication-pairs.json', JSON.stringify(pairs, null, 2));
console.log('Total high-similarity pairs (>=0.45 5-gram Jaccard):', pairs.length);
console.log('Top 20 pairs:');
for (const p of pairs.slice(0, 20)) {
  console.log(`  ${p.jaccard.toFixed(3)} | ${p.a} <-> ${p.b}`);
}
