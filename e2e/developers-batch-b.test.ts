import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {DEVELOPER_ALLOWLIST} from '../src/domains/developers/allowlist';
const {casesFor,textSlugs,normal}=require('./fixtures/developers-batch-b.cjs');
const hash=(text:string)=>createHash('sha256').update(normal(text)).digest('hex');
const selects:Record<string,[string,Record<string,string>][]>= {
 'json-formatter':[['indent',{'2':'2 spaces','4':'4 spaces',tab:'Tabs','0':'Minified'}]],
 'json-escape-unescape':[['mode',{escape:'Escape',unescape:'Unescape'}]],
 'hash-generator':[['algo',{}]],'hmac-generator':[['algo',{}]],'jwt-generator':[['algo',{}]],
 'base64-encoder-decoder':[['mode',{encode:'Encode',decode:'Decode'}],['variant',{std:'Standard',url:'URL-safe'}]],
 'url-encoder-decoder':[['mode',{encode:'Encode',decode:'Decode'}],['scope',{component:'Component',full:'Full URL'}]],
 'quoted-printable-encoder':[['mode',{encode:'Encode',decode:'Decode'}]],
 'sql-formatter':[['lang',{sql:'Standard SQL',mysql:'MySQL',postgresql:'PostgreSQL',sqlite:'SQLite',mariadb:'MariaDB',tsql:'T-SQL'}]],
 'line-sorter':[['order',{asc:'A→Z',desc:'Z→A'}]],'esm-commonjs-converter':[['dir',{'to-cjs':'ESM → CommonJS','to-esm':'CommonJS → ESM'}]],
};
const textOptions:Record<string,string>={'hmac-generator':'key','jwt-generator':'secret','timezone-converter':'tz','json-path-finder':'q','json-to-typescript':'rootName'};
test.use({viewport:{width:375,height:812},deviceScaleFactor:1.25,timezoneId:'UTC',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
async function open(page:Page,slug:string){const r=await page.goto('/developers/'+slug,{waitUntil:'domcontentloaded',timeout:120000});expect(r?.status()).toBe(200);await page.waitForFunction(()=>{const x=document.querySelector('.racira-page-container.pt-3 textarea,.racira-page-container.pt-3 input,.racira-page-container.pt-3 button');return x&&Object.keys(x).some(k=>k.startsWith('__reactProps'));});return r!;}
async function options(page:Page,slug:string,values:Record<string,any>){
 for(const [i,[key,labels]]of (selects[slug]||[]).entries()){if(values[key]===undefined)continue;const label=labels[values[key]]||values[key],control=page.getByRole('combobox').nth(i);if(await control.textContent()!==label){await control.click();await page.getByRole('option',{name:label,exact:true}).click();}await expect(control).toHaveText(label);}
 const key=textOptions[slug];if(key&&values[key]!==undefined){const el=page.locator('.racira-page-container.pt-3 input:not([type]),.racira-page-container.pt-3 input[type=text]').first();await el.fill(String(values[key]));await el.blur();}
}
async function output(page:Page):Promise<string>{const copy=page.getByRole('button',{name:'Copy output',exact:true});await copy.evaluate(element=>element.scrollIntoView({block:'center'}));await copy.click();return normal(await page.evaluate(()=>navigator.clipboard.readText()));}
async function fillInput(page:Page,index:number,value:string){const el=page.locator('textarea').nth(index);if(value.length<4000)await el.fill(value);else await el.evaluate((node,text)=>{Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')!.set!.call(node,text);node.dispatchEvent(new Event('input',{bubbles:true}));},value);}
async function noExport(page:Page){await page.evaluate(()=>navigator.clipboard.writeText('unchanged-audit-clipboard'));await page.getByRole('button',{name:'Copy output',exact:true}).click();expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe('unchanged-audit-clipboard');const pending=page.waitForEvent('download',{timeout:250}).catch(()=>null);await page.getByRole('button',{name:'Download',exact:true}).click();expect(await pending).toBeNull();}
async function clearing(page:Page,c:any){const reset=page.getByRole('button',{name:'Reset',exact:true}),available=await reset.count();const selected=await page.getByRole('combobox').allTextContents();if(available){await reset.evaluate(element=>element.scrollIntoView({block:'center'}));await reset.click();for(const el of await page.locator('textarea').all())await expect(el).toHaveValue('');expect(await page.getByRole('combobox').allTextContents()).toEqual(selected);}await fillInput(page,0,c.input);if(c.secondInput!==undefined)await fillInput(page,1,c.secondInput);await page.getByRole('button',{name:'Clear input',exact:true}).click();await expect(page.locator('textarea').first()).toHaveValue('');if(await page.getByRole('button',{name:'Clear',exact:true}).count()){await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.locator('textarea').nth(1)).toHaveValue('');}return {reset:available?'PASS':'N/A: no reset control without input or output',clear:'PASS'};}
async function assertCase(page:Page,slug:string,c:any,info:any,index:number,upload=false){
 if(c.browserExpected!==undefined)c={...c,error:false,expected:c.browserExpected};
 const root=page.locator('.racira-page-container.pt-3');await options(page,slug,c.options||{});
 if(upload)await page.locator('input[type=file]').setInputFiles({name:`audit-${c.kind}.txt`,mimeType:'text/plain',buffer:Buffer.from(c.input)});
 else await fillInput(page,0,c.input);
 if(c.secondInput!==undefined)await fillInput(page,1,c.secondInput);
 const pre=root.locator('pre').first();
 if(c.error){await expect(root.locator('div[class*="border-destructive/40"] pre')).toBeVisible();await noExport(page);return {error:await pre.textContent(),copyNoOp:true,downloadNoOp:true};}
 if(c.expected===''&&!c.check){await expect(root.locator('pre')).toHaveCount(0);await expect(root).not.toContainText('Computing');await noExport(page);return {empty:true,copyNoOp:true,downloadNoOp:true};}
 const expected=c.expected;
 if(slug==='markdown-previewer')await expect(root.locator('div.h-72')).toHaveJSProperty('innerHTML',expected,{timeout:30000});
 else if(c.check==='currentDate')await expect.poll(async()=>{const s=await pre.textContent()||'';return Math.abs(new Date(/^UTC:\s+(.*)$/m.exec(s)?.[1]||'').getTime()-Date.now())<10000;}).toBe(true);
 else if(c.check==='sqlTokens'||c.check==='prismaTokens')await expect.poll(async()=>(await pre.textContent()||'').replace(/\s/g,'').toLowerCase()).toBe(expected.replace(/\s/g,'').toLowerCase());
 else if(c.prefix)await expect.poll(async()=>(await pre.textContent()||'').startsWith(expected)).toBe(true);
 else await expect.poll(async()=>hash(await pre.textContent()||''),{timeout:30000}).toBe(hash(expected));
 const copied=await output(page);
 const check=(actual:string)=>{if(c.check==='currentDate')expect(actual).toContain('Your local:');else if(c.check==='sqlTokens'||c.check==='prismaTokens')expect(actual.replace(/\s/g,'').toLowerCase()).toBe(expected.replace(/\s/g,'').toLowerCase());else if(c.prefix)expect(actual.startsWith(expected)).toBe(true);else expect(hash(actual)).toBe(hash(expected));};
 check(copied);
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const file=info.outputPath(`${index}.txt`);await download.saveAs(file);const saved=normal(fs.readFileSync(file,'utf8'));check(saved);
 return {outputLength:copied.length,sha256:hash(copied),download:true,copy:true,invalidMeaning:c.invalidMeaning};
}
for(const slug of textSlugs)test(`${slug}: complete text/options/file matrix`,async({page},info)=>{
 page.setDefaultTimeout(10000);
 test.setTimeout(420000);const records:any[]=[],failures:any[]=[],errors:string[]=[],requests:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>requests.push(r.url()+' '+(r.postData()||'')));
 const response=await open(page,slug);const html=await response.text();expect(html).toContain('seo-prose');
 const cases=casesFor(slug);
 for(const c of cases){try{const result=await assertCase(page,slug,c,info,records.length);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);expect(new URL(page.url()).search).toBe('');const cleared=await clearing(page,c);records.push({name:c.name,kind:c.kind,inputLength:c.input.length,status:'PASS',...result,...cleared});}catch(e){const failure={name:c.name,kind:c.kind,status:'FAIL',message:String(e).slice(0,1200)};records.push(failure);failures.push(failure);}}
 for(const kind of ['valid','empty','large']){const c=cases.find((s:any)=>s.kind===kind);if(!c)continue;try{const result=await assertCase(page,slug,c,info,records.length,true);records.push({name:'Upload/'+kind,status:'PASS',...result});}catch(e){const failure={name:'Upload/'+kind,status:'FAIL',message:String(e).slice(0,1000)};records.push(failure);failures.push(failure);}}
 // Unsupported byte encodings are observed explicitly, without treating the
 // legacy FileReader replacement policy as a fabricated parser failure.
 await page.locator('input[type=file]').setInputFiles({name:'invalid-utf8.txt',mimeType:'text/plain',buffer:Buffer.from([0xff,0xfe,0x61,0])});await page.waitForTimeout(350);
 records.push({name:'Upload/unsupported-encoding',inputValue:await page.locator('textarea').first().inputValue(),policy:process.env.BATCH_B_FIXED?'strict UTF-8':'baseline browser text decoding',body:(await page.locator('.racira-page-container.pt-3').innerText()).slice(0,250)});
 if(process.env.BATCH_B_FIXED)await expect(page.locator('.racira-page-container.pt-3 pre')).toContainText('Upload needs a UTF-8 text file');
 const marker='RACIRA_AUDIT_PRIVATE_MARKER_b15_45f867';await page.locator('textarea').first().fill(marker);if(await page.locator('textarea').count()>1)await page.locator('textarea').nth(1).fill(marker);await page.waitForTimeout(400);
 expect(requests.filter(s=>s.includes(marker))).toEqual([]);expect(page.url()).not.toContain(marker);
 await page.getByRole('button',{name:'Clear input',exact:true}).click();await expect(page.locator('textarea').first()).toHaveValue('');
 if(await page.getByRole('button',{name:'Clear',exact:true}).count()){await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.locator('textarea').nth(1)).toHaveValue('');}
 await page.locator('textarea').first().fill('reset sentinel');await page.getByRole('button',{name:'Reset',exact:true}).click();for(const el of await page.locator('textarea').all())await expect(el).toHaveValue('');
 await page.evaluate(()=>navigator.clipboard.writeText('no-output sentinel'));await page.getByRole('button',{name:'Copy output',exact:true}).click();
 // Some tools compute meaningful empty-input output; that is checked above.
 expect(errors).toEqual([]);
 await info.attach('matrix.json',{body:JSON.stringify({slug,records,failures,consoleErrors:errors,requestsContainingMarker:requests.filter(s=>s.includes(marker))},null,2),contentType:'application/json'});
 expect(failures).toEqual([]);
});

test('all 34 tools: page margins, SSR, metadata and 375px',async({page},info)=>{
 test.setTimeout(240000);const slugs=DEVELOPER_ALLOWLIST;
 const titles=new Set(),descriptions=new Set(),records=[];
 for(const slug of slugs){const response=await open(page,slug);const html=await response.text();expect(html).toMatch(/<div class="seo-prose">[\s\S]*?<h2>[^<]+<\/h2>/);const description=await page.locator('meta[name=description]').getAttribute('content');const title=await page.title();expect(titles.has(title)).toBe(false);expect(descriptions.has(description)).toBe(false);titles.add(title);descriptions.add(description);
 for(const width of [1536,1366,1024,768,390,375]){await page.setViewportSize({width,height:812});const data=await page.evaluate(()=>{const h=document.querySelector('h1')!,footer=document.querySelector('footer a')!;return {header:h.parentElement!.parentElement!.getBoundingClientRect().left,heading:h.getBoundingClientRect().left,footer:footer.getBoundingClientRect().left,scroll:document.documentElement.scrollWidth};});const left=Math.max(0,(width-1280)/2)+24;expect(data.header).toBeCloseTo(left,1);expect(data.heading).toBeCloseTo(left+64,1);expect(data.footer).toBeCloseTo(left,1);expect(data.scroll).toBeLessThanOrEqual(width);records.push({slug,width,...data});}}
 await info.attach('margin-matrix.json',{body:JSON.stringify(records,null,2),contentType:'application/json'});
});

test('password: all character-set combinations and numeric bounds',async({page},info)=>{
 await open(page,'random-password-generator');const records:any[]=[];let failures=0;
 for(let mask=0;mask<16;mask++){for(let i=0;i<4;i++)await page.getByRole('checkbox').nth(i).setChecked(Boolean(mask&(1<<i)));await page.getByRole('spinbutton').fill('20');await page.getByRole('button',{name:'Generate',exact:true}).click();if(!mask){await expect(page.locator('.racira-page-container.pt-3')).toContainText('Select at least one character set');continue;}const pre=page.locator('.racira-page-container.pt-3 pre');await expect(pre).toHaveText(/.{20}/);const value=await output(page),alphabet=[mask&1?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':'',mask&2?'abcdefghijklmnopqrstuvwxyz':'',mask&4?'0123456789':'',mask&8?'!@#$%^&*()-_=+[]{}':''].join('');expect(value.length).toBe(20);expect([...value].every(c=>alphabet.includes(c))).toBe(true);records.push({mask,length:value.length,alphabet:true});}
 await page.getByRole('checkbox').first().check();
 for(const n of ['4','128','4.5','','0','-1','129','1000000000']){await page.getByRole('spinbutton').fill(n);await page.getByRole('button',{name:'Generate',exact:true}).click();await page.waitForTimeout(250);const result=await page.locator('.racira-page-container.pt-3 pre').textContent()||'';const valid=n==='4'||n==='128';const pass=valid?result.length===Number(n):result.includes('Length must be a whole number');records.push({lengthSetting:n,status:pass?'PASS':'FAIL',result:valid?{length:result.length}:result.slice(0,120)});if(!valid&&pass)await noExport(page);if(!pass)failures++;}
 await page.getByRole('spinbutton').fill('20');await page.getByRole('button',{name:'Generate',exact:true}).click();const before=await output(page);await page.getByRole('button',{name:'Regenerate',exact:true}).click();await expect.poll(async()=>output(page)).not.toBe(before);
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const file=info.outputPath('password.txt');await d.saveAs(file);expect(normal(fs.readFileSync(file,'utf8'))).toBe(await output(page));await info.attach('password-matrix.json',{body:JSON.stringify(records,null,2),contentType:'application/json'});expect(failures).toBe(0);
});

test('PKCE and SVG: all options, Generate, Regenerate, Copy and Download',async({page},info)=>{
 await open(page,'pkce-generator');for(const button of ['Generate','Regenerate']){const pre=page.locator('.racira-page-container.pt-3 pre');await expect(pre).toContainText('code_challenge_method=S256');const before=await pre.textContent();await page.getByRole('button',{name:button,exact:true}).click();await expect(pre).not.toHaveText(before!);const value=await output(page),fields=Object.fromEntries(value.split('\n').map(s=>s.split('=')));expect(fields.code_verifier).toMatch(/^[A-Za-z0-9_-]{43}$/);expect(fields.code_challenge).toBe(createHash('sha256').update(fields.code_verifier).digest('base64url'));const[d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const file=info.outputPath(button+'.txt');await d.saveAs(file);expect(normal(fs.readFileSync(file,'utf8'))).toBe(value);}
 await open(page,'svg-clip-path-generator');for(const shape of ['Random shape','Circle','Triangle','Star']){await page.getByRole('combobox').click();await page.getByRole('option',{name:shape,exact:true}).click();for(const button of ['Generate','Regenerate']){await page.getByRole('button',{name:button,exact:true}).click();await expect(page.locator('.racira-page-container.pt-3 svg[aria-label$="clip-path preview"]')).toBeVisible();const value=await output(page),id=/clipPath id="([^"]+)"/.exec(value)![1];expect(value).toContain(`clip-path="url(#${id})"`);if(shape!=='Random shape')expect(value).toContain(`aria-label="${shape.toLowerCase()} clip-path preview"`);const[d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const file=info.outputPath(shape+'-'+button+'.svg');await d.saveAs(file);expect(normal(fs.readFileSync(file,'utf8'))).toBe(value);}}
});
