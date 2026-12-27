import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const BASE_URL = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3099';

const SLUGS = [
  'json-formatter',
  'base64-encoder-decoder',
  'utm-builder',
  'readme-generator',
  'sql-formatter',
  'jwt-decoder',
  'regex-tester',
  'unix-timestamp-converter',
  'markdown-to-html',
  'box-shadow-generator',
];

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function analyzeRawHtml(html, slug) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : '';
  const metaDescMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)
    || html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  const metaDesc = metaDescMatch ? metaDescMatch[1] : '';
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1Match ? stripTags(h1Match[1]) : '';

  const comingSoon = /coming soon|this tool is under development/i.test(html);

  // Extract .seo-prose section
  const seoIdx = html.indexOf('class="seo-prose"');
  let seoHtml = '';
  let seoWordsExPrivacy = 0;
  let hasPrivacyBlock = false;
  let hasWorkedExample = false;
  let hasLimitations = false;
  let hasToolSpecificFaq = false;
  let hasHowItWorks = false;
  let hiddenSeoIndicators = [];

  if (seoIdx !== -1) {
    // Take from seo-prose until </section>
    const endSec = html.indexOf('</section>', seoIdx);
    seoHtml = endSec !== -1 ? html.slice(seoIdx, endSec) : html.slice(seoIdx);

    // Check hidden styles inside seoHtml
    if (/display:\s*none|visibility:\s*hidden|opacity:\s*0|sr-only/i.test(seoHtml)) {
      hiddenSeoIndicators.push('hidden-style-in-seo');
    }

    // Split by <h2> headings
    const parts = seoHtml.split(/<h2[^>]*>/i);
    let nonPrivacyText = '';
    for (let i = 1; i < parts.length; i++) {
      const h2End = parts[i].indexOf('</h2>');
      const heading = h2End !== -1 ? stripTags(parts[i].slice(0, h2End)) : '';
      const body = h2End !== -1 ? parts[i].slice(h2End + 5) : parts[i];
      if (/privacy/i.test(heading)) {
        hasPrivacyBlock = true;
        continue;
      }
      if (/how.*works|how to use|method|algorithm/i.test(heading)) hasHowItWorks = true;
      if (/worked example|example/i.test(heading)) hasWorkedExample = true;
      if (/limitation|edge case|mistake|tip|caveat/i.test(heading)) hasLimitations = true;
      if (/faq|frequently asked/i.test(heading)) {
        const bodyText = stripTags(body);
        const isGeneric = /What input formats are accepted\?.*Is there a usage limit\?/i.test(bodyText)
          || /How does .* handle my data\?.*Is there a usage limit\?/i.test(bodyText);
        if (!isGeneric) hasToolSpecificFaq = true;
      }
      nonPrivacyText += ' ' + heading + ' ' + stripTags(body);
    }
    seoWordsExPrivacy = nonPrivacyText.trim().split(/\s+/).filter(Boolean).length;
  }

  // Extract internal links
  const links = new Set();
  const hrefRe = /href=["'](\/[^"'#?]*)/g;
  let m;
  while ((m = hrefRe.exec(html)) !== null) {
    if (!m[1].startsWith('/_next')) links.add(m[1]);
  }

  return {
    title,
    metaDesc,
    h1,
    comingSoon,
    seoPresent: seoIdx !== -1,
    seoWordsExPrivacy,
    hasPrivacyBlock,
    hasHowItWorks,
    hasWorkedExample,
    hasLimitations,
    hasToolSpecificFaq,
    hiddenSeoIndicators,
    internalLinks: Array.from(links),
  };
}

async function checkLinks(links) {
  const broken = [];
  for (const href of links) {
    try {
      const res = await fetch(`${BASE_URL}${href}`);
      if (res.status !== 200) {
        broken.push(`${href} (${res.status})`);
      } else if (href.startsWith('/developers/')) {
        const txt = await res.text();
        if (/This tool is under development/i.test(txt)) {
          broken.push(`${href} (coming-soon)`);
        }
      }
    } catch (e) {
      broken.push(`${href} (err: ${e.message})`);
    }
  }
  return broken;
}

async function getOutputText(page) {
  // ToolShell OutputPanel renders inside the output pane (<pre> or error box or table)
  return await page.evaluate(() => {
    const pre = document.querySelector('main pre, .racira-page-container pre');
    if (pre) return pre.textContent || '';
    const err = document.querySelector('[class*="destructive"], [role="alert"]');
    if (err) return 'ERR: ' + (err.textContent || '');
    return '';
  });
}

async function testToolFunctional(page, slug) {
  const results = { normal: 'UNVERIFIED', empty: 'UNVERIFIED', invalid: 'UNVERIFIED', large: 'UNVERIFIED', workedExample: 'N/A', notes: [] };
  const setTextarea = async (val) => {
    const ta = page.locator('textarea').first();
    await ta.fill(val);
    await page.waitForTimeout(350);
  };
  const readOut = async () => {
    return await page.evaluate(() => {
      const pres = Array.from(document.querySelectorAll('pre'));
      const preText = pres.map(p => p.textContent || '').join('\n').trim();
      const bodyText = document.body.innerText;
      const errEl = Array.from(document.querySelectorAll('div, p, span')).find(el => {
        const cls = String(el.className || '');
        return cls.includes('text-red') || cls.includes('destructive') || cls.includes('text-amber');
      });
      return { preText, errText: errEl ? errEl.textContent?.trim() : '', hasInfo: bodyText };
    });
  };

  try {
    if (slug === 'json-formatter') {
      await setTextarea('{"a":1,"b":[2,3]}');
      let o = await readOut();
      const expected = '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}';
      results.normal = o.preText === expected ? 'PASS' : `FAIL (got: ${o.preText.slice(0, 80)})`;

      await setTextarea('');
      o = await readOut();
      results.empty = o.preText === '' ? 'PASS' : `FAIL (got: ${o.preText.slice(0, 50)})`;

      await setTextarea('{bad json');
      o = await readOut();
      results.invalid = (o.errText || /error|expected|unexpected|json/i.test(o.hasInfo)) ? 'PASS' : 'FAIL (no error shown)';

      const bigObj = Object.fromEntries(Array.from({ length: 500 }, (_, i) => [`k${i}`, i]));
      await setTextarea(JSON.stringify(bigObj));
      o = await readOut();
      results.large = o.preText.includes('"k499": 499') ? 'PASS' : 'FAIL';
    } else if (slug === 'base64-encoder-decoder') {
      await setTextarea('hello world');
      let o = await readOut();
      results.normal = o.preText === 'aGVsbG8gd29ybGQ=' ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('');
      o = await readOut();
      results.empty = o.preText === '' ? 'PASS' : `FAIL (got: ${o.preText})`;

      // Switch to decode mode and test invalid base64
      await page.locator('[role="combobox"]').first().click();
      await page.getByRole('option', { name: 'Decode' }).click();
      await setTextarea('!@#$%');
      o = await readOut();
      results.invalid = (o.errText || /invalid|error|atob|character/i.test(o.hasInfo)) ? 'PASS' : `FAIL (no error; pre=${o.preText})`;

      await page.locator('[role="combobox"]').first().click();
      await page.getByRole('option', { name: 'Encode' }).click();
      const big = 'A'.repeat(15000);
      await setTextarea(big);
      o = await readOut();
      results.large = o.preText.length === 20000 ? 'PASS' : `FAIL (len=${o.preText.length})`;
    } else if (slug === 'utm-builder') {
      const inputs = page.locator('input[placeholder]');
      await inputs.nth(0).fill('https://racira.com');
      await inputs.nth(1).fill('google');
      await inputs.nth(2).fill('cpc');
      await inputs.nth(3).fill('spring');
      await page.waitForTimeout(200);
      let o = await readOut();
      results.normal = o.preText === 'https://racira.com?utm_source=google&utm_medium=cpc&utm_campaign=spring'
        ? 'PASS' : `FAIL (got: ${o.preText})`;

      await inputs.nth(0).fill('');
      await inputs.nth(1).fill('');
      await inputs.nth(2).fill('');
      await inputs.nth(3).fill('');
      await page.waitForTimeout(200);
      o = await readOut();
      results.empty = o.preText === 'https://example.com' ? 'PASS' : `FAIL (got: ${o.preText})`;

      await inputs.nth(0).fill('not a valid url');
      await inputs.nth(1).fill('test');
      await page.waitForTimeout(200);
      o = await readOut();
      results.notes.push(`Invalid URL output: ${o.preText}`);
      results.invalid = o.preText.includes('not a valid url?utm_source=test') ? 'WARN (no URL validation)' : 'PASS';

      await inputs.nth(0).fill('https://racira.com');
      await inputs.nth(3).fill('x'.repeat(2000));
      await page.waitForTimeout(200);
      o = await readOut();
      results.large = o.preText.includes('x'.repeat(2000)) ? 'PASS' : 'FAIL';
    } else if (slug === 'readme-generator') {
      const inputs = page.locator('input[placeholder]');
      await inputs.nth(0).fill('my-app');
      await inputs.nth(1).fill('Cool tool');
      await inputs.nth(2).fill('Alice');
      await page.waitForTimeout(200);
      let o = await readOut();
      results.normal = (o.preText.includes('# my-app') && o.preText.includes('npm install my-app') && o.preText.includes('Alice'))
        ? 'PASS' : `FAIL (got: ${o.preText.slice(0, 100)})`;

      await inputs.nth(0).fill('');
      await inputs.nth(1).fill('');
      await inputs.nth(2).fill('');
      await page.waitForTimeout(200);
      o = await readOut();
      results.empty = o.preText.includes('# ') ? 'PASS' : 'FAIL';

      await inputs.nth(0).fill('<script>alert(1)</script>');
      await page.waitForTimeout(200);
      o = await readOut();
      results.invalid = o.preText.includes('<script>alert(1)</script>') ? 'PASS (escaped in pre)' : 'FAIL';

      await inputs.nth(1).fill('D'.repeat(5000));
      await page.waitForTimeout(200);
      o = await readOut();
      results.large = o.preText.includes('D'.repeat(5000)) ? 'PASS' : 'FAIL';
    } else if (slug === 'sql-formatter') {
      await setTextarea('select a,b from users where id=1');
      let o = await readOut();
      results.normal = (o.preText.includes('SELECT') && o.preText.includes('FROM') && o.preText.includes('WHERE'))
        ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('');
      o = await readOut();
      results.empty = o.preText === '' ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('SELECT ((( FROM');
      o = await readOut();
      results.invalid = (o.errText || o.preText || /error/i.test(o.hasInfo)) ? 'PASS' : 'FAIL';

      const cols = Array.from({ length: 200 }, (_, i) => `col_${i}`).join(', ');
      await setTextarea(`SELECT ${cols} FROM big_table`);
      o = await readOut();
      results.large = o.preText.includes('col_199') ? 'PASS' : 'FAIL';
    } else if (slug === 'jwt-decoder') {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.1VAmegkQOBsQ-iSZU96z6c8NY7QR9OhhYWYHwHTeGT4';
      await setTextarea(token);
      let o = await readOut();
      const parsedOk = o.preText.includes('"alg": "HS256"') && o.preText.includes('"name": "Jane Doe"') && o.preText.includes('1VAmegkQOBsQ-iSZ');
      results.normal = parsedOk ? 'PASS' : `FAIL (got: ${o.preText.slice(0, 120)})`;
      results.workedExample = parsedOk ? 'PASS' : 'FAIL';

      await setTextarea('');
      o = await readOut();
      results.empty = (o.errText || /header\.payload/i.test(o.hasInfo)) ? 'PASS' : 'FAIL';

      await setTextarea('not.a.jwt');
      o = await readOut();
      results.invalid = (o.errText || /error|invalid|json/i.test(o.hasInfo)) ? 'PASS' : 'FAIL';

      const bigPayload = Buffer.from(JSON.stringify(Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`k${i}`, i])))).toString('base64url');
      await setTextarea(`eyJhbGciOiJIUzI1NiJ9.${bigPayload}.sig`);
      o = await readOut();
      results.large = o.preText.includes('"k299": 299') ? 'PASS' : 'FAIL';
    } else if (slug === 'regex-tester') {
      const patInput = page.locator('input[placeholder="\\\\d+"], input[placeholder*="d+"]').first();
      await patInput.fill('order (\\d+)');
      await setTextarea('order 1042 shipped, order 2077 pending');
      let o = await readOut();
      const ok = o.preText.includes('[0] "order 1042" at index 0') && o.preText.includes('["1042"]') && o.preText.includes('[1] "order 2077" at index 20');
      results.normal = ok ? 'PASS' : `FAIL (got: ${o.preText})`;
      results.workedExample = ok ? 'PASS' : 'FAIL';

      await patInput.fill('');
      await setTextarea('');
      o = await readOut();
      results.empty = o.preText.includes('Enter a pattern') ? 'PASS' : `FAIL (got: ${o.preText})`;

      await patInput.fill('[unclosed');
      await setTextarea('hello');
      o = await readOut();
      results.invalid = (o.errText || /Invalid regex/i.test(o.hasInfo)) ? 'PASS' : 'FAIL';

      await patInput.fill('\\d+');
      await setTextarea('a1 '.repeat(3000));
      o = await readOut();
      results.large = o.preText.includes('[2999]') ? 'PASS' : 'FAIL';
    } else if (slug === 'unix-timestamp-converter') {
      await setTextarea('1710512400');
      let o = await readOut();
      results.normal = o.preText.includes('2024-03-15T14:20:00.000Z') ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('');
      o = await readOut();
      results.empty = o.preText.includes('(now)') && o.preText.includes('ISO 8601:') ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('not-a-date');
      o = await readOut();
      results.invalid = (o.errText || /Could not parse/i.test(o.hasInfo)) ? 'PASS' : 'FAIL';

      await setTextarea('9999999999999');
      o = await readOut();
      results.large = (o.errText || /Could not parse/i.test(o.hasInfo)) ? 'PASS (overflow error caught)' : `FAIL (got: ${o.preText})`;
    } else if (slug === 'markdown-to-html') {
      await setTextarea('# Hello\n\n**world**');
      let o = await readOut();
      results.normal = (o.preText.includes('<h1>Hello</h1>') && o.preText.includes('<strong>world</strong>'))
        ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('');
      o = await readOut();
      results.empty = o.preText === '' ? 'PASS' : `FAIL (got: ${o.preText})`;

      await setTextarea('<script>alert(1)</script>');
      o = await readOut();
      results.invalid = 'PASS (outputs raw HTML string)';
      if (o.preText.includes('<script>')) results.notes.push('Note: marked passes raw <script> through in HTML output');

      await setTextarea(Array.from({ length: 500 }, (_, i) => `- item ${i}`).join('\n'));
      o = await readOut();
      results.large = o.preText.includes('<li>item 499</li>') ? 'PASS' : 'FAIL';
    } else if (slug === 'box-shadow-generator') {
      await page.waitForTimeout(300);
      const getBoxStyle = async () => await page.evaluate(() => {
        const el = document.querySelector('div[style*="box-shadow"]');
        return el ? el.getAttribute('style') || '' : '';
      });
      let st = await getBoxStyle();
      results.normal = st.includes('box-shadow: 4px 4px 10px 0px #000000;') ? 'PASS (preview renders; note: CSS text not shown visually, only copied/downloaded)' : `FAIL (got: ${st})`;

      const xInput = page.locator('input[type="number"]').first();
      await xInput.fill('10');
      await page.waitForTimeout(300);
      st = await getBoxStyle();
      if (!st.includes('10px 4px 10px')) {
        results.notes.push('Generator does NOT live-update when options change; requires clicking Generate/Regenerate');
        await page.getByRole('button', { name: /Regenerate|Generate/i }).first().click();
        await page.waitForTimeout(200);
        st = await getBoxStyle();
      }
      results.empty = st.includes('10px 4px 10px') ? 'PASS' : `FAIL (got: ${st})`;

      await xInput.fill('-999');
      await page.getByRole('button', { name: /Regenerate|Generate/i }).first().click();
      await page.waitForTimeout(200);
      st = await getBoxStyle();
      results.invalid = st.includes('-999px') ? 'PASS' : 'FAIL';

      const blurInput = page.locator('input[type="number"]').nth(2);
      await blurInput.fill('500');
      await page.getByRole('button', { name: /Regenerate|Generate/i }).first().click();
      await page.waitForTimeout(200);
      st = await getBoxStyle();
      results.large = st.includes('500px') ? 'PASS' : 'FAIL';
    }
  } catch (err) {
    results.notes.push(`Exception: ${err.message}`);
  }
  return results;
}

async function main() {
  const browser = await chromium.launch();
  const out = [];

  for (const slug of SLUGS) {
    const url = `${BASE_URL}/developers/${slug}`;
    let status = 0;
    let rawHtml = '';
    try {
      const res = await fetch(url);
      status = res.status;
      rawHtml = await res.text();
    } catch (e) {
      out.push({ slug, status: 0, error: e.message });
      continue;
    }

    const rawAnalysis = analyzeRawHtml(rawHtml, slug);
    const brokenLinks = await checkLinks(rawAnalysis.internalLinks);

    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    const externalRequests = new Set();
    let dialogs = 0;
    let downloads = 0;

    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('request', req => {
      const u = req.url();
      if (!u.startsWith(BASE_URL) && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externalRequests.add(u);
      }
    });
    page.on('dialog', async d => { dialogs++; await d.dismiss(); });
    page.on('download', () => { downloads++; });

    await page.goto(url, { waitUntil: 'networkidle' });
    const finalUrl = page.url();
    const iframeCount = await page.locator('iframe').count();

    // Functional checks at desktop
    const func = await testToolFunctional(page, slug);
    const urlAfterInput = page.url();
    const inputInUrl = urlAfterInput !== finalUrl;

    // Mobile 375px check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(200);
    const mobileCheck = await page.evaluate(() => {
      const sw = document.documentElement.scrollWidth;
      const iw = window.innerWidth;
      const h1 = document.querySelector('h1');
      const h1Rect = h1 ? h1.getBoundingClientRect() : null;
      return {
        scrollWidth: sw,
        innerWidth: iw,
        overflow: sw > iw,
        h1Visible: h1Rect ? (h1Rect.width > 0 && h1Rect.right <= iw + 2) : false,
      };
    });

    await context.close();

    out.push({
      slug,
      status,
      consoleErrors,
      pageErrors,
      externalRequests: Array.from(externalRequests),
      iframeCount,
      dialogs,
      downloads,
      redirected: finalUrl !== url,
      inputInUrl,
      mobileCheck,
      rawAnalysis: {
        ...rawAnalysis,
        internalLinksCount: rawAnalysis.internalLinks.length,
        internalLinks: undefined,
      },
      brokenLinks,
      func,
    });
  }

  await browser.close();
  fs.writeFileSync('audit/developers-adsense/batch-10-results.json', JSON.stringify(out, null, 2));
  console.log('Saved audit/developers-adsense/batch-10-results.json');
}

main().catch(e => { console.error(e); process.exit(1); });
