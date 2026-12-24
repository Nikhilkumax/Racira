const fs = require('fs');
const path = require('path');

// Read the PMI Calculator component
const content = fs.readFileSync(path.join(__dirname, '..', 'src', 'domains', 'calculator', 'components', 'PmiCalculator.tsx'), 'utf-8');

// Extract the prose section (between <section className="prose-finance"> and </section>)
const proseMatch = content.match(/<section className="prose-finance[^"]*">([\s\S]*?)<\/section>/);
if (proseMatch) {
  const prose = proseMatch[1];
  // Remove JSX tags and count words
  const text = prose
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[^;]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.split(/\s+/).filter(w => w.length > 0).length;
  console.log(`Prose section word count: ${words}`);
  
  // Count H2 headings
  const h2Matches = content.match(/<h2[^>]*>[^<]*<\/h2>/g);
  console.log(`H2 headings in prose: ${h2Matches ? h2Matches.length : 0}`);
  if (h2Matches) {
    h2Matches.forEach((h2, i) => console.log(`  ${i+1}. ${h2.replace(/<[^>]+>/g, '')}`));
  }
  
  // Count FAQs
  const faqMatch = content.match(/FAQSection faqs=\[([\s\S]*?)\]\s*pageUrl/);
  if (faqMatch) {
    const faqContent = faqMatch[1];
    const faqCount = (faqContent.match(/\{ question:/g) || []).length;
    console.log(`\nFAQ count: ${faqCount}`);
    
    // Extract each FAQ
    const questions = faqContent.match(/\{ question: "([^"]+)", answer: "([^"]+)" \}/g);
    if (questions) {
      questions.forEach((q, i) => {
        const match = q.match(/\{ question: "([^"]+)", answer: "([^"]+)" \}/);
        if (match) {
          console.log(`\nFAQ ${i+1}: ${match[1]}`);
          console.log(`Answer: ${match[2].substring(0, 100)}...`);
        }
      });
    }
  }
}

// Also count words in the entire component (excluding imports, styles, etc.)
const componentText = content
  .replace(/import[\s\S]*?from\s+["'][^"']+["'];/g, '')
  .replace(/const\s+\w+\s*=\s*\([\s\S]*?\);/g, '')
  .replace(/<style[\s\S]*?<\/style>/g, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&[^;]+;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const totalWords = componentText.split(/\s+/).filter(w => w.length > 0).length;
console.log(`\nApproximate total component word count (excluding imports/styles): ${totalWords}`);