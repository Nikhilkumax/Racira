import { test, expect } from '@playwright/test';
import { publicTools } from '../src/domains/developers/registry';

test('clipboard failure and empty exports give visible feedback', async ({page}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async () => {throw new DOMException('Blocked for audit','NotAllowedError');};
  });
  await page.goto('/developers/base64-encoder-decoder');
  await page.waitForFunction(() => {const input=document.querySelector('textarea');return input&&Object.keys(input).some(key=>key.startsWith('__reactProps'));});
  await expect(page.locator('.racira-page-container.pt-3')).not.toContainText('Computing');
  await page.getByRole('button',{name:'Download',exact:true}).click();
  await expect(page.getByText('Nothing to download',{exact:true})).toBeVisible();
  await page.locator('textarea').fill('abc');
  await expect(page.locator('.racira-page-container.pt-3 pre')).toHaveText('YWJj');
  await page.getByRole('button',{name:'Copy output',exact:true}).click();
  await expect(page.getByText('Could not copy',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
});

test('Developer search covers exactly 34 public tools and keeps queries local', async ({page}) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url() + ' ' + (request.postData() || '')));
  await page.goto('/developers');
  const search = page.getByRole('textbox', {name:'Search 34 developer tools...'});
  await page.waitForFunction(() => {const input=document.querySelector('input');return input&&Object.keys(input).some(key=>key.startsWith('__reactProps'));});
  const panel = search.locator('..').locator('..');
  expect(publicTools).toHaveLength(34);
  for (const tool of publicTools) {
    await search.fill(tool.name);
    await expect(panel.locator(`a[href="/developers/${tool.slug}"]`)).toBeVisible();
    for (const href of await panel.locator('a').evaluateAll(links => links.map(link=>link.getAttribute('href')))) {
      expect(publicTools.some(tool => href === '/developers/' + tool.slug)).toBe(true);
    }
  }
  for (const name of ['Regex Tester', 'Bcrypt Generator', 'Unix Timestamp Converter', 'RACIRA_PRIVATE_SEARCH_72481']) {
    await search.fill(name); await expect(panel).toContainText('No tools found');
  }
  await page.waitForTimeout(600);
  expect(requests.some(request => request.includes('RACIRA_PRIVATE_SEARCH_72481'))).toBe(false);
  expect(new URL(page.url()).search).toBe('');
  await page.keyboard.press('Escape');
  await expect(panel.locator('div.absolute')).toHaveCount(0);
});

test('UUID published format example through the real generator and export controls', async ({ page }) => {
  // Deterministic randomness reproduces the illustrative value; production
  // randomness is exercised separately for both UUID and ULID in batch1.
  await page.addInitScript(() => {
    crypto.randomUUID = () => '00112233-4455-4677-8899-aabbccddeeff';
  });
  const response = await page.goto('/developers/uuid-generator');
  expect(await response!.text()).toContain('Worked example: one uppercase UUID');
  await page.waitForFunction(() => {const el=document.querySelector('input[type=number]');return el && Object.keys(el).some(k=>k.startsWith('__reactProps'));});
  await page.getByRole('combobox').nth(1).click();
  await page.getByRole('option', {name:'UPPERCASE',exact:true}).click();
  await page.getByRole('spinbutton').fill('1');
  await page.getByRole('button', {name:'Generate',exact:true}).click();
  await expect(page.locator('.racira-page-container.pt-3 pre').first()).toHaveText('00112233-4455-4677-8899-AABBCCDDEEFF');
  await page.getByRole('button', {name:'Copy output',exact:true}).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('00112233-4455-4677-8899-AABBCCDDEEFF');
});

test('requested quoted-printable known answers, hard breaks and recovery', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/developers/quoted-printable-encoder');
  const input = page.locator('textarea').first();
  await expect(input).toBeVisible();
  const pre = page.locator('.racira-page-container.pt-3 pre');
  for (const [raw, encoded] of [
    ['a=b', 'a=3Db'], ['café', 'caf=C3=A9'], ['₹100', '=E2=82=B9100'],
    ['end ', 'end=20'], ['a'.repeat(100), 'a'.repeat(75) + '=\r\n' + 'a'.repeat(25)],
    ['one\ntwo', 'one\ntwo'],
  ]) {
    await input.fill(raw);
    await expect.poll(() => pre.textContent()).toBe(encoded);
  }
  await page.getByRole('combobox').click();
  await page.getByRole('option', { name: 'Decode', exact: true }).click();
  for (const [encoded, raw] of [['caf=C3=A9', 'café'], ['hel=\r\nlo', 'hello']]) {
    await input.fill(encoded); await expect(pre).toHaveText(raw);
  }
  await input.fill('=ZZ'); await expect(pre).toContainText('Invalid quoted-printable escape');
  await input.fill('caf=C3=A9'); await expect(pre).toHaveText('café');
  expect(errors).toEqual([]);
});

test('certified CMP gate, denied defaults, consent and clean click navigation', async ({ page }) => {
  // Stub only the provider response, not application behavior. Real regional
  // message publication and provider integration remain a live manual check.
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.route('https://fundingchoicesmessages.google.com/**', route => route.fulfill({
    contentType: 'application/javascript',
    body: `window.__tcfapi=function(cmd,v,cb){window.auditConsent=cb;cb({eventStatus:'tcloaded',cmpStatus:'loaded',gdprApplies:true,purpose:{consents:{1:false}},vendor:{consents:{755:false}}},true)}`,
  }));
  await page.route('https://pagead2.googlesyndication.com/**', route => route.fulfill({ contentType: 'application/javascript', body: 'window.auditAdExecuted=true;' }));
  await page.goto('/developers/json-formatter');
  await page.waitForFunction(() => Boolean((window as any).auditConsent));
  expect(requests.some(url => url.includes('adsbygoogle.js'))).toBe(false);
  expect(await page.evaluate(() => Array.from((window as any).dataLayer[0]))).toEqual(['consent', 'default', {
    ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  }]);
  await page.evaluate(() => (window as any).auditConsent({eventStatus:'useractioncomplete',cmpStatus:'loaded',gdprApplies:true,purpose:{consents:{1:true}},vendor:{consents:{755:true}}},true));
  await page.waitForFunction(() => (window as any).auditAdExecuted === true);
  await page.locator('footer a[href="/privacy-policy"]').click();
  await expect(page).toHaveURL(/\/privacy-policy$/);
  expect(await page.evaluate(() => Boolean((window as any).auditAdExecuted))).toBe(false);
  await expect(page.locator('script[src*="adsbygoogle"],script[src*="fundingchoices"]')).toHaveCount(0);
  for (const path of ['/about', '/contact', '/terms-of-service', '/disclaimer', '/not-a-real-page', '/developers/not-a-tool']) {
    const from = requests.length;
    await page.goto(path);
    await expect(page.locator('script[src*="adsbygoogle"],script[src*="fundingchoices"]')).toHaveCount(0);
    expect(requests.slice(from).filter(url => /adsbygoogle|fundingchoices/.test(url))).toEqual([]);
  }
});

test('ad execution is cleared on an error marker and client-router 404 navigation', async ({ page }) => {
  await page.route('https://fundingchoicesmessages.google.com/**', route => route.fulfill({
    contentType:'application/javascript', body:`window.__tcfapi=function(cmd,v,cb){cb({eventStatus:'tcloaded',cmpStatus:'loaded',gdprApplies:false},true)}`,
  }));
  await page.route('https://pagead2.googlesyndication.com/**', route => route.fulfill({contentType:'application/javascript',body:'window.auditAdExecuted=true;'}));
  // Simulate the exact marker rendered by error.tsx, including after a tag ran.
  await page.goto('/developers/json-formatter');
  await page.waitForFunction(() => (window as any).auditAdExecuted);
  await page.route('**/developers/json-formatter', route => route.fulfill({status:500,contentType:'text/html',body:'<!doctype html><html><body data-no-ads="true"><h1>Simulated server error</h1></body></html>'}));
  await page.evaluate(() => {const error=document.createElement('main');error.dataset.noAds='true';document.body.appendChild(error);});
  await expect(page.getByRole('heading',{name:'Simulated server error'})).toBeVisible();
  expect(await page.evaluate(() => Boolean((window as any).auditAdExecuted))).toBe(false);
  await expect(page.locator('script[src*="adsbygoogle"],script[src*="fundingchoices"]')).toHaveCount(0);
  await page.unroute('**/developers/json-formatter');
  await page.goto('/developers/json-formatter');
  await page.waitForFunction(() => (window as any).auditAdExecuted);
  await page.evaluate(() => (window as any).next.router.push('/developers/not-a-real-tool'));
  await expect(page.locator('h1')).toHaveText('404 - Page Not Found');
  await expect(page.locator('script')).toHaveCount(0);
  expect(await page.evaluate(() => Boolean((window as any).auditAdExecuted))).toBe(false);
});
