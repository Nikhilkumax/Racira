import test from 'node:test';
import assert from 'node:assert/strict';
import {NextRequest} from 'next/server';
import {middleware} from '@/middleware';
import {DEVELOPER_ALLOWLIST,isDeveloperAllowed} from '@/domains/developers/allowlist';
import {tools,publicTools,categories,categorySlug,SEARCH_REGISTRY} from '@/domains/developers/registry';
import {getCrossDomainCanonical} from '@/lib/tools/indexability';
import {sitemapSources} from '@/lib/sitemap/sitemapSources';
import {readFileSync} from 'node:fs';
import {getTool} from '@/components/developers/tools/registry';
import '../index';

const demoted=['backslash-escape','case-converter','hex-encoder-decoder','utf-8-encoder-decoder','query-string-parser','env-to-json-converter','html-to-markdown','markdown-table-formatter','meta-tag-generator','xml-formatter','clamp-calculator','box-shadow-generator','subnet-calculator','unix-timestamp-converter','url-slug-generator','url-parser','regex-tester','bcrypt-generator','cron-expression-builder'];
const empty=['regex','network-devops','web-seo-dev','config-and-infrastructure'];
test('34 public, 282 hidden: all demoted implementations and editorial entries remain intact',()=>{
  assert.equal(DEVELOPER_ALLOWLIST.length,34);assert.equal(publicTools.length,34);assert.equal(tools.length-publicTools.length,282);assert.equal(categories.length,10);
  const seo=JSON.parse(readFileSync('src/domains/developers/registry/tool-seo.json','utf8'));
  for(const slug of demoted){assert.ok(!isDeveloperAllowed(slug));assert.ok(tools.some(t=>t.slug===slug));assert.ok(getTool(slug));assert.ok(seo[slug]);assert.ok(!SEARCH_REGISTRY.some(t=>t.slug===slug));}
  for(const slug of empty)assert.ok(!categories.some(c=>categorySlug(c)===slug));
});
test('all hidden Developer canonicals and slash/query variants return 404 without scripts or redirects',async()=>{
  for(const slug of [...tools.filter(t=>!isDeveloperAllowed(t.slug)).map(t=>t.slug),...empty])for(const suffix of ['', '/', '?audit=1']){
    const response=await middleware(new NextRequest('http://localhost/developers/'+slug+suffix));assert.equal(response.status,404,slug+suffix);assert.equal(response.headers.get('location'),null);assert.ok(!/<script\b|adsbygoogle|googlesyndication|<meta[^>]+noindex/i.test(await response.text()));
  }
});
test('live Developer pages/hubs retain availability and their existing slash canonicalization',async()=>{
  for(const slug of [...DEVELOPER_ALLOWLIST,...categories.map(categorySlug)]){
    const live=await middleware(new NextRequest('http://localhost/developers/'+slug));assert.equal(live.status,200,slug);
    const slash=await middleware(new NextRequest('http://localhost/developers/'+slug+'/'));assert.equal(slash.status,308);assert.equal(new URL(slash.headers.get('location')!).pathname,'/developers/'+slug);
  }
});
test('manifest and sitemap contain no hidden tools or newly empty Developer categories',()=>{
  const manifest=JSON.parse(readFileSync('src/generated/live-manifest.json','utf8'));assert.deepEqual(manifest.developers.tools,[...DEVELOPER_ALLOWLIST].sort());
  const source=sitemapSources.find(s=>s.key==='developers')!;for(const slug of empty)assert.ok(!source.getCategorySlugs().includes(slug));
  for(const c of source.getCategorySlugs())for(const e of source.getEntriesForCategory(c)){const slug=e.loc.split('/').pop()!;assert.ok(isDeveloperAllowed(slug)||categories.some(c=>categorySlug(c)===slug));}
});
test('kept editorial links and active cross-domain canonicals do not point at hidden Developer tools',()=>{
  const seo=JSON.parse(readFileSync('src/domains/developers/registry/tool-seo.json','utf8'));
  for(const slug of DEVELOPER_ALLOWLIST)for(const match of JSON.stringify(seo[slug]).matchAll(/\/developers\/([a-z0-9-]+)/g))assert.ok(isDeveloperAllowed(match[1])||categories.some(c=>categorySlug(c)===match[1]),slug+' → '+match[1]);
  assert.equal(getCrossDomainCanonical('subnet-calculator'),undefined);
});
test('other domains retain their existing missing-tool 404 behavior',async()=>{
  for(const domain of ['audio','colors','writing','typography','cad']){const r=await middleware(new NextRequest('http://localhost/'+domain+'/not-a-real-tool'));assert.equal(r.status,404);assert.ok((await r.text()).includes('Browse '));}
});
