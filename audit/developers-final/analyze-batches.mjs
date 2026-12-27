import fs from "node:fs";

const batches = [1, 2, 3, 4].flatMap(n =>
  JSON.parse(fs.readFileSync(`audit/developers-final/batch-${n}.json`, "utf8"))
);
console.log("Total tools loaded:", batches.length);

// 1. Check third-party requests across all 55
const allThirdParty = new Set();
for (const b of batches) {
  for (const r of b.thirdPartyRequests) allThirdParty.add(r);
}
console.log("Third-party requests across 55 tools:", [...allThirdParty]);

// 2. Check console/page errors & 375px overflow & URL input leaks
console.log("Console errors:", batches.filter(b => b.consoleErrors.length > 0).map(b => b.slug));
console.log("Page errors:", batches.filter(b => b.pageErrors.length > 0).map(b => b.slug));
console.log("375px overflow:", batches.filter(b => b.mobileMetrics.overflow375).map(b => b.slug));
console.log("URL changed with input:", batches.filter(b => b.funcTest.urlChangedWithInput).map(b => b.slug));
console.log("Demoted links in HTML:", batches.filter(b => b.demotedLinksInHtml.length > 0).map(b => ({ slug: b.slug, links: b.demotedLinksInHtml })));

// 3. Check title vs H1 vs registry vs meta description mismatches
for (const b of batches) {
  const expectedTitle = `${b.registryName} — Racira Developers`;
  if (b.title !== expectedTitle || b.h1 !== b.registryName || b.metaDescription !== b.registryDescription) {
    console.log("Meta mismatch:", b.slug, { title: b.title, expectedTitle, h1: b.h1, regName: b.registryName, meta: b.metaDescription, regDesc: b.registryDescription });
  }
}

// 4. Shingle similarity (5-word shingles) excluding Privacy & Security
function getShingles(text, k = 5) {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const set = new Set();
  for (let i = 0; i <= words.length - k; i++) {
    set.add(words.slice(i, i + k).join(" "));
  }
  return set;
}

const shinglesBySlug = new Map();
for (const b of batches) {
  // Remove Privacy & Security text for fair comparison
  const nonPrivText = (b.seo?.structure || [])
    .filter(s => !/privacy/i.test(s.heading))
    .map(s => s.textPreview)
    .join(" ");
  shinglesBySlug.set(b.slug, getShingles(b.seo?.fullText || ""));
}

const highSimPairs = [];
for (let i = 0; i < batches.length; i++) {
  for (let j = i + 1; j < batches.length; j++) {
    const a = shinglesBySlug.get(batches[i].slug);
    const b = shinglesBySlug.get(batches[j].slug);
    let inter = 0;
    for (const x of a) if (b.has(x)) inter++;
    const union = a.size + b.size - inter;
    const jaccard = union > 0 ? inter / union : 0;
    if (jaccard >= 0.35) {
      highSimPairs.push({ a: batches[i].slug, b: batches[j].slug, jaccard: Number(jaccard.toFixed(3)) });
    }
  }
}
console.log("High similarity pairs (>=0.35):", highSimPairs);

// 5. Generic FAQ check
const genericFaqCount = batches.filter(b =>
  (b.seo?.faqQuestions || []).some(q => /handle my data\?|What input formats are accepted\?|Is there a usage limit\?/i.test(q))
).length;
console.log("Tools with generic template FAQs:", genericFaqCount);

// 6. Word count stats
const totalWords = batches.map(b => b.seo?.totalWords || 0);
const exclWords = batches.map(b => b.seo?.wordsExclPrivacy || 0);
const avg = arr => (arr.reduce((a, c) => a + c, 0) / arr.length).toFixed(1);
console.log(`Total words: min=${Math.min(...totalWords)}, max=${Math.max(...totalWords)}, avg=${avg(totalWords)}`);
console.log(`Excl privacy words: min=${Math.min(...exclWords)}, max=${Math.max(...exclWords)}, avg=${avg(exclWords)}`);
console.log("Tools < 300 words (excl privacy):", batches.filter(b => (b.seo?.wordsExclPrivacy || 0) < 300).length);
console.log("Tools >= 500 words (excl privacy):", batches.filter(b => (b.seo?.wordsExclPrivacy || 0) >= 500).map(b => `${b.slug} (${b.seo.wordsExclPrivacy})`));
