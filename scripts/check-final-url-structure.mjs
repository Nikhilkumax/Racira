import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import nextEnv from '@next/env';
import config from '../next.config.mjs';

nextEnv.loadEnvConfig(process.cwd());
const base = process.env.URL_CHECK_BASE || 'http://127.0.0.1:3100';
const dist = process.env.RACIRA_DIST_DIR || '.next';
const results = [];
const violations = [];
const record = (name, details = {}) => results.push({name, passed:true, ...details});
async function get(url, init = {}) {
  return fetch(new URL(url,base), {redirect:'manual', ...init});
}
async function table(name, select) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${name}?select=${select}`, {
    headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      Authorization:`Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`},
  });
  assert.equal(response.status,200, `Supabase ${name}`);
  return response.json();
}
const [categories, allPosts] = await Promise.all([
  table('categories','id,slug'), table('posts','slug,status,published_at,category_id,content'),
]);
const posts = allPosts.filter(p => ['published','scheduled'].includes(p.status) && p.published_at && Date.parse(p.published_at) <= Date.now());
const reserved = ['admin','blog','topics','news','authors','quote','about','contact','privacy','terms','disclaimer','editorial-standards','category','tag'];
for (const [name,rows] of [['articles',posts],['topics',categories]]) {
  const seen = new Set();
  for (const row of rows) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug) || seen.has(row.slug) || (name==='articles' && reserved.includes(row.slug))) {
      violations.push({kind:name,slug:row.slug});
    }
    seen.add(row.slug);
  }
}
const manifest = JSON.parse(fs.readFileSync('src/generated/live-manifest.json','utf8'));
for (const [category, entry] of Object.entries(manifest)) {
  for (const slug of entry.tools || []) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    violations.push({kind:'existing tool URL preserved',url:`/${category}/${slug}`});
  }
}
const redirects = await config.redirects();
assert(!redirects.some(r => r.source === '/finance/:slug'));
for (const category of categories) {
  assert(redirects.some(r => r.source === `/finance/category/${category.slug}` && r.destination === `/finance/topics/${category.slug}` && r.permanent));
}
record('all current old topic addresses have individual permanent redirect entries');

async function redirect(from, to) {
  const response = await get(from);
  assert.equal(response.status,308,from);
  assert.equal(new URL(response.headers.get('location'),base).pathname,to,from);
  assert.equal(new URL(response.headers.get('location'),base).search,new URL(from,base).search,`query preserved ${from}`);
  record(`permanent redirect ${from}`,{status:response.status,location:to});
}
await redirect('/finance/blog','/finance');
await redirect('/finance/blog/','/finance');
await redirect('/finance/blog?utm_source=url-check','/finance');
for (const post of posts) {
  await redirect(`/finance/blog/${post.slug}`,`/finance/${post.slug}`);
  await redirect(`/finance/blog/${post.slug}/`,`/finance/${post.slug}`);
}
for (const category of categories) {
  await redirect(`/finance/category/${category.slug}`,`/finance/topics/${category.slug}`);
  await redirect(`/finance/category/${category.slug}/`,`/finance/topics/${category.slug}`);
}
const adminPaths = ['', '/posts', '/posts/new', '/posts/00000000-0000-4000-8000-000000000000/edit', '/categories', '/tags', '/media'];
for (const suffix of [...adminPaths,'/login']) {
  await redirect(`/finance/admin${suffix}`,`/admin/finance${suffix}`);
  if (suffix) await redirect(`/finance/admin${suffix}/`,`/admin/finance${suffix}`);
}
await redirect('/finance/admin/','/admin/finance');
await redirect('/finance/admin?next=posts','/admin/finance');
for (const suffix of adminPaths) {
  const response = await get(`/admin/finance${suffix}`);
  assert.equal(response.status,307,`signed-out admin ${suffix}`);
  assert.equal(new URL(response.headers.get('location'),base).pathname,'/admin/finance/login');
  assert.match(response.headers.get('cache-control'),/no-store/);
  record(`signed-out admin page denied ${suffix || '/'}`);
}
const login = await get('/admin/finance/login');
assert.equal(login.status,200);
const loginHtml = await login.text();
assert.match(loginHtml,/<meta name="robots" content="noindex,\s*nofollow"/);
assert.match(loginHtml,/<meta name="theme-color" content="#059669"/);
record('login is public, noindex, and preserves the Finance theme color');
for (const operation of ['prepare','complete','discard']) {
  const response = await get('/api/admin/finance/uploads', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({operation}),
  });
  assert.equal(response.status,401);
  assert.match(response.headers.get('cache-control'),/no-store/);
  record(`signed-out Finance upload API denied: ${operation}`,{status:response.status});
}

const sitemap = await (await get('/sitemap-finance.xml')).text();
assert(!/\/finance\/(?:blog|category|admin)|\/admin\//.test(sitemap));
const sitemapPages = await (await get('/sitemap-pages.xml')).text();
const platformPagePaths = [...sitemapPages.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const publicPaths = new Set([
  ...[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname),
  ...platformPagePaths,
  ...categories.map(c=>`/finance/topics/${c.slug}`),
  ...Object.entries(manifest).filter(([category,entry]) => platformPagePaths.includes(`/${category}`) && entry.tools?.length)
    .flatMap(([category,entry]) => entry.tools.slice(0,2).map(slug=>`/${category}/${slug}`)),
]);
for (const route of publicPaths) {
  const response = await get(route);
  assert.equal(response.status,200,route);
  assert.equal(response.headers.get('location'),null,`no redirect chain at ${route}`);
  const html = await response.text();
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert.equal(canonical?.[1],`https://racira.com${route === '/' ? '' : route}`,`canonical ${route}`);
  assert(!/href="(?:https:\/\/racira.com)?\/finance\/(?:blog(?:\/|["?])|category\/|admin(?:\/|"))/.test(html),`old internal link at ${route}`);
  const category = categories.find(c => route === `/finance/topics/${c.slug}`);
  if (category && !posts.some(p=>p.category_id===category.id)) {
    assert.match(html,/<meta name="robots" content="noindex,\s*follow"/);
    assert(!sitemap.includes(`https://racira.com${route}</loc>`));
    record(`empty topic preserved ${category.slug}`);
  }
  record(`public page and canonical ${route}`);
}
for (const route of ['/finance/unknown-final-url-test','/finance/topics/unknown-final-url-test']) {
  const response = await get(route);
  assert.equal(response.status,404,route);
  record(`unknown slug returns 404 ${route}`);
}
const robots = await (await get('/robots.txt')).text();
assert(!/Disallow:\s*\/(?:admin|finance\/admin)/i.test(robots));
record('robots allows admin URLs to expose noindex');

// Dispatch real production Server Actions through a public route. This tests
// their guards independently of the admin middleware/path boundary.
const serverActions = JSON.parse(fs.readFileSync(path.join(dist,'server/server-reference-manifest.json'),'utf8')).node;
const privileged = {
  posts:{createPost:[{}],updatePost:['00000000-0000-4000-8000-000000000000',{}],deletePost:['00000000-0000-4000-8000-000000000000'],getPostById:['00000000-0000-4000-8000-000000000000'],listPostsAdmin:[]},
  taxonomy:{listCategoriesAdmin:[],listTagsAdmin:[],listAuthorsAdmin:[],createCategory:[{}],updateCategory:['00000000-0000-4000-8000-000000000000',{}],deleteCategory:['00000000-0000-4000-8000-000000000000'],createTag:[{}],deleteTag:['00000000-0000-4000-8000-000000000000'],createAuthor:[{}],updateAuthor:['00000000-0000-4000-8000-000000000000',{}]},
  media:{listMedia:[],listMediaAdmin:[],addMediaUrl:['https://example.com/test.png'],deleteMedia:['00000000-0000-4000-8000-000000000000']},
};
for (const [file,actions] of Object.entries(privileged)) {
  for (const [name,args] of Object.entries(actions)) {
    const absolute = path.resolve(`src/domains/finance/data/${file}.ts`);
    const ids = [absolute,absolute.replaceAll('\\','/')].map(p=>createHash('sha1').update(`${p}:${name}`).digest('hex'));
    const id = ids.find(id=>serverActions[id]);
    assert(id,`production action registered: ${name}`);
    // Media-only actions live exclusively in protected workers. Their own
    // guards are exercised by check-finance-admin-actions.cjs without middleware.
    if (!serverActions[id].workers['app/finance/page']) continue;
    const response = await get('/finance', {method:'POST',headers:{'Next-Action':id,'Content-Type':'text/plain;charset=UTF-8',Origin:base},body:JSON.stringify(args)});
    const body = await response.text();
    assert(response.status === 500 || body.includes('Unauthorized'),`action ${name} rejected: ${response.status} ${body.slice(0,200)}`);
    assert(!response.headers.get('location'),`action ${name} must reach its own guard`);
    record(`signed-out action denied on public route: ${name}`,{status:response.status});
  }
}
for (const [route,method] of [
  ['/api/seo/sieve/scrapes','GET'],['/api/seo/sieve/scrapes','POST'],['/api/seo/sieve/resume','POST'],
  ['/api/seo/sieve/scrapes/url-check','GET'],['/api/seo/sieve/scrapes/url-check/messages','POST'],
  ['/api/seo/sieve/scrapes/url-check/files','GET'],
]) {
  const response=await get(route,{method});
  assert([401,403].includes(response.status),`${method} ${route}`);
  record(`signed-out admin API denied: ${method} ${route}`,{status:response.status});
}
const report = {base,publicArticleCount:posts.length,topicCount:categories.length,results,violations};
fs.mkdirSync('audit-tmp',{recursive:true});
fs.writeFileSync('audit-tmp/final-url-http-results.json',JSON.stringify(report,null,2));
console.log(`${results.length} production URL/security checks passed. Existing slug violations: ${violations.length}.`);
if (violations.length) console.log(JSON.stringify(violations,null,2));
