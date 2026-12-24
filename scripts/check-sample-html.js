const fs = require('fs');
const path = require('path');

// Check actual HTML of one page
const BASE_URL = 'http://localhost:3000';
const testSlug = 'pmi-calculator';

async function checkHtml() {
  const url = `${BASE_URL}/calculator/${testSlug}`;
  const response = await fetch(url);
  const html = await response.text();
  
  // Save to file for inspection
  fs.writeFileSync(path.join(__dirname, '..', 'audit', 'sample-pmi.html'), html);
  
  // Check for meta description
  const metaDescMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
  console.log('Meta description (name first):', metaDescMatch ? metaDescMatch[1].substring(0, 100) : 'NOT FOUND');
  
  const metaDescMatch2 = html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  console.log('Meta description (content first):', metaDescMatch2 ? metaDescMatch2[1].substring(0, 100) : 'NOT FOUND');
  
  // Check all meta tags
  const metaTags = html.match(/<meta[^>]*>/gi);
  console.log('\nAll meta tags:');
  metaTags?.forEach(tag => console.log(tag));
  
  // Check JSON-LD
  const jsonldRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  console.log('\nJSON-LD blocks:');
  while ((match = jsonldRegex.exec(html)) !== null) {
    console.log('---');
    console.log(match[1].substring(0, 500));
  }
}

checkHtml().catch(console.error);