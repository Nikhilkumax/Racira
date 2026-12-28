const http = require('http');
const assert = require('node:assert/strict');
require('tsx/cjs');
const { isRetiredPath } = require('../src/lib/tools/retiredRoutes.ts');
const { CATEGORIES } = require('../src/data/games/games');

function slugify(name) {
  return name.toLowerCase().replace(/['"']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function fetchStatus(path) {
  return new Promise((resolve) => {
    const opts = { hostname: 'localhost', port: 3002, path, method: 'HEAD' };
    const req = http.request(opts, (res) => resolve({ path, status: res.statusCode }));
    req.on('error', () => resolve({ path, status: 'ERR' }));
    req.end();
  });
}

async function main() {
  const routes = ['/games'];
  CATEGORIES.forEach(cat => {
    const catSlug = slugify(cat.name);
    cat.subcategories.forEach(sub => {
      routes.push(`/games/${catSlug}/${slugify(sub.name)}`);
    });
  });

  // Check all 84 (1 index + 83 subcategories)
  const results = await Promise.all(routes.map(fetchStatus));

  const expectedStatus = path => isRetiredPath(path) ? 404 : 200;
  const ok = results.filter(r => r.status === expectedStatus(r.path));
  const bad = results.filter(r => r.status !== expectedStatus(r.path));

  console.log(`Total routes checked: ${results.length}`);
  console.log(`Expected status (${expectedStatus('/games')}): ${ok.length}`);
  console.log(`Unexpected status: ${bad.length}`);
  if (bad.length > 0) {
    console.log('\nFailing routes:');
    bad.forEach(r => console.log(`  ${r.status}  ${r.path}`));
  }

  // Retired subcategories must not emit cards or Coming Soon content.
  console.log('\n=== RETIRED DOM: /games/puzzle-games/number-puzzles ===');
  const domReq = await new Promise((resolve) => {
    http.get('http://localhost:3002/games/puzzle-games/number-puzzles', (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve(body));
    });
  });

  // Extract game card titles and Coming Soon badges
  const cardMatches = [...domReq.matchAll(/<h3[^>]*class="[^"]*font-semibold[^"]*"[^>]*>([^<]+)<\/h3>/g)];
  const badges = [...domReq.matchAll(/Coming Soon/g)];
  console.log(`Game card titles found: ${cardMatches.length}`);
  console.log(`"Coming Soon" badges found: ${badges.length}`);
  assert.equal(cardMatches.length, 0, 'Retired subcategory must not emit game cards');
  assert.equal(badges.length, 0, 'Retired subcategory must not emit Coming Soon');
  assert.equal(bad.length, 0, 'All retired game routes must return 404');
  cardMatches.slice(0, 5).forEach((m, i) => console.log(`  Card ${i+1}: title="${m[1].trim()}"`));
}

main();
