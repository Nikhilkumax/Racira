import fs from 'node:fs';

const base = process.env.RACIRA_TEST_BASE_URL || 'http://127.0.0.1:3219';
const origin = new URL(base).origin;
const pages = new Map(), maps = new Set(), pending = new Set(['/']), refs = [], failures = [];
const local = value => {
  try {
    const url = new URL(value.replaceAll('&amp;', '&'), origin);
    if (!['https://racira.com', 'https://www.racira.com', origin].includes(url.origin)) return null;
    return url;
  } catch { return null; }
};
async function sitemap(path) {
  if (maps.has(path)) return;
  maps.add(path);
  const response = await fetch(base + path);
  if (!response.ok) { failures.push({path, status:response.status}); return; }
  const xml = await response.text();
  for (const [, value] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const url = local(value); if (!url) continue;
    if (/<sitemapindex\b/.test(xml)) await sitemap(url.pathname);
    else pending.add(url.pathname);
  }
}
await sitemap('/sitemap.xml');
async function page(path) {
  try {
    const response = await fetch(base + path, {signal:AbortSignal.timeout(45000)});
    const html = await response.text();
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    pages.set(path, {status:response.status, finalPath:new URL(response.url).pathname, ids});
    if (!response.ok) { failures.push({path, status:response.status}); return; }
    if (!response.headers.get('content-type')?.includes('text/html')) return;
    for (const [, value] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const url = local(new URL(value.replaceAll('&amp;', '&'), new URL(path, origin)).href);
      if (!url) continue;
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) continue;
      refs.push({from:path,to:url.pathname,hash:url.hash});
      if (!pages.has(url.pathname)) pending.add(url.pathname);
    }
  } catch (error) { pages.set(path,{status:'ERROR',ids:[]});failures.push({path,error:String(error)}); }
}
while (pending.size) {
  const batch = [...pending].filter(path => !pages.has(path)).slice(0,6);
  if (!batch.length) break;
  batch.forEach(path => pending.delete(path));
  await Promise.all(batch.map(page));
  if (pages.size % 60 < 6) console.log(`Crawled ${pages.size} pages; ${pending.size} queued`);
}
const brokenAnchors = refs.filter(ref => ref.hash && pages.get(ref.to)?.status === 200 && !pages.get(ref.to).ids.includes(decodeURIComponent(ref.hash.slice(1))));
const brokenLinks = refs.filter(ref => pages.get(ref.to)?.status !== 200);
const result = {base, sitemapCount:maps.size, pageCount:pages.size, linkCount:refs.length, failures, brokenLinks, brokenAnchors, pages:Object.fromEntries(pages)};
fs.mkdirSync('test-results',{recursive:true});
fs.writeFileSync('test-results/whole-site-crawl.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({sitemaps:maps.size,pages:pages.size,links:refs.length,failures,brokenLinks,brokenAnchors},null,2));
process.exitCode = failures.length || brokenLinks.length || brokenAnchors.length ? 1 : 0;
