import {test,expect} from '@playwright/test';
import {createHmac,createHash} from 'node:crypto';
test.use({viewport:{width:375,height:812}});
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
async function field(page:any,slug:string,value:string){const el=page.locator('.racira-page-container.pt-3 input:not([type]),.racira-page-container.pt-3 input[type=text]').first();if(value.length<4000)await el.fill(value);else await el.evaluate((node:HTMLInputElement,text:string)=>{node.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(node,text);node.dispatchEvent(new Event('input',{bubbles:true}));},value);await el.blur();}
test('free-text options: Unicode, empty, unsupported and large values stay local',async({page},info)=>{
 test.setTimeout(240000);const records=[],requests:string[]=[];page.on('request',r=>requests.push(r.url()+' '+(r.postData()||'')));
 for(const slug of ['hmac-generator','jwt-generator','json-path-finder','json-to-typescript','timezone-converter']){
  const response=await page.goto('/developers/'+slug,{waitUntil:'domcontentloaded'});expect(response?.status()).toBe(200);await page.waitForFunction(()=>{const el=document.querySelector('.racira-page-container.pt-3 textarea');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'));});
  const input=slug==='jwt-generator'?'{}':slug==='json-path-finder'?'{"x":"Ada"}':slug==='json-to-typescript'?'{"id":1}':slug==='timezone-converter'?'2024-01-15T12:00:00Z':'abc';await page.locator('textarea').fill(input);
  const values=slug==='hmac-generator'||slug==='jwt-generator'?['clé🔑','','k'.repeat(100000)]:slug==='json-to-typescript'?['Custom','','!!!','X'.repeat(10000)]:slug==='json-path-finder'?['Ada','','missing','q'.repeat(20000)]:['UTC','','Bad/Zone','Z'.repeat(20000)];
  for(const value of values){await field(page,slug,value);const pre=page.locator('.racira-page-container.pt-3 pre').first();let expected:string|undefined,error=false;
   if(slug==='hmac-generator'){if(!value)error=true;else expected=createHmac('sha256',value).update('abc').digest('hex');}
   else if(slug==='jwt-generator'){if(!value)error=true;else{const data='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30';expected=data+'.'+createHmac('sha256',value).update(data).digest('base64url');}}
   else if(slug==='json-path-finder')expected=value==='Ada'?'$.x':!value?'Enter a search value above.':'No matches';
   else if(slug==='json-to-typescript')expected=`export interface ${value==='Custom'?'Custom':value.startsWith('X')?value:'Root'} {\n  "id": number;\n}\n`;
   else{error=value!=='UTC';if(!error)expected='UTC:           2024-01-15T12:00:00.000Z';}
   if(error)await expect(page.locator('.racira-page-container.pt-3 div[class*="border-destructive/40"] pre')).toBeVisible();else if(slug==='timezone-converter')await expect(pre).toContainText(expected!);else await expect.poll(async()=>hash(await pre.textContent()||'')).toBe(hash(expected!));
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);records.push({slug,optionLength:value.length,result:'PASS'});
  }
  const marker='RACIRA_OPTION_PRIVATE_4d0f67';await field(page,slug,marker);await page.waitForTimeout(350);expect(requests.some(r=>r.includes(marker))).toBe(false);expect(page.url()).not.toContain(marker);
 }
 await info.attach('free-text-options.json',{body:JSON.stringify(records,null,2),contentType:'application/json'});
});
