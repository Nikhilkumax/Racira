const fs = require("fs");

// Duplicate analysis for the 10 pilot pages
function shingleWords(text) {
  const words = text.replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i < words.length - 2; i++) set.add(words.slice(i, i + 3).join(" "));
  return set;
}

function jaccard(a, b) {
  if (a.size === 0 && b.size === 0) return 0;
  const inter = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  return inter.size / union.size;
}

function normalizeFaq(q, toolName) {
  let t = q.toLowerCase();
  t = t.replace(/\d+/g, "<NUM>");
  if (toolName) {
    const clean = toolName.toLowerCase();
    if (clean.length >= 3) t = t.split(clean).join("<TOOL>");
  }
  t = t.replace(/calculator/g, "<TOOL>");
  t = t.replace(/\s+/g, " ").trim();
  return t;
}

function main() {
  // Load all page data
  const allPages = JSON.parse(fs.readFileSync("audit/html-metrics.json", "utf8"));

  const pilotSlugs = [
    '1031-exchange-timeline-calculator',
    '457(b)-plan-calculator',
    'absolute-value-calculator',
    'accounts-receivable-calculator',
    'active-metabolic-rate-calculator',
    'adjustable-rate-mortgage-calculator',
    'altman-z-score-calculator',
    'angle-converter',
    'baking-ingredient-converter',
    'barbell-plate-calculator'
  ];

  // Build shingles map
  const shingles = new Map();
  for (const p of allPages) {
    shingles.set(p.slug, shingleWords(p.mainText));
  }

  console.log("=== Duplicate Analysis for 10 Pilot Pages ===\n");

  for (const slug of pilotSlugs) {
    const p = allPages.find(x => x.slug === slug);
    if (!p) {
      console.log(`${slug}: NOT FOUND in html-metrics.json`);
      continue;
    }

    const myShingles = shingles.get(slug);
    let maxShared = 0;
    let mostSimilar = null;

    for (const other of allPages) {
      if (other.slug === slug) continue;
      const sim = jaccard(myShingles, shingles.get(other.slug));
      if (sim > maxShared) {
        maxShared = sim;
        mostSimilar = other.slug;
      }
    }

    // Find repeated FAQs (normalized)
    const myNormFaqs = p.faqQuestions.map(q => normalizeFaq(q, slug));
    const repeatedFaqs = [];
    const repeatedFaqDetails = [];

    for (let i = 0; i < myNormFaqs.length; i++) {
      const nq = myNormFaqs[i];
      for (const other of allPages) {
        if (other.slug === slug) continue;
        const otherNormFaqs = other.faqQuestions.map(q => normalizeFaq(q, other.slug));
        if (otherNormFaqs.includes(nq)) {
          repeatedFaqs.push(p.faqQuestions[i]);
          repeatedFaqDetails.push({ question: p.faqQuestions[i], otherSlug: other.slug });
          break;
        }
      }
    }

    console.log(`${slug}:`);
    console.log(`  Max shared text: ${(maxShared * 100).toFixed(1)}% (most similar: ${mostSimilar})`);
    console.log(`  Repeated FAQs: ${repeatedFaqs.length}`);
    for (const d of repeatedFaqDetails) {
      console.log(`    "${d.question}" -> also on ${d.otherSlug}`);
    }
    console.log("");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
