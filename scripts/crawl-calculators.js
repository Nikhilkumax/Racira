const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const BASE_URL = 'http://localhost:3000';
const SLUGS_FILE = path.join(__dirname, '..', 'audit', 'discoverable-slugs.txt');
const OUTPUT_CSV = path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.csv');
const OUTPUT_JSON = path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.json');

const slugs = fs.readFileSync(SLUGS_FILE, 'utf-8').trim().split('\n').filter(s => s.length > 0);

// Deduplicate
const uniqueSlugs = [...new Set(slugs)];
console.log(`Total slugs to crawl: ${uniqueSlugs.length}`);

// CSV headers
const headers = [
  'slug',
  'status_code',
  'title',
  'title_words',
  'title_chars',
  'description_meta',
  'description_meta_words',
  'description_meta_chars',
  'canonical_url',
  'robots_index',
  'robots_follow',
  'robots_raw',
  'og_title',
  'og_description',
  'og_url',
  'og_type',
  'og_image',
  'twitter_card',
  'twitter_title',
  'twitter_description',
  'twitter_image',
  'jsonld_types',
  'jsonld_count',
  'h1_heading',
  'h2_count',
  'main_content_words',
  'faq_count',
  'internal_links_count',
  'in_sitemap',
  'error'
];

function countWords(str) {
  if (!str) return 0;
  return str.trim().split(/\s+/).filter(w => w.length > 0).length;
}

function escapeCsv(cell) {
  const str = String(cell || '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

async function crawlPage(browser, slug) {
  const url = `${BASE_URL}/calculator/${slug}`;
  const page = await browser.newPage();
  
  try {
    // Set longer timeout for slow pages
    await page.setDefaultNavigationTimeout(60000);
    
    // Navigate and wait for network idle
    const response = await page.goto(url, { 
      waitUntil: 'networkidle0',
      timeout: 60000 
    });
    
    const statusCode = response ? response.status() : 0;
    
    if (statusCode >= 400) {
      return {
        slug,
        status_code: statusCode,
        error: `HTTP ${statusCode}`,
        ...Object.fromEntries(headers.slice(1).map(h => [h, '']))
      };
    }
    
    // Wait for client-side rendering (calculator components)
    await page.waitForTimeout(2000);
    
    // Get page content
    const html = await page.content();
    
    // Extract metadata from HTML
    const $ = cheerio.load(html);
    
    // Title
    const title = $('title').text().trim();
    
    // Meta description
    const descriptionMeta = $('meta[name="description"]').attr('content') || '';
    
    // Canonical
    const canonicalUrl = $('link[rel="canonical"]').attr('href') || '';
    
    // Robots
    const robotsRaw = $('meta[name="robots"]').attr('content') || '';
    const robotsIndex = !robotsRaw.toLowerCase().includes('noindex');
    const robotsFollow = !robotsRaw.toLowerCase().includes('nofollow');
    
    // Open Graph
    const ogTitle = $('meta[property="og:title"]').attr('content') || '';
    const ogDescription = $('meta[property="og:description"]').attr('content') || '';
    const ogUrl = $('meta[property="og:url"]').attr('content') || '';
    const ogType = $('meta[property="og:type"]').attr('content') || '';
    const ogImage = $('meta[property="og:image"]').attr('content') || '';
    
    // Twitter
    const twitterCard = $('meta[name="twitter:card"]').attr('content') || '';
    const twitterTitle = $('meta[name="twitter:title"]').attr('content') || '';
    const twitterDescription = $('meta[name="twitter:description"]').attr('content') || '';
    const twitterImage = $('meta[name="twitter:image"]').attr('content') || '';
    
    // JSON-LD
    const jsonldScripts = $('script[type="application/ld+json"]');
    const jsonldTypes = [];
    let jsonldCount = 0;
    jsonldScripts.each((i, el) => {
      try {
        const content = $(el).html();
        if (content) {
          const parsed = JSON.parse(content);
          jsonldCount++;
          if (parsed['@type']) {
            const types = Array.isArray(parsed['@type']) ? parsed['@type'] : [parsed['@type']];
            jsonldTypes.push(...types);
          } else if (parsed['@graph']) {
            for (const item of parsed['@graph']) {
              if (item['@type']) {
                const types = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
                jsonldTypes.push(...types);
              }
            }
          }
        }
      } catch (e) {
        // Invalid JSON-LD
      }
    });
    
    // H1
    const h1Heading = $('h1').first().text().trim();
    
    // H2 count
    const h2Count = $('h2').length;
    
    // Main content words - exclude header, footer, nav
    const mainContent = $('main').html() || $('body').html() || '';
    const $main = cheerio.load(mainContent);
    // Remove script, style, nav, header, footer
    $main('script, style, nav, header, footer, .breadcrumb, [aria-label="breadcrumb"]').remove();
    const mainText = $main.text().replace(/\s+/g, ' ').trim();
    const mainContentWords = countWords(mainText);
    
    // FAQ count - look for common FAQ patterns
    let faqCount = 0;
    // Check for FAQSection component patterns
    const faqSelectors = [
      '[class*="faq" i]',
      '[class*="FAQ" i]',
      'details',
      '[data-faq]',
      'section:has(h2:contains("FAQ" i))',
      'section:has(h3:contains("FAQ" i))'
    ];
    for (const selector of faqSelectors) {
      const elements = $(selector);
      if (elements.length > 0) {
        // Count FAQ items - typically dt/dd pairs or details/summary
        const items = elements.find('dt, details, [class*="faq-item" i], [class*="accordion" i]').length;
        if (items > faqCount) faqCount = items;
      }
    }
    // Also check for details elements (common for collapsible FAQs)
    const detailsCount = $('details').length;
    if (detailsCount > faqCount) faqCount = detailsCount;
    
    // Internal links - count links to racira.com/calculator/
    let internalLinksCount = 0;
    $('a[href^="/calculator/"]').each((i, el) => {
      const href = $(el).attr('href');
      if (href && !href.includes('?') && !href.includes('#')) {
        internalLinksCount++;
      }
    });
    // Also count absolute URLs
    $('a[href^="https://racira.com/calculator/"]').each((i, el) => {
      const href = $(el).attr('href');
      if (href && !href.includes('?') && !href.includes('#')) {
        internalLinksCount++;
      }
    });
    
    // In sitemap - assume true for discoverable
    const inSitemap = true;
    
    return {
      slug,
      status_code: statusCode,
      title,
      title_words: countWords(title),
      title_chars: title.length,
      description_meta: descriptionMeta,
      description_meta_words: countWords(descriptionMeta),
      description_meta_chars: descriptionMeta.length,
      canonical_url: canonicalUrl,
      robots_index: robotsIndex,
      robots_follow: robotsFollow,
      robots_raw: robotsRaw,
      og_title: ogTitle,
      og_description: ogDescription,
      og_url: ogUrl,
      og_type: ogType,
      og_image: ogImage,
      twitter_card: twitterCard,
      twitter_title: twitterTitle,
      twitter_description: twitterDescription,
      twitter_image: twitterImage,
      jsonld_types: jsonldTypes.join('; '),
      jsonld_count: jsonldCount,
      h1_heading: h1Heading,
      h2_count: h2Count,
      main_content_words: mainContentWords,
      faq_count: faqCount,
      internal_links_count: internalLinksCount,
      in_sitemap: inSitemap,
      error: ''
    };
    
  } catch (error) {
    return {
      slug,
      status_code: 0,
      error: error.message,
      ...Object.fromEntries(headers.slice(1).map(h => [h, '']))
    };
  } finally {
    await page.close();
  }
}

async function main() {
  // Check if puppeteer is available
  try {
    require.resolve('puppeteer');
  } catch (e) {
    console.log('Puppeteer not installed. Installing...');
    require('child_process').execSync('npm install puppeteer', { stdio: 'inherit' });
  }
  
  // Check if cheerio is available
  try {
    require.resolve('cheerio');
  } catch (e) {
    console.log('Cheerio not installed. Installing...');
    require('child_process').execSync('npm install cheerio', { stdio: 'inherit' });
  }
  
  const cheerio = require('cheerio');
  
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const results = [];
  const batchSize = 10;
  
  for (let i = 0; i < uniqueSlugs.length; i += batchSize) {
    const batch = uniqueSlugs.slice(i, i + batchSize);
    console.log(`Processing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(uniqueSlugs.length/batchSize)} (${batch.length} slugs)`);
    
    const batchResults = await Promise.all(batch.map(slug => crawlPage(browser, slug)));
    results.push(...batchResults);
    
    // Progress
    const completed = results.length;
    const successful = results.filter(r => r.status_code === 200).length;
    const failed = results.filter(r => r.status_code !== 200 && r.status_code !== 0).length;
    const errors = results.filter(r => r.error).length;
    console.log(`  Completed: ${completed}/${uniqueSlugs.length} | 200: ${successful} | Failed: ${failed} | Errors: ${errors}`);
    
    // Save progress periodically
    if (completed % 100 === 0 || completed === uniqueSlugs.length) {
      const csvContent = [headers.join(','), ...results.map(r => headers.map(h => escapeCsv(r[h])).join(','))].join('\n');
      fs.writeFileSync(OUTPUT_CSV, csvContent);
      fs.writeFileSync(OUTPUT_JSON, JSON.stringify(results, null, 2));
      console.log(`  Progress saved to ${OUTPUT_CSV}`);
    }
  }
  
  await browser.close();
  
  // Final save
  const csvContent = [headers.join(','), ...results.map(r => headers.map(h => escapeCsv(r[h])).join(','))].join('\n');
  fs.writeFileSync(OUTPUT_CSV, csvContent);
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(results, null, 2));
  
  console.log(`\nCrawling complete!`);
  console.log(`Total: ${results.length}`);
  console.log(`Successful (200): ${results.filter(r => r.status_code === 200).length}`);
  console.log(`Failed: ${results.filter(r => r.status_code !== 200 && r.status_code !== 0).length}`);
  console.log(`Errors: ${results.filter(r => r.error).length}`);
  console.log(`Results saved to ${OUTPUT_CSV} and ${OUTPUT_JSON}`);
}

main().catch(console.error);