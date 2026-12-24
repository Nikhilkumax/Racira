const fs = require('fs');
const path = require('path');

// Read the measured JSON
const measuredData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.json'), 'utf-8'));

// Fix the meta description extraction - the regex in the crawler had issues
// Let me re-fetch a sample to verify the pattern, then fix all

// For now, let's check if the description is in the JSON-LD FAQPage
// The description_meta should come from the meta tag, which we now know exists

// Let me re-crawl with fixed regex, but for now let's create a corrected version
// by re-fetching just the meta descriptions

const BASE_URL = 'http://localhost:3000';
const slugs = measuredData.map(d => d.slug);

async function fetchDescriptions() {
  const results = [];
  for (let i = 0; i < slugs.length; i += 50) {
    const batch = slugs.slice(i, i + 50);
    console.log(`Fetching descriptions batch ${Math.floor(i/50)+1}/${Math.ceil(slugs.length/50)}`);
    
    const batchResults = await Promise.all(batch.map(async (slug) => {
      try {
        const url = `${BASE_URL}/calculator/${slug}`;
        const response = await fetch(url);
        const html = await response.text();
        
        // Extract meta description with better regex
        const match = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
        const description = match ? match[1] : '';
        
        // Also extract robots
        const robotsMatch = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i);
        const robotsRaw = robotsMatch ? robotsMatch[1] : '';
        
        return { slug, description_meta: description, robots_raw: robotsRaw };
      } catch (e) {
        return { slug, description_meta: '', robots_raw: '' };
      }
    }));
    
    results.push(...batchResults);
  }
  return results;
}

fetchDescriptions().then(results => {
  // Merge with measured data
  const descMap = new Map(results.map(r => [r.slug, r]));
  
  const corrected = measuredData.map(d => {
    const fix = descMap.get(d.slug);
    if (fix) {
      return {
        ...d,
        description_meta: fix.description_meta,
        description_meta_words: fix.description_meta.split(/\s+/).filter(w => w.length > 0).length,
        description_meta_chars: fix.description_meta.length,
        robots_raw: fix.robots_raw,
        robots_index: !fix.robots_raw.toLowerCase().includes('noindex'),
        robots_follow: !fix.robots_raw.toLowerCase().includes('nofollow')
      };
    }
    return d;
  });
  
  // Save corrected JSON
  fs.writeFileSync(path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.json'), JSON.stringify(corrected, null, 2));
  
  // Save corrected CSV
  const headers = Object.keys(corrected[0]);
  const escapeCsv = (cell) => {
    const str = String(cell || '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };
  
  const csvContent = [headers.join(','), ...corrected.map(r => headers.map(h => escapeCsv(r[h])).join(','))].join('\n');
  fs.writeFileSync(path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.csv'), csvContent);
  
  console.log('Corrected data saved!');
  
  // Summary
  const withDesc = corrected.filter(r => r.description_meta.length > 0).length;
  const withRobots = corrected.filter(r => r.robots_raw.length > 0).length;
  console.log(`With description: ${withDesc}/${corrected.length}`);
  console.log(`With robots: ${withRobots}/${corrected.length}`);
}).catch(console.error);