const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const SLUGS_FILE = path.join(__dirname, '..', 'audit', 'discoverable-slugs.txt');
const OUTPUT_CSV = path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.csv');
const OUTPUT_JSON = path.join(__dirname, '..', 'audit', 'calculator-metadata-measured.json');

const slugs = fs.readFileSync(SLUGS_FILE, 'utf-8').trim().split('\n').filter(s => s.length > 0);
const uniqueSlugs = [...new Set(slugs)];
console.log(`Total unique slugs to crawl: ${uniqueSlugs.length}`);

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

async function crawlPage(slug) {
  const url = `${BASE_URL}/calculator/${slug}`;
  
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    
    const response = await fetch(url, { 
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AuditBot/1.0)' }
    });
    
    clearTimeout(timeout);
    const statusCode = response.status;
    
    if (statusCode >= 400) {
      return {
        slug,
        status_code: statusCode,
        error: `HTTP ${statusCode}`,
        ...Object.fromEntries(headers.slice(1).map(h => [h, '']))
      };
    }
    
    const html = await response.text();
    
    // Parse with simple regex (faster than loading cheerio)
    const getMeta = (name, attr = 'content') => {
      const regex = new RegExp(`<meta[^>]*${name}=["'][^"']*["'][^>]*${attr}=["']([^"']*)["']`, 'i');
      const match = html.match(regex);
      return match ? match[1] : '';
    };
    
    const getMetaProperty = (prop) => getMeta(`property="${prop}"`);
    const getMetaName = (name) => getMeta(`name="${name}"`);
    
    // Title
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';
    
    // Meta description
    const descriptionMeta = getMetaName('description');
    
    // Canonical
    const canonicalMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
    const canonicalUrl = canonicalMatch ? canonicalMatch[1] : '';
    
    // Robots
    const robotsRaw = getMetaName('robots');
    const robotsIndex = !robotsRaw.toLowerCase().includes('noindex');
    const robotsFollow = !robotsRaw.toLowerCase().includes('nofollow');
    
    // Open Graph
    const ogTitle = getMetaProperty('og:title');
    const ogDescription = getMetaProperty('og:description');
    const ogUrl = getMetaProperty('og:url');
    const ogType = getMetaProperty('og:type');
    const ogImage = getMetaProperty('og:image');
    
    // Twitter
    const twitterCard = getMetaName('twitter:card');
    const twitterTitle = getMetaName('twitter:title');
    const twitterDescription = getMetaName('twitter:description');
    const twitterImage = getMetaName('twitter:image');
    
    // JSON-LD
    const jsonldRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    const jsonldTypes = [];
    let jsonldCount = 0;
    let match;
    while ((match = jsonldRegex.exec(html)) !== null) {
      try {
        const content = match[1].trim();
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
    }
    
    // H1
    const h1Match = html.match(/<h1[^>]*>([^<]*)<\/h1>/i);
    const h1Heading = h1Match ? h1Match[1].trim() : '';
    
    // H2 count
    const h2Matches = html.match(/<h2[^>]*>/gi);
    const h2Count = h2Matches ? h2Matches.length : 0;
    
    // Main content words - extract text from main content area
    // Remove script, style, nav, header, footer
    let mainHtml = html;
    // Try to find main content
    const mainMatch = mainHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    if (mainMatch) {
      mainHtml = mainMatch[1];
    }
    // Remove unwanted elements
    mainHtml = mainHtml
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<header[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[\s\S]*?<\/footer>/gi, '')
      .replace(/<[^>]*aria-label=["']breadcrumb["'][^>]*>[\s\S]*?<\/[^>]+>/gi, '')
      .replace(/<[^>]*class=["'][^"']*breadcrumb[^"']*["'][^>]*>[\s\S]*?<\/[^>]+>/gi, '');
    // Strip remaining tags
    const mainText = mainHtml.replace(/<[^>]+>/g, ' ').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim();
    const mainContentWords = countWords(mainText);
    
    // FAQ count - look for FAQ patterns in HTML
    let faqCount = 0;
    // Count details elements (collapsible FAQs)
    const detailsMatches = mainHtml.match(/<details/gi);
    if (detailsMatches) faqCount = Math.max(faqCount, detailsMatches.length);
    // Count FAQ section items
    const faqItemMatches = mainHtml.match(/class=["'][^"']*faq[^"']*["']/gi);
    if (faqItemMatches) faqCount = Math.max(faqCount, faqItemMatches.length);
    // Check for FAQSection component pattern
    const faqSectionMatches = mainHtml.match(/FAQSection/gi);
    if (faqSectionMatches && faqCount === 0) faqCount = 0; // Can't determine from server HTML
    
    // Internal links - count links to /calculator/
    let internalLinksCount = 0;
    const linkRegex = /href=["'](\/calculator\/[^"']*)["']/gi;
    let linkMatch;
    while ((linkMatch = linkRegex.exec(html)) !== null) {
      const href = linkMatch[1];
      if (href && !href.includes('?') && !href.includes('#')) {
        internalLinksCount++;
      }
    }
    // Also absolute URLs
    const absLinkRegex = /href=["'](https:\/\/racira\.com\/calculator\/[^"']*)["']/gi;
    while ((linkMatch = absLinkRegex.exec(html)) !== null) {
      const href = linkMatch[1];
      if (href && !href.includes('?') && !href.includes('#')) {
        internalLinksCount++;
      }
    }
    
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
      in_sitemap: true,
      error: ''
    };
    
  } catch (error) {
    return {
      slug,
      status_code: 0,
      error: error.message,
      ...Object.fromEntries(headers.slice(1).map(h => [h, '']))
    };
  }
}

async function main() {
  const results = [];
  const batchSize = 50;
  const concurrency = 5;
  
  for (let i = 0; i < uniqueSlugs.length; i += batchSize) {
    const batch = uniqueSlugs.slice(i, i + batchSize);
    console.log(`Processing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(uniqueSlugs.length/batchSize)} (${batch.length} slugs)`);
    
    // Process with limited concurrency
    for (let j = 0; j < batch.length; j += concurrency) {
      const subBatch = batch.slice(j, j + concurrency);
      const batchResults = await Promise.all(subBatch.map(slug => crawlPage(slug)));
      results.push(...batchResults);
    }
    
    // Progress
    const completed = results.length;
    const successful = results.filter(r => r.status_code === 200).length;
    const failed = results.filter(r => r.status_code !== 200 && r.status_code !== 0).length;
    const errors = results.filter(r => r.error).length;
    console.log(`  Completed: ${completed}/${uniqueSlugs.length} | 200: ${successful} | Failed: ${failed} | Errors: ${errors}`);
    
    // Save progress periodically
    if (completed % 200 === 0 || completed === uniqueSlugs.length) {
      const csvContent = [headers.join(','), ...results.map(r => headers.map(h => escapeCsv(r[h])).join(','))].join('\n');
      fs.writeFileSync(OUTPUT_CSV, csvContent);
      fs.writeFileSync(OUTPUT_JSON, JSON.stringify(results, null, 2));
      console.log(`  Progress saved to ${OUTPUT_CSV}`);
    }
  }
  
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
  
  // Summary stats
  const withTitle = results.filter(r => r.title.length > 0).length;
  const withDesc = results.filter(r => r.description_meta.length > 0).length;
  const withCanonical = results.filter(r => r.canonical_url.length > 0).length;
  const withJsonld = results.filter(r => r.jsonld_count > 0).length;
  const withOg = results.filter(r => r.og_title.length > 0).length;
  const withTwitter = results.filter(r => r.twitter_card.length > 0).length;
  const avgContentWords = results.reduce((sum, r) => sum + r.main_content_words, 0) / results.length;
  const avgH2 = results.reduce((sum, r) => sum + r.h2_count, 0) / results.length;
  const totalFaqs = results.reduce((sum, r) => sum + r.faq_count, 0);
  
  console.log(`\nMetadata coverage:`);
  console.log(`  Title: ${withTitle}/${results.length} (${(withTitle/results.length*100).toFixed(1)}%)`);
  console.log(`  Description: ${withDesc}/${results.length} (${(withDesc/results.length*100).toFixed(1)}%)`);
  console.log(`  Canonical: ${withCanonical}/${results.length} (${(withCanonical/results.length*100).toFixed(1)}%)`);
  console.log(`  JSON-LD: ${withJsonld}/${results.length} (${(withJsonld/results.length*100).toFixed(1)}%)`);
  console.log(`  Open Graph: ${withOg}/${results.length} (${(withOg/results.length*100).toFixed(1)}%)`);
  console.log(`  Twitter: ${withTwitter}/${results.length} (${(withTwitter/results.length*100).toFixed(1)}%)`);
  console.log(`  Avg main content words: ${Math.round(avgContentWords)}`);
  console.log(`  Avg H2 count: ${avgH2.toFixed(1)}`);
  console.log(`  Total FAQ count (server-rendered): ${totalFaqs}`);
}

main().catch(console.error);