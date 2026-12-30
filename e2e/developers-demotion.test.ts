import {test,expect} from '@playwright/test';
import {createHash,createHmac} from 'node:crypto';
import {publicTools,tools} from '../src/domains/developers/registry';
import {isDeveloperAllowed} from '../src/domains/developers/allowlist';

const token=Buffer.from('{"alg":"HS256"}').toString('base64url')+'.'+Buffer.from('{"sub":"audit"}').toString('base64url')+'.sig';
const inputs:Record<string,string>={
  'base64-encoder-decoder':'café😀','csv-to-json':'name,age\nAda,37','duplicate-line-remover':'a\nb\na',
  'esm-commonjs-converter':'export const x=1;','hash-generator':'abc','hmac-generator':'message',
  'js-object-to-json':"{name:'Ada',active:true,}",'json-diff':'{"a":1}','json-escape-unescape':'a"b\nc',
  'json-formatter':'{"a":1}','json-path-finder':'{"a.b":"Ada"}','json-to-csv':'[{"a":1,"b":2}]',
  'json-to-typescript':'{"x":1,"items":[1,"a"]}','json-to-yaml':'{"a":1,"b":"two"}',
  'json-validator':'{"ok":true}','jwt-decoder':token,'jwt-generator':'{"sub":"audit"}',
  'line-sorter':'z\na\nm','markdown-previewer':'# Audit\n\n**Bold**','markdown-to-html':'# Audit\n\n**Bold**',
  'prisma-schema-formatter':'model User {\n  id Int @id\n  name String\n}',
  'quoted-printable-encoder':'café','source-map-decoder':'{"version":3,"sources":["a.ts"],"names":["x"],"sourcesContent":["x=1"],"mappings":"AAAAA"}',
  'sql-formatter':'select a from users',
  'swagger-to-postman-collection':'{"swagger":"2.0","info":{"title":"Demotion API","version":"1"},"host":"example.com","schemes":["http"],"paths":{"/ping":{"get":{}}}}',
  'timezone-converter':'2020-01-01T00:00:00Z','url-encoder-decoder':'hello world&x=1','yaml-to-json':'a: 1\nb: two','yaml-validator':'a: 1',
};
function verify(slug:string,value:string){
  const json=()=>JSON.parse(value);
  switch(slug){
    case 'base64-encoder-decoder':expect(value).toBe(Buffer.from(inputs[slug]).toString('base64'));break;
    case 'csv-to-json':expect(json()).toEqual([{name:'Ada',age:'37'}]);break;
    case 'duplicate-line-remover':expect(value).toBe('a\nb');break;
    case 'esm-commonjs-converter':expect(value).toContain('Object.defineProperty(exports, "x"');break;
    case 'hash-generator':expect(value).toBe(createHash('sha256').update('abc').digest('hex'));break;
    case 'hmac-generator':expect(value).toBe(createHmac('sha256','demotion-key').update('message').digest('hex'));break;
    case 'js-object-to-json':expect(json()).toEqual({name:'Ada',active:true});break;
    case 'json-diff':expect(value).toContain('$["a"]: 1 → 2');break;
    case 'json-escape-unescape':expect(value).toBe('a\\"b\\nc');break;
    case 'json-formatter':expect(value).toBe(JSON.stringify({a:1},null,2));break;
    case 'json-path-finder':expect(value).toBe('$["a.b"]');break;
    case 'json-to-csv':expect(value.trim()).toBe('a,b\n1,2');break;
    case 'json-to-typescript':expect(value).toContain('interface Root');expect(value).toContain('(number | string)[]');break;
    case 'json-to-yaml':expect(value).toContain('"a": 1');expect(value).toContain('"b": "two"');break;
    case 'json-validator':expect(json()).toEqual({ok:true});break;
    case 'jwt-decoder':expect(json().payload.sub).toBe('audit');break;
    case 'jwt-generator':{const [h,p,s]=value.split('.');expect(Buffer.from(p,'base64url').toString()).toBe(inputs[slug]);expect(s).toBe(createHmac('sha256','secret').update(h+'.'+p).digest('base64url'));break;}
    case 'line-sorter':expect(value).toBe('a\nm\nz');break;
    case 'markdown-previewer':case 'markdown-to-html':expect(value).toContain('<h1>Audit</h1>');expect(value).toContain('<strong>Bold</strong>');break;
    case 'pkce-generator':{const p=new URLSearchParams(value.replace(/\n/g,'&'));const v=p.get('code_verifier')!;expect(v).toMatch(/^[A-Za-z0-9_-]{43}$/);expect(p.get('code_challenge')).toBe(createHash('sha256').update(v).digest('base64url'));expect(p.get('code_challenge_method')).toBe('S256');break;}
    case 'prisma-schema-formatter':expect(value).toMatch(/model\s+User\s*\{/);expect(value).toMatch(/id\s+Int\s+@id/);expect(value).toMatch(/name\s+String/);break;
    case 'quoted-printable-encoder':expect(value).toBe('caf=C3=A9');break;
    case 'random-password-generator':expect(value).toMatch(/^[A-Za-z0-9!@#$%^&*()\-_=+\[\]{}]{20}$/);break;
    case 'source-map-decoder':expect(json().mappings[0].originalPosition).toBe('1:0');expect(json().mappings[0].name).toBe('x');expect(json().sources[0].content).toBe('x=1');break;
    case 'sql-formatter':expect(value.replace(/\s+/g,' ').toLowerCase()).toBe('select a from users');break;
    case 'svg-clip-path-generator':{const id=/clipPath id="([^"]+)"/.exec(value)![1];expect(value).toContain(`clip-path="url(#${id})"`);break;}
    case 'swagger-to-postman-collection':expect(json().info.name).toBe('Demotion API');expect(json().item[0].request.method).toBe('GET');expect(json().item[0].request.url.protocol).toBe('http');break;
    case 'timezone-converter':expect(value).toContain('2020-01-01T00:00:00.000Z');break;
    case 'url-encoder-decoder':expect(value).toBe(encodeURIComponent(inputs[slug]));break;
    case 'uuid-generator':expect(value.trim()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);break;
    case 'yaml-to-json':expect(json()).toEqual({a:1,b:'two'});break;
    case 'yaml-validator':expect(value).toContain('Valid YAML');break;
    default:throw new Error('Missing independent check for '+slug);
  }
}
for(const tool of publicTools)test(`${tool.slug}: public production workflow at 375px`,async({page},info)=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const response=await page.goto('/developers/'+tool.slug,{waitUntil:'domcontentloaded'});expect(response?.status()).toBe(200);
  await page.waitForFunction(()=>{const el=document.querySelector('.racira-page-container.pt-3 textarea,.racira-page-container.pt-3 input,.racira-page-container.pt-3 button');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'))});
  await expect(page.locator('h1')).toHaveCount(1);
  if(tool.slug==='css-grid-generator'){
    const n=page.locator('input[type=number]');await n.nth(0).fill('4');await n.nth(1).fill('3');await n.nth(2).fill('12');
    await expect(page.getByTestId('grid-css')).toHaveText('display: grid;\ngrid-template-columns: repeat(4, minmax(0, 1fr));\ngrid-template-rows: repeat(3, 48px);\ngap: 12px;');
    const grid=page.locator('div[style*="grid-template-columns"]');await expect(grid.locator(':scope > div')).toHaveCount(12);await expect(grid).toHaveCSS('gap','12px');
  }else{
    if(inputs[tool.slug]!==undefined)await page.locator('textarea').first().fill(inputs[tool.slug]);
    if(tool.slug==='json-diff')await page.locator('textarea').nth(1).fill('{"a":2}');
    if(tool.slug==='json-path-finder')await page.locator('input:not([type=file])').first().fill('Ada');
    if(tool.slug==='hmac-generator')await page.locator('input:not([type=file])').first().fill('demotion-key');
    if(tool.slug==='markdown-previewer')await expect(page.getByRole('heading',{name:'Audit',exact:true})).toBeVisible();
    else if(tool.slug==='svg-clip-path-generator')await expect(page.locator('svg[aria-label$="clip-path preview"]')).toBeVisible();
    else await expect(page.locator('.racira-page-container.pt-3 pre').first()).not.toHaveText('');
    // Debounced transforms may still show an earlier default result. Poll the copied result.
    const copy=page.getByRole('button',{name:'Copy output',exact:true});
    await copy.evaluate(element=>element.scrollIntoView({block:'center'}));
    await expect(async()=>{await copy.click();verify(tool.slug,(await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n'));}).toPass({timeout:10000});
    const clear=page.getByRole('button',{name:'Clear input',exact:true});if(await clear.count()){await clear.click();await expect(page.locator('textarea').first()).toHaveValue('');}
  }
  expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.screenshot({path:info.outputPath(tool.slug+'-375.png'),fullPage:true});
});

test('every hidden URL and empty category: canonical, slash and query are script-free 404 with no redirect',async({request})=>{
  test.setTimeout(180000);
  const hidden=tools.filter(t=>!isDeveloperAllowed(t.slug)).map(t=>t.slug);expect(hidden).toHaveLength(282);expect(publicTools).toHaveLength(34);
  const urls=[...hidden,'regex','network-devops','web-seo-dev','config-and-infrastructure'].flatMap(slug=>['','/','?audit=1'].map(s=>'/developers/'+slug+s));
  for(let i=0;i<urls.length;i+=6)await Promise.all(urls.slice(i,i+6).map(async url=>{const r=await request.get(url,{maxRedirects:0});expect(r.status(),url).toBe(404);expect(r.headers().location,url).toBeUndefined();expect(await r.text(),url).not.toMatch(/<script\b|adsbygoogle|googlesyndication|<meta[^>]+noindex/i)}));
});

test('client navigation to each newly retired tool and empty category loads a script-free 404 document',async({page,request})=>{
  test.setTimeout(180000);
  const retired=['backslash-escape','case-converter','hex-encoder-decoder','utf-8-encoder-decoder','query-string-parser','env-to-json-converter','html-to-markdown','markdown-table-formatter','meta-tag-generator','xml-formatter','clamp-calculator','box-shadow-generator','subnet-calculator','unix-timestamp-converter','url-slug-generator','url-parser','regex-tester','bcrypt-generator','cron-expression-builder','regex','network-devops','web-seo-dev','config-and-infrastructure'];
  for(const slug of retired){
    const path='/developers/'+slug;
    const rsc=await request.get(path,{headers:{RSC:'1'},maxRedirects:0});expect(rsc.status()).toBe(404);expect(rsc.headers()['content-type']).toContain('text/html');
    await page.goto('/developers',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!(window as unknown as {next?:{router?:unknown}}).next?.router);
    await page.evaluate(url=>(window as unknown as {next:{router:{push:(url:string)=>void}}}).next.router.push(url),path);
    await expect(page.locator('h1')).toHaveText('404 - Page Not Found');
    await expect(page.locator('script')).toHaveCount(0);
    expect(await page.content()).not.toMatch(/adsbygoogle|googlesyndication/);
    expect(new URL(page.url()).pathname).toBe(path);
  }
});
