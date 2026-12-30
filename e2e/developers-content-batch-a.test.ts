import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

type Example = { title:string; input?:string; secondInput?:string; output?:string; error?:string; anyError?:boolean; options?:Record<string, unknown>; randomBytes?:string; randomWords?:number[]; outputPrefix?:boolean; normalizeSvgId?:boolean; viaUpload?:boolean };
type Tool = { slug:string; name:string; description:string; examples:Example[] };
const sourceDir=path.join(process.cwd(),'src/domains/developers/registry/seo/source');
const tools:Tool[]=fs.readdirSync(sourceDir).filter(s=>/^batch-\d{2}\.json$/.test(s)).flatMap(s=>JSON.parse(fs.readFileSync(path.join(sourceDir,s),'utf8')).tools);
const requested=process.env.DEVELOPER_CONTENT_BATCH;
const selected=requested ? JSON.parse(fs.readFileSync(path.join(sourceDir,`batch-${requested}.json`),'utf8')).tools as Tool[] : tools;
const normal=(s:string)=>s.replace(/\r\n/g,'\n');
// Windows clipboard APIs normalize bare CR as well as CRLF. Preserve exact
// boundaries in the rendered-output and download checks below.
const clipboardNormal=(s:string)=>s.replace(/\r\n|\r/g,'\n');
const selectOptions:Record<string,[string,Record<string,string>][]>= {
  'json-formatter':[['indent',{'2':'2 spaces','4':'4 spaces',tab:'Tabs','0':'Minified'}]],
  'json-escape-unescape':[['mode',{escape:'Escape',unescape:'Unescape'}]],
  'quoted-printable-encoder':[['mode',{encode:'Encode',decode:'Decode'}]],
  'hash-generator':[['algo',{}]], 'hmac-generator':[['algo',{}]], 'jwt-generator':[['algo',{}]],
  'base64-encoder-decoder':[['mode',{encode:'Encode',decode:'Decode'}],['variant',{std:'Standard',url:'URL-safe'}]],
  'url-encoder-decoder':[['mode',{encode:'Encode',decode:'Decode'}],['scope',{component:'Component',full:'Full URL'}]],
  'sql-formatter':[['lang',{sql:'Standard SQL',mysql:'MySQL',postgresql:'PostgreSQL',sqlite:'SQLite',mariadb:'MariaDB',tsql:'T-SQL'}]],
  'line-sorter':[['order',{asc:'A→Z',desc:'Z→A'}]],
  'esm-commonjs-converter':[['dir',{'to-cjs':'ESM → CommonJS','to-esm':'CommonJS → ESM'}]],
  'svg-clip-path-generator':[['shape',{circle:'Circle',triangle:'Triangle',star:'Star',random:'Random shape'}]],
};
const textOption:Record<string,string>={'hmac-generator':'key','jwt-generator':'secret','timezone-converter':'tz','json-path-finder':'q','json-to-typescript':'rootName'};
async function settings(page:Page,tool:Tool,example:Example) {
 const options=example.options || {};
 for(const [index,[key,labels]] of (selectOptions[tool.slug] || []).entries()) {
  if(options[key]===undefined)continue;
  const label=labels[String(options[key])] || String(options[key]);
  const control=page.getByRole('combobox').nth(index);
  await control.click();await page.getByRole('option',{name:label,exact:true}).click();await expect(control).toHaveText(label);
 }
 const key=textOption[tool.slug];
 if(key && options[key]!==undefined) {
  const input=page.locator('.racira-page-container.pt-3 input:not([type]),.racira-page-container.pt-3 input[type="text"]').first();
  await input.fill(String(options[key]));await input.blur();
 }
 if(tool.slug==='random-password-generator') {
  await page.getByRole('spinbutton').fill(String(options.len));
  for(const [index,key] of ['upper','lower','digit','sym'].entries()) await page.getByRole('checkbox').nth(index).setChecked(Boolean(options[key]));
 }
}

test.use({viewport:{width:375,height:812},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true,timezoneId:'UTC'});
for(const tool of selected) test(`${tool.slug}: every documented example matches the real UI`,async({page},info)=>{
 test.setTimeout(240000);
 const errors:string[]=[],requests:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>requests.push(r.url()+' '+(r.postData()||'')));
 const seeded=tool.examples.find(e=>e.randomBytes || e.randomWords);
 if(seeded) await page.addInitScript(({bytes,words})=>{
  const native=crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues=(array:any)=>{
   if(bytes && array instanceof Uint8Array && array.length===32) {
    const value=atob(bytes.replace(/-/g,'+').replace(/_/g,'/')+'=');array.set([...value].map(c=>c.charCodeAt(0)));return array;
   }
   if(words && array instanceof Uint32Array && array.length===words.length){array.set(words);return array;}
   return native(array);
  };
 },{bytes:seeded.randomBytes,words:seeded.randomWords});
 const response=await page.goto('/developers/'+tool.slug,{waitUntil:'domcontentloaded',timeout:180000});
 expect(response?.status()).toBe(200);
 const html=await response!.text();
 expect(html).toContain('seo-prose');
 expect(html).toContain(`What ${tool.name} does`);
 await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',tool.description);
 await expect(page.locator('.seo-prose h2').first()).toHaveText(`What ${tool.name} does`);
 await page.waitForFunction(()=>{const el=document.querySelector('.racira-page-container.pt-3 textarea,.racira-page-container.pt-3 input,.racira-page-container.pt-3 button');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'));});
 const records=[];
 for(const example of tool.examples) {
  await settings(page,tool,example);
  if(example.viaUpload)await page.locator('input[type=file]').setInputFiles({name:'example.txt',mimeType:'text/plain',buffer:Buffer.from(example.input||'')});
  else if(example.input!==undefined && await page.locator('textarea').count())await page.locator('textarea').nth(0).fill(example.input);
  if(example.secondInput!==undefined)await page.locator('textarea').nth(1).fill(example.secondInput);
  if(await page.getByRole('button',{name:'Generate',exact:true}).count())await page.getByRole('button',{name:'Generate',exact:true}).click();
  const root=page.locator('.racira-page-container.pt-3');
  const output=root.locator('pre').first();
  if(example.error) {
   await expect(root.locator('div[class*="border-destructive/40"] pre')).toBeVisible();
   if(!example.anyError)await expect(output).toContainText(example.error);
  } else if(!example.output) {
   await expect(root.locator('pre')).toHaveCount(0);
   await expect(root).not.toContainText('Computing');
  } else {
   if(tool.slug==='markdown-previewer')await expect(root.locator('div.h-72')).toHaveJSProperty('innerHTML',example.output);
   else if(tool.slug==='svg-clip-path-generator') {
    await expect(root.locator('svg[aria-label="'+String(example.options!.shape)+' clip-path preview"]')).toBeVisible();
   } else if(example.outputPrefix)await expect.poll(async()=>normal(await output.textContent()||'')).toContain(normal(example.output));
   else await expect.poll(async()=>normal(await output.textContent()||'')).toBe(normal(example.output));
   const copy=page.getByRole('button',{name:'Copy output',exact:true});
   await copy.evaluate(element=>element.scrollIntoView({block:'center'}));
   await copy.click();
   let copied=clipboardNormal(await page.evaluate(()=>navigator.clipboard.readText()));
   if(example.normalizeSvgId){const id=/clipPath id="([^"]+)"/.exec(copied)?.[1];expect(id).toBeTruthy();expect(copied).toContain(`clip-path="url(#${id})"`);copied=copied.replaceAll(id!,'clip-demo');}
   if(example.outputPrefix)expect(copied).toContain(clipboardNormal(example.output));else expect(copied).toBe(clipboardNormal(example.output));
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);
   const file=info.outputPath(`${records.length}.txt`);await download.saveAs(file);
   let saved=normal(fs.readFileSync(file,'utf8'));
   if(example.normalizeSvgId){const id=/clipPath id="([^"]+)"/.exec(saved)?.[1];saved=saved.replaceAll(id!,'clip-demo');}
   if(example.outputPrefix)expect(saved).toContain(normal(example.output));else expect(saved).toBe(normal(example.output));
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(new URL(page.url()).search).toBe('');
  expect(new URL(page.url()).hash).toBe('');
  records.push({example:example.title,result:'PASS',width:375});
 }
 expect(requests.filter(r=>r.includes('resource.example.invalid'))).toEqual([]);
 for(const e of tool.examples)if(e.input && e.input.length>10)expect(requests.some(r=>r.includes(e.input!)||r.includes(encodeURIComponent(e.input!)))).toBe(false);
 expect(errors).toEqual([]);
 await info.attach('worked-example-results.json',{body:JSON.stringify(records,null,2),contentType:'application/json'});
});

test('Developer-related trust pages render corrected disclosures at 375px',async({page})=>{
 const checks:Record<string,string>={'/about':'Finance contact form','/contact':'timing is not guaranteed','/privacy-policy':'Reset and Clear input','/terms-of-service':'Third-party libraries','/disclaimer':'JWT decoding does not verify a signature'};
 for(const [url,text]of Object.entries(checks)) {
  const response=await page.goto(url,{waitUntil:'domcontentloaded'});expect(response?.status()).toBe(200);
  await expect(page.locator('main')).toContainText(text);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
 }
});
