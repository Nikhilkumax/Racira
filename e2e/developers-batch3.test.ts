import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import Ajv from 'ajv';
import draft4 from 'ajv/lib/refs/json-schema-draft-04.json';
import schema from '../src/lib/developers/tools/__tests__/fixtures/postman-collection-v2.1.schema.json';
import {tools,publicTools} from '../src/domains/developers/registry';
import {isDeveloperAllowed} from '../src/domains/developers/allowlist';
const retired=['promise-visualizer','diff-merge-tool'];
const ajv=new Ajv({schemaId:'auto',allErrors:true});ajv.addMetaSchema(draft4);const validate=ajv.compile(schema);
let errors:string[];
test.beforeEach(async({page})=>{errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})});
test.afterEach(async({page})=>{expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)});
const out=(page:Page)=>page.locator('.racira-page-container.pt-3 pre').first();
async function open(page:Page,slug:string){const r=await page.goto('/developers/'+slug,{waitUntil:'domcontentloaded'});expect(r?.status()).toBe(200);await page.waitForFunction(()=>{const el=document.querySelector('.racira-page-container.pt-3 textarea,.racira-page-container.pt-3 button');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'))})}
async function fill(page:Page,text:string){await page.locator('textarea').first().evaluate((el,value)=>{Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')!.set!.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}))},text)}
async function copy(page:Page){await page.getByRole('button',{name:'Copy output',exact:true}).click();return page.evaluate(()=>navigator.clipboard.readText())}
for(const slug of ['source-map-decoder','swagger-to-postman-collection'])test(`${slug}: production conversion, controls, invalid/large input and no referenced-resource requests`,async({page,context},info)=>{
  await open(page,slug);const leaks:string[]=[];context.on('request',r=>{if((r.url()+String(r.postData())).includes('RACIRA_B3_'))leaks.push(r.url())});
  await context.route('**/*RACIRA_B3_*',r=>r.fulfill({body:'must not load'}));
  const input=slug==='source-map-decoder'?JSON.stringify({version:3,sourceRoot:'https://example.invalid/RACIRA_B3_root/',sources:['a.ts'],names:['greet'],sourcesContent:['const greet = "RACIRA_B3_PRIVATE";'],mappings:'AAAAA,KAAKA;AACL'})
    :JSON.stringify({swagger:'2.0',info:{title:'RACIRA_B3_API',version:'1'},host:'example.invalid',schemes:['http'],paths:{'/pets/{id}':{parameters:[{name:'id',in:'path',type:'integer',required:true,default:42}],post:{parameters:[{name:'tag',in:'query',type:'string',default:'RACIRA_B3_PRIVATE'},{name:'pet',in:'body',schema:{type:'object',properties:{name:{type:'string',example:'Ada'}}}}]}}}});
  await page.locator('input[type=file]').setInputFiles({name:'input.json',mimeType:'application/json',buffer:Buffer.from(input)});
  await expect(out(page)).toContainText(slug==='source-map-decoder'?'generatedPosition':'RACIRA_B3_API');
  const copied=await copy(page),data=JSON.parse(copied);
  if(slug==='source-map-decoder'){expect(data.mappings[0].originalPosition).toBe('1:0');expect(data.mappings[0].name).toBe('greet');expect(data.sources[0].content).toContain('RACIRA_B3_PRIVATE')}
  else{expect(validate(data),ajv.errorsText(validate.errors)).toBe(true);expect(data.item[0].request.url.raw).toContain('http://example.invalid/pets/:id');expect(data.item[0].request.url.protocol).toBe('http');expect(data.item[0].request.url.host).toEqual(['example','invalid']);expect(data.item[0].request.url.path).toEqual(['pets',':id']);expect(JSON.parse(data.item[0].request.body.raw)).toEqual({name:'Ada'})}
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const target=info.outputPath(slug+'.json');await download.saveAs(target);expect(JSON.parse(await readFile(target,'utf8'))).toEqual(data);
  await page.screenshot({path:info.outputPath(slug+'-375.png'),fullPage:true});
  await page.getByRole('button',{name:'Clear input',exact:true}).click();await expect(page.locator('textarea')).toHaveValue('');
  const bad=slug==='source-map-decoder'?'{"version":3,"sections":[{"url":"https://example.invalid/RACIRA_B3_index"}]}':'{"openapi":"3.0.3","paths":{}}';await fill(page,bad);await expect(out(page)).toContainText(slug==='source-map-decoder'?'Indexed source maps':'Swagger 2.0 JSON only');
  if(slug==='swagger-to-postman-collection'){await fill(page,JSON.stringify({swagger:'2.0',info:{title:'Test'},paths:{'/a':{$ref:'https://example.invalid/RACIRA_B3_ref'}}}));await expect(out(page)).toContainText('External $ref')}
  const large=slug==='source-map-decoder'?JSON.stringify({version:3,sources:['a.ts'],names:[],mappings:Array(5000).fill('AAAA').join(';')})
    :JSON.stringify({swagger:'2.0',info:{title:'Large API'},host:'example.com',schemes:['https'],paths:Object.fromEntries(Array.from({length:500},(_,i)=>['/p'+i,{get:{}}]))});
  await fill(page,large);await expect(out(page)).toContainText(slug==='source-map-decoder'?'5000:0':'/p499');
  expect(leaks).toEqual([]);expect(page.url()).not.toContain('RACIRA_B3_');await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(page.locator('textarea')).toHaveValue('');
});

test('SVG: each preset renders clipped, references its own unique ID, and regenerates safely',async({page},info)=>{
  await open(page,'svg-clip-path-generator');const ids=new Set<string>();
  for(const shape of ['Circle','Triangle','Star']){
    await page.getByRole('combobox').click();await page.getByRole('option',{name:shape,exact:true}).click();await page.getByRole('button',{name:'Generate',exact:true}).click();
    await expect(page.locator(`svg[aria-label="${shape.toLowerCase()} clip-path preview"]`)).toBeVisible();
    const svg=await copy(page),id=/clipPath id="([^"]+)"/.exec(svg)![1];expect(ids.has(id)).toBe(false);ids.add(id);expect(svg).toContain(`clip-path="url(#${id})"`);
    const pixels=await page.evaluate(async svg=>{
      const image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await image.decode();const canvas=document.createElement('canvas');canvas.width=100;canvas.height=100;const ctx=canvas.getContext('2d')!;ctx.drawImage(image,0,0,100,100);const bytes=ctx.getImageData(0,0,100,100).data;let filled=0;for(let i=3;i<bytes.length;i+=4)if(bytes[i])filled++;return{filled,corner:bytes[3],center:bytes[(50*100+50)*4+3]};
    },svg);
    expect(pixels.corner).toBe(0);expect(pixels.center).toBeGreaterThan(200);expect(pixels.filled).toBeGreaterThan(2000);expect(pixels.filled).toBeLessThan(6500);
    await page.getByRole('button',{name:'Regenerate',exact:true}).click();await expect(page.locator(`clipPath[id="${id}"]`)).toHaveCount(0);
    const next=await copy(page),nextId=/clipPath id="([^"]+)"/.exec(next)![1];expect(ids.has(nextId)).toBe(false);ids.add(nextId);
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const path=info.outputPath(shape+'.svg');await download.saveAs(path);expect((await readFile(path,'utf8')).replace(/\r\n/g,'\n')).toBe(next.replace(/\r\n/g,'\n'));
    await page.screenshot({path:info.outputPath(shape+'-375.png'),fullPage:true});
  }
  expect(ids.size).toBe(6);
});

test('34-tool search/count, live-page related links and published Developer sitemaps exclude retired tools',async({page,request})=>{
  await page.goto('/developers',{waitUntil:'domcontentloaded'});const search=page.getByPlaceholder('Search 34 developer tools...',{exact:true});await expect(search).toBeVisible();
  await page.waitForFunction(()=>{const el=document.querySelector('input[placeholder="Search 34 developer tools..."]');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'))});
  for(const name of ['Promise Visualizer','Diff Merge Tool']){await search.fill(name);await expect(page.getByText('No tools found for',{exact:false})).toBeVisible();for(const slug of retired)await expect(page.locator(`a[href="/developers/${slug}"]`)).toHaveCount(0)}
  await search.fill('');
  for(let i=0;i<publicTools.length;i+=4)await Promise.all(publicTools.slice(i,i+4).map(async tool=>{const response=await request.get('/developers/'+tool.slug);expect(response.status()).toBe(200);const html=await response.text();for(const slug of retired)expect(html).not.toMatch(new RegExp('href="/developers/'+slug+'(?:["/?#])'))}));
  const index=await request.get('/sitemap.xml');expect(index.status()).toBe(200);const xml=await index.text();const locs=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).filter(url=>url.includes('/developers/'));
  expect(locs.length).toBeGreaterThan(0);const pages=await Promise.all(locs.map(async url=>{const r=await request.get(new URL(url).pathname);expect(r.status()).toBe(200);return r.text()}));const joined=pages.join('\n');for(const slug of retired)expect(joined).not.toContain('/developers/'+slug);for(const tool of publicTools)expect(joined).toContain('/developers/'+tool.slug);
});

test('all 282 hidden Developer URLs return real HTTP 404, with direct browser checks for both retired tools',async({page,request})=>{
  const hidden=tools.filter(tool=>!isDeveloperAllowed(tool.slug));expect(hidden.length).toBe(282);
  for(let i=0;i<hidden.length;i+=6)await Promise.all(hidden.slice(i,i+6).map(async tool=>{const r=await request.get('/developers/'+tool.slug,{maxRedirects:0});expect(r.status(),tool.slug).toBe(404)}));
  // Expected browser 404 resource messages are not application console failures.
  for(const slug of retired){const response=await page.goto('/developers/'+slug,{waitUntil:'domcontentloaded'});expect(response?.status()).toBe(404);await expect(page.locator('script[src*="pagead2.googlesyndication.com"]')).toHaveCount(0);expect(await page.content()).not.toContain('<h1>'+slug+'</h1>');errors=errors.filter(message=>!message.includes('404'))}
});
