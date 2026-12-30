import {test,expect} from '@playwright/test';
import fs from 'node:fs';
test.use({viewport:{width:375,height:812},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
test('QP file encodings, exact download boundaries, soft breaks and decoding errors',async({page},info)=>{
 await page.goto('/developers/quoted-printable-encoder',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>{const el=document.querySelector('textarea');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'));});
 const pre=page.locator('.racira-page-container.pt-3 pre'),file=page.locator('input[type=file]');
 const sample='café\r\n'+ 'é'.repeat(5000)+' \t\n';
 await file.setInputFiles({name:'utf8-bom.txt',mimeType:'text/plain',buffer:Buffer.concat([Buffer.from([0xef,0xbb,0xbf]),Buffer.from(sample)])});await expect(pre).toContainText('caf=C3=A9');
 const[d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const output=info.outputPath('qp-exact.txt');await d.saveAs(output);const encoded=fs.readFileSync(output,'utf8');
 expect(encoded.startsWith('caf=C3=A9\r\n')).toBe(true);for(const line of encoded.split(/\r\n|\r|\n/))expect(line.length).toBeLessThanOrEqual(76);expect(encoded.endsWith('=20=09\n')).toBe(true);
 await page.getByRole('combobox').click();await page.getByRole('option',{name:'Decode',exact:true}).click();await file.setInputFiles({name:'message.qp',mimeType:'text/plain',buffer:Buffer.from(encoded)});await expect.poll(async()=>await pre.textContent()).toContain('café');
 const[decodedDownload]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const decoded=info.outputPath('qp-decoded.txt');await decodedDownload.saveAs(decoded);expect(fs.readFileSync(decoded,'utf8')).toBe(sample);
 for(const bytes of [[0x63,0x61,0x66,0xe9],[0xff,0xfe,0x61,0],[0xfe,0xff,0,0x61],[0xc3]]){await file.setInputFiles({name:'unsupported.txt',mimeType:'text/plain',buffer:Buffer.from(bytes)});await expect(pre).toContainText('Upload needs a UTF-8 text file');}
 for(const input of ['=','=A','=ZZ','=E9','=C0=80','café','\u0000']){await page.locator('textarea').fill(input);await expect(page.locator('.racira-page-container.pt-3 div[class*="border-destructive/40"] pre')).toBeVisible();}
 for(const [input,expected]of [['hel=\nlo','hello'],['hel=\r\nlo','hello'],['caf=c3=a9','café']]){await file.setInputFiles({name:'soft.qp',mimeType:'text/plain',buffer:Buffer.from(input)});await expect(pre).toHaveText(expected);}
 await file.setInputFiles({name:'empty.txt',mimeType:'text/plain',buffer:Buffer.alloc(0)});await expect(pre).toHaveCount(0);
});
