import {test,expect,type Page} from "@playwright/test";
import {createHmac} from "node:crypto";
import {readFile} from "node:fs/promises";
const integer='9007199254740993',decimal='0.123456789012345678901234567890';
const payload=`{"n":${integer},"d":${decimal},"text":"é😀RACIRA_B2B_PRIVATE"}`;
const token=(json:string)=>Buffer.from('{"alg":"HS256"}').toString('base64url')+'.'+Buffer.from(json).toString('base64url')+'.c2ln';
const fixtures=[
  {slug:'json-to-yaml',input:payload,fragment:decimal,invalid:'{'},
  {slug:'json-to-csv',input:'['+payload+']',fragment:decimal,invalid:'[1]'},
  {slug:'json-path-finder',input:`{"a.b":${integer},"a":{"b":1},"text":"RACIRA_B2B_PRIVATE"}`,fragment:'$["a.b"]',invalid:'{'},
  {slug:'jwt-decoder',input:token(payload),fragment:decimal,invalid:'bad.token'},
  {slug:'jwt-generator',input:payload,fragment:'',invalid:'{"a":1,"a":2}'},
  {slug:'js-object-to-json',input:`{n:${integer},d:${decimal},text:'RACIRA_B2B_PRIVATE',}`,fragment:decimal,invalid:'{a:()=>1}'},
  {slug:'yaml-to-json',input:`n: ${integer}\nd: ${decimal}\ntext: RACIRA_B2B_PRIVATE`,fragment:decimal,invalid:'x: .inf'},
  {slug:'json-diff',input:`{"n":${integer},"text":"RACIRA_B2B_PRIVATE"}`,second:'{"n":9007199254740992}',fragment:integer,invalid:'{'},
];
let errors:string[];
test.beforeEach(async({page})=>{errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})});
test.afterEach(async({page})=>{expect(errors).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)});
const out=(page:Page)=>page.locator('.racira-page-container.pt-3 pre').first();
async function open(page:Page,slug:string){const r=await page.goto('/developers/'+slug,{waitUntil:'domcontentloaded'});expect(r?.status()).toBe(200);await page.waitForFunction(()=>{const e=document.querySelector('textarea');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps'))})}
async function fill(page:Page,value:string,index=0){await page.locator('textarea').nth(index).evaluate((el,text)=>{Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')!.set!.call(el,text);el.dispatchEvent(new Event('input',{bubbles:true}))},value)}
for(const f of fixtures)test(`${f.slug}: exact precision, controls, errors and privacy in production`,async({page,context},testInfo)=>{
  await open(page,f.slug);const html=await(await page.request.get('/developers/'+f.slug)).text();expect(html).toContain('Exact Numbers and Supported Limits');
  const leaks:string[]=[];context.on('request',r=>{const raw=r.url()+String(r.postData());if(raw.includes('RACIRA_B2B_PRIVATE')||raw.includes(Buffer.from(payload).toString('base64url')))leaks.push(r.url())});
  if(f.slug==='json-path-finder')await page.locator('input:not([type=file])').first().fill(integer);
  await page.locator('input[type=file]').setInputFiles({name:'precision.txt',mimeType:'text/plain',buffer:Buffer.from(f.input)});
  if(f.second)await fill(page,f.second,1);
  if(f.slug==='jwt-generator'){
    const expectedPayload=Buffer.from(payload).toString('base64url');await expect(out(page)).toContainText(expectedPayload);
    const [h,p,s]=(await out(page).textContent()??'').split('.');expect(Buffer.from(p,'base64url').toString()).toBe(payload);expect(s).toBe(createHmac('sha256','secret').update(h+'.'+p).digest('base64url'));
  }else await expect(out(page)).toContainText(f.fragment);
  const expected=(await out(page).textContent()??'').replace(/\r\n/g,'\n');
  await page.getByRole('button',{name:'Copy output',exact:true}).click();expect((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n')).toBe(expected);
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const path=testInfo.outputPath(f.slug+'.txt');await download.saveAs(path);expect((await readFile(path,'utf8')).replace(/\r\n/g,'\n')).toBe(expected);
  await page.screenshot({path:testInfo.outputPath(f.slug+'-375.png'),fullPage:true});
  await page.getByRole('button',{name:'Clear input',exact:true}).click();await expect(page.locator('textarea').first()).toHaveValue('');
  await fill(page,f.invalid);await expect(page.locator('.racira-page-container.pt-3 .text-destructive').first()).toBeVisible();
  const largeJson=`{"rows":[${Array(2500).fill(payload).join(',')}]}`;
  let large=largeJson;
  if(f.slug==='yaml-to-json')large='rows:\n'+Array(2500).fill(`  - {n: ${integer}, d: ${decimal}}`).join('\n');
  if(f.slug==='json-to-csv')large='['+Array(2500).fill(payload).join(',')+']';
  if(f.slug==='jwt-decoder')large=token(largeJson);
  await fill(page,large);
  if(f.slug==='json-diff')await fill(page,'{}',1);
  if(f.slug==='json-path-finder')await expect(out(page)).toContainText('$.rows[2499].n');
  else if(f.slug==='jwt-generator'){
    await expect(out(page)).toContainText(Buffer.from(largeJson).toString('base64url').slice(-80));
    const [h,p,s]=(await out(page).textContent()??'').split('.');expect(Buffer.from(p,'base64url').toString()).toBe(largeJson);expect(s).toBe(createHmac('sha256','secret').update(h+'.'+p).digest('base64url'));
  }
  else await expect(out(page)).toContainText(decimal);
  expect(leaks).toEqual([]);expect(page.url()).not.toContain('RACIRA_B2B_PRIVATE');
  await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(page.locator('textarea').first()).toHaveValue('');if(f.second)await expect(page.locator('textarea').nth(1)).toHaveValue('');
});
test('json-diff: mathematical equality and distinct nearby numbers',async({page})=>{
  await open(page,'json-diff');await fill(page,'{"n":[1,1.0,1e0,-0,1e999]}');await fill(page,'{"n":[1e0,1,1.000,0,10e998]}',1);await expect(out(page)).toContainText('Identical JSON');
  await fill(page,`{"n":${decimal}}`);await fill(page,`{"n":${decimal}1}`,1);await expect(out(page)).not.toContainText('Identical JSON');await expect(out(page)).toContainText(decimal+'1');
});
test('path finder exact decimals and escaped special names',async({page})=>{
  await open(page,'json-path-finder');await page.locator('input:not([type=file])').first().fill(decimal);await fill(page,`{"a.b":${decimal},"a":{"b":0},"quote\\\"key":[${decimal}]}`);await expect(out(page)).toHaveText('$["a.b"]\n$["quote\\\"key"][0]');
});
test('jwt-decoder exact expiration retains unsupported timestamps and header numbers',async({page})=>{
  await open(page,'jwt-decoder');const h=Buffer.from(`{"alg":"HS256","n":${integer}}`).toString('base64url');await fill(page,h+'.'+Buffer.from(`{"exp":${integer},"d":${decimal}}`).toString('base64url')+'.sig');await expect(out(page)).toContainText(integer);await expect(out(page)).toContainText(decimal);await expect(page.getByTestId('tool-result-info')).toContainText('timestamp unavailable');
  await fill(page,token('{"exp":1798761600}'));await expect(page.getByTestId('tool-result-info')).toContainText('2027-01-01T00:00:00.000Z');
});
