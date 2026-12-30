import {test,expect} from '@playwright/test';

test('upload immediately invalidates the previous result and shows processing feedback', async ({page}, info) => {
  await page.addInitScript(() => {
    const read = FileReader.prototype.readAsArrayBuffer;
    FileReader.prototype.readAsArrayBuffer = function(file) { setTimeout(() => read.call(this,file),1500); };
  });
  await page.goto('/developers/yaml-validator');
  await page.locator('textarea').fill('a: 1');
  const root=page.locator('.racira-page-container.pt-3');
  await expect(root.locator('pre')).toHaveText('✓ Valid YAML');
  await page.locator('input[type=file]').setInputFiles({name:'next.yaml',mimeType:'text/plain',buffer:Buffer.from('items: [1, 2]')});
  await expect(root).toContainText('Computing');
  await expect(root.locator('pre')).toHaveCount(0);
  await page.getByRole('button',{name:'Copy output',exact:true}).click();
  await expect(page.getByText('Wait for processing to finish',{exact:true})).toBeVisible();
  await expect(root.locator('pre')).toHaveText('✓ Valid YAML');
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);
  const file=info.outputPath('validated.txt');await download.saveAs(file);
  expect((await import('node:fs')).readFileSync(file,'utf8')).toBe('✓ Valid YAML');
});
import {createHash} from 'node:crypto';
test('an older asynchronous hash cannot overwrite the current input',async({page})=>{
 await page.addInitScript(()=>{const digest=crypto.subtle.digest.bind(crypto.subtle);crypto.subtle.digest=async(algorithm,data)=>{const value=await digest(algorithm,data);if(new TextDecoder().decode(data as ArrayBuffer)==='older input'){(window as any).__olderStarted=true;await new Promise(resolve=>setTimeout(resolve,1200));}return value;};});
 await page.goto('/developers/hash-generator',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>{const el=document.querySelector('textarea');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'));});
 await page.locator('textarea').fill('older input');await page.waitForFunction(()=>(window as any).__olderStarted);
 await page.locator('textarea').fill('newer input');const expected=createHash('sha256').update('newer input').digest('hex');const pre=page.locator('.racira-page-container.pt-3 pre');await expect(pre).toHaveText(expected);await page.waitForTimeout(1400);await expect(pre).toHaveText(expected);
});
test('a valid re-upload recovers after a rejected encoding even when text is unchanged',async({page})=>{
 await page.goto('/developers/hash-generator',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>{const el=document.querySelector('textarea');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'));});const file=page.locator('input[type=file]'),pre=page.locator('.racira-page-container.pt-3 pre'),digest=createHash('sha256').update('abc').digest('hex');
 await file.setInputFiles({name:'valid.txt',mimeType:'text/plain',buffer:Buffer.from('abc')});await expect(pre).toHaveText(digest);
 await file.setInputFiles({name:'legacy.txt',mimeType:'text/plain',buffer:Buffer.from([0xe9])});await expect(pre).toContainText('Upload needs a UTF-8 text file');
 await file.setInputFiles({name:'valid.txt',mimeType:'text/plain',buffer:Buffer.from('abc')});await expect(pre).toHaveText(digest);
});
test('server-rendered inputs cannot accept text before tool hydration',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});try{const page=await context.newPage();await page.goto('/developers/json-formatter',{waitUntil:'domcontentloaded'});await expect(page.locator('textarea')).toBeDisabled();await expect(page.getByRole('button',{name:'Copy output',exact:true})).toBeDisabled();}finally{await context.close();}
});
