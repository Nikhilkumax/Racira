import fs from 'fs';
import path from 'path';

const slugs = [
  'json-formatter',
  'base64-encoder-decoder',
  'utm-builder',
  'readme-generator',
  'sql-formatter',
  'jwt-decoder',
  'regex-tester',
  'unix-timestamp-converter',
  'markdown-to-html',
  'box-shadow-generator',
];

const seo = JSON.parse(fs.readFileSync('src/domains/developers/registry/tool-seo.json', 'utf8'));

for (const slug of slugs) {
  const entry = seo[slug];
  console.log(`\n==================== ${slug} ====================`);
  if (!entry) {
    console.log('MISSING SEO');
    continue;
  }
  for (const s of entry.sections || []) {
    console.log(`## ${s.heading}${s.subHeading ? ' / ' + s.subHeading : ''}`);
    for (const b of s.content || []) {
      if (b.type === 'list') {
        for (const item of b.items || []) {
          console.log('  - ' + item.replace(/\s+/g, ' ').slice(0, 300));
        }
      } else {
        console.log('  ' + (b.text || '').replace(/\s+/g, ' ').slice(0, 400));
      }
    }
    for (const p of s.paragraphs || []) {
      console.log('  ' + p.replace(/\s+/g, ' ').slice(0, 400));
    }
  }
}
