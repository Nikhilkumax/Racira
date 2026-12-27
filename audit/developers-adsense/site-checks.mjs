import fs from 'fs';
import { chromium } from 'playwright';

const BASE_URL = process.env.AUDIT_BASE_URL || 'http://127.0.0.1:3099';

async function main() {
  const results = {};

  // 1. robots.txt
  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  results.robots = { status: robotsRes.status, body: await robotsRes.text() };

  // 2. ads.txt
  const adsRes = await fetch(`${BASE_URL}/ads.txt`);
  results.ads = { status: adsRes.status, body: await adsRes.text() };

  // 3. Legal pages + 404 + developers hub
  const pages = ['/developers', '/about', '/contact', '/privacy-policy', '/terms-of-service', '/disclaimer', '/developers/this-does-not-exist-404'];
  results.pages = {};
  for (const p of pages) {
    const res = await fetch(`${BASE_URL}${p}`);
    const html = await res.text();
    const hasAdsenseScript = /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i.test(html);
    const hasAdsenseMeta = /google-adsense-account/i.test(html);
    results.pages[p] = { status: res.status, hasAdsenseScript, hasAdsenseMeta };
  }

  // 4. Footer links & ad spacing check in Playwright on /developers/json-formatter
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${BASE_URL}/developers/json-formatter`, { waitUntil: 'networkidle' });
  const footerLinks = await page.evaluate(() => {
    const footer = document.querySelector('footer');
    if (!footer) return [];
    return Array.from(footer.querySelectorAll('a')).map(a => ({ text: a.textContent?.trim(), href: a.getAttribute('href') }));
  });
  const adElements = await page.evaluate(() => {
    return document.querySelectorAll('ins.adsbygoogle, [data-ad-slot], [id*="ad-slot"]').length;
  });
  await browser.close();

  results.footerLinks = footerLinks;
  results.renderedAdElements = adElements;

  fs.writeFileSync('audit/developers-adsense/site-checks.json', JSON.stringify(results, null, 2));
  console.log('Saved audit/developers-adsense/site-checks.json');
}

main().catch(e => { console.error(e); process.exit(1); });
