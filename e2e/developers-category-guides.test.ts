import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import guides from '../src/domains/developers/category-guides.json';
import manifest from '../src/generated/live-manifest.json';

test.use({viewport:{width:375,height:812}, timezoneId:'UTC'});

test('mobile category menus, theme toggle and footer destinations work at 375px', async ({page,request}) => {
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  for(const path of ['/','/developers']) {
    await page.goto(path);
    await page.getByRole('button',{name:'Toggle menu',exact:true}).click();
    await expect(page.getByRole('button',{name:'Toggle Theme',exact:true})).toBeVisible();
    for(const href of await page.locator('header a,footer a').evaluateAll(links=>links.map(link=>link.getAttribute('href')).filter(Boolean))) {
      expect(href).not.toMatch(/^\/(games|photo|3d|seo|design|animator|image|productivity|video)(\/|$)/);
      if(href!.startsWith('/'))expect((await request.get(href!.split('#')[0]||'/')).status()).toBe(200);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
    const dark=await page.evaluate(()=>document.documentElement.classList.contains('dark'));
    await page.getByRole('button',{name:'Toggle Theme',exact:true}).click();
    await expect.poll(()=>page.evaluate(()=>document.documentElement.classList.contains('dark'))).toBe(!dark);
    for(const href of ['/about','/contact','/privacy-policy','/terms-of-service','/disclaimer'])await expect(page.locator(`footer a[href="${href}"]`)).toHaveCount(1);
    await page.getByRole('button',{name:'Toggle menu',exact:true}).click();
    await page.getByRole('button',{name:'Toggle menu',exact:true}).click();
    await expect(page.getByRole('button',{name:'Toggle Theme',exact:true})).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('Calculator hub breadcrumb and search navigate without client errors', async ({page}) => {
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.setViewportSize({width:1366,height:900});
  await page.goto('/calculator/yield-to-maturity-calculator');
  const breadcrumb=page.locator('main > div > .racira-page-container.pt-3.pb-0 nav[aria-label="breadcrumb"]:visible');
  await breadcrumb.locator('a[href="/calculator"]').click();
  await expect(page).toHaveURL(/\/calculator$/);
  await expect(page.locator('h1')).toContainText(manifest.calculator.tools.length+' Free Calculators');
  const search=page.getByRole('textbox',{name:'Search calculators',exact:true});
  await search.fill('Mortgage Recast');
  const panel=search.locator('..').locator('..');
  await panel.locator('a[href="/calculator/mortgage-recast-calculator"]').click();
  await expect(page).toHaveURL(/\/calculator\/mortgage-recast-calculator$/);
  await expect(page.locator('h1').first()).toContainText('Mortgage');
  expect(errors).toEqual([]);
});

test('category examples retain the exact tested tool fixtures', () => {
  const tools=fs.readdirSync('src/domains/developers/registry/seo/source').flatMap(file=>JSON.parse(fs.readFileSync('src/domains/developers/registry/seo/source/'+file,'utf8')).tools || []);
  expect(Object.keys(guides)).toHaveLength(10);
  expect(new Set(Object.values(guides).map(guide=>guide.description)).size).toBe(10);
  expect(new Set(Object.values(guides).map(guide=>guide.question)).size).toBe(10);
  for(const guide of Object.values(guides)) {
    if(guide.exampleSlug==='css-grid-generator')continue;
    const original=tools.find(tool=>tool.slug===guide.exampleSlug).examples.find((example:any)=>example.title===guide.example.title);
    expect(original).toBeTruthy();
    for(const key of ['input','output','options'])expect((guide.example as any)[key]).toEqual(original[key]);
    expect(Boolean((guide.example as any).outputPrefix)).toBe(Boolean(original.outputPrefix));
  }
});

test('all category guides have unique server HTML, live examples and platform margins without JavaScript', async ({browser,request}) => {
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:812}});
  const page=await context.newPage();
  try {
    for(const [slug,guide] of Object.entries(guides)) {
      const response=await page.goto('/developers/'+slug);
      expect(response?.status()).toBe(200);
      expect(await response!.text()).toContain('data-category-guide');
      await expect(page.locator('meta[name=description]')).toHaveAttribute('content',guide.description);
      await expect(page.locator('[data-category-guide]')).toContainText(guide.question);
      await expect(page.locator('[data-category-guide] pre').last()).toHaveText(guide.example.output);
      expect((await request.get('/developers/'+guide.exampleSlug)).status()).toBe(200);
      for(const width of [375,390,768,1024,1366,1536]) {
        await page.setViewportSize({width,height:812});
        const positions=await page.locator('[data-category-guide]').evaluate(element=>({left:element.getBoundingClientRect().left,width:element.getBoundingClientRect().width,scroll:document.documentElement.scrollWidth}));
        expect(positions.left).toBe(Math.max(0,(width-1280)/2)+24);
        expect(positions.width).toBe(Math.min(width,1280)-48);
        expect(positions.scroll).toBe(width);
      }
    }
  } finally {await context.close();}
});

test('every category worked example executes in its actual tool', async ({page}) => {
  const errors:string[]=[],requests:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('request',request=>requests.push(request.url()+' '+(request.postData()||'')));
  for(const guide of Object.values(guides)) {
    await page.goto('/developers/'+guide.exampleSlug);
    await page.waitForFunction(()=>{const input=document.querySelector('.racira-page-container.pt-3 input,.racira-page-container.pt-3 textarea');return input&&Object.keys(input).some(key=>key.startsWith('__reactProps'));});
    const root=page.locator('.racira-page-container.pt-3');
    if(guide.exampleSlug==='css-grid-generator') {
      for(const [index,value] of ['3','2','8'].entries())await page.getByRole('spinbutton').nth(index).fill(value);
      await expect(page.getByTestId('grid-css')).toHaveText(guide.example.output);
    } else {
      if(guide.exampleSlug==='timezone-converter')await root.locator('input:not([type=file])').fill('America/New_York');
      await page.locator('textarea').fill(guide.example.input);
      const pre=root.locator('pre').first();
      if((guide.example as any).outputPrefix)await expect.poll(async()=>(await pre.textContent()||'').startsWith(guide.example.output)).toBe(true);
      else await expect.poll(()=>pre.textContent()).toBe(guide.example.output);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
  }
  expect(requests.filter(request=>request.includes('resource.example.invalid'))).toEqual([]);
  expect(errors).toEqual([]);
});
