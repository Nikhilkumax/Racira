import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { infoCases } from "./developers-info-cases";

let errors:string[];
test.beforeEach(async({page})=>{
  errors=[];page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
});
test.afterEach(async({page})=>{
  expect(errors).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
async function open(page:Page,slug:string){
  const r=await page.goto(`/developers/${slug}`,{waitUntil:"domcontentloaded"});expect(r?.status()).toBe(200);
  await page.waitForFunction(()=>{const e=document.querySelector('textarea,button');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps'))});
}
const out=(page:Page)=>page.locator('.racira-page-container.pt-3 pre').first();
const normalize=(s:string)=>s.replace(/\r\n/g,'\n');
async function run(page:Page){
  const button=page.getByRole('button',{name:'Run',exact:true});
  if(await button.count())await button.click();
}
for(const c of infoCases)test(`${c.slug}: production result.info is visible plain text`,async({page,context},testInfo)=>{
  const requests:string[]=[];context.on('request',r=>{if(r.url().includes('RACIRA_B2_info'))requests.push(r.url())});
  await context.route('**/*RACIRA_B2_info*',r=>r.fulfill({body:'test'}));
  await open(page,c.slug);
  if('option' in c)await page.locator('input:not([type=file])').first().fill(c.option);
  if('input' in c)await page.locator('textarea').first().fill(c.input);
  if('second' in c)await page.locator('textarea').nth(1).fill(c.second);
  if('generate' in c)await page.getByRole('button',{name:'Generate',exact:true}).click();
  else await run(page);
  const info=page.getByTestId('tool-result-info');await expect(info).toContainText(c.info);
  expect(await info.locator('*').count()).toBe(0);expect(requests).toEqual([]);
  expect(await page.evaluate(()=>(globalThis as Record<string,unknown>).__b2)).toBeUndefined();
  await page.screenshot({path:testInfo.outputPath(c.slug+'-info-375.png'),fullPage:true});
});

const cases=[
  {slug:'csv-to-json',input:'name,note,n\nAda,"line one\nline ""two""",9007199254740993',fragment:'9007199254740993'},
  {slug:'json-to-typescript',input:'{"a-b":[1,"x"],"a_b":{"v":null}}',fragment:'(number | string)[]'},
  {slug:'json-formatter',input:'{"n":9007199254740993,"d":0.123456789012345678901234567890}',fragment:'0.123456789012345678901234567890'},
  {slug:'json-validator',input:'{"n":9007199254740993,"d":0.123456789012345678901234567890}',fragment:'0.123456789012345678901234567890'},
  {slug:'json-diff',input:'{"n":9007199254740992}',second:'{"n":9007199254740993}',fragment:'9007199254740992 → 9007199254740993'},
];
for(const c of cases)test(`${c.slug}: exact output, controls, errors, privacy and large input`,async({page,context},testInfo)=>{
  await open(page,c.slug);
  const html=await (await page.request.get(`/developers/${c.slug}`)).text();expect(html).toContain('class="seo-prose"');
  const leaked:string[]=[];context.on('request',r=>{if((r.url()+String(r.postData())).includes('RACIRA_B2_PRIVATE'))leaked.push(r.url())});
  await page.locator('input[type=file]').setInputFiles({name:'input.txt',mimeType:'text/plain',buffer:Buffer.from(c.input)});
  if(c.second)await page.locator('textarea').nth(1).fill(c.second);
  await run(page);
  await expect(out(page)).toContainText(c.fragment);
  const expected=normalize(await out(page).textContent()??'');
  await page.getByRole('button',{name:'Copy output',exact:true}).click();expect(normalize(await page.evaluate(()=>navigator.clipboard.readText()))).toBe(expected);
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);
  const path=testInfo.outputPath(c.slug+'.txt');await download.saveAs(path);expect(normalize(await readFile(path,'utf8'))).toBe(expected);
  await page.getByRole('button',{name:'Clear input',exact:true}).click();await expect(page.locator('textarea').first()).toHaveValue('');
  await page.locator('textarea').first().fill(c.slug==='csv-to-json'?'a,a\n1,2':'{"a":1,"a":2}');
  await run(page);await expect(page.getByTestId('tool-result-info')).toHaveCount(0);
  await expect(page.locator('.racira-page-container.pt-3')).toContainText(c.slug==='csv-to-json'?'Duplicate CSV headers':'duplicate key');
  await page.locator('textarea').first().fill(c.slug==='csv-to-json'?'a,b\n1':'{');
  await run(page);await expect(page.locator('.racira-page-container.pt-3')).toContainText(c.slug==='csv-to-json'?'fields; expected':'Invalid JSON');
  const large=c.slug==='csv-to-json'?'a,b\n'+Array(2000).fill('RACIRA_B2_PRIVATE,9007199254740993').join('\n'):'['+Array(2000).fill('{"tag":"RACIRA_B2_PRIVATE","n":9007199254740993}').join(',')+']';
  await page.locator('textarea').first().evaluate((el,text)=>{Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')!.set!.call(el,text);el.dispatchEvent(new Event('input',{bubbles:true}))},large);
  if(c.second)await page.locator('textarea').nth(1).fill('[]');
  await run(page);await expect(page.getByTestId('tool-result-info')).toBeVisible();
  await expect(out(page)).toContainText(c.slug==='json-to-typescript'?'interface':'RACIRA_B2_PRIVATE');
  expect(leaked).toEqual([]);expect(page.url()).not.toContain('RACIRA_B2_PRIVATE');
  await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(page.locator('textarea').first()).toHaveValue('');
  if(c.second)await expect(page.locator('textarea').nth(1)).toHaveValue('');
  await expect(page.getByTestId('tool-result-info')).toHaveCount(0);
});
