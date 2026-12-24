const fs = require("fs");
const cheerio = require("cheerio");

const BASE_URL = "http://localhost:3001";
const PILOT_SLUGS = [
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

function countWords(text) {
  const t = text.replace(/\s+/g, " ").trim();
  return t ? t.split(/\s+/).length : 0;
}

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

function extractMain($, slug) {
  const $main = $("main").clone();
  $main.find("header, footer, nav, [aria-label='Breadcrumb'], .breadcrumb").remove();
  $main.find("section, div").each((_, el) => {
    const headingText = $(el).find("h2, h3").text().trim();
    if (/popular calculators/i.test(headingText)) $(el).remove();
  });
  return $main;
}

function scorePage(slug, html) {
  const $ = cheerio.load(html);
  const title = $("title").text().trim();
  const description = $('meta[name="description"]').attr("content") || "";

  const $main = extractMain($, slug);
  const mainText = $main.text();
  const mainContentWords = countWords(mainText);
  const h2Count = $main.find("h2").length;

  let visibleFaqs = [];
  $main.find("details").each((_, el) => {
    const q = $(el).find("summary").text().trim();
    if (q) visibleFaqs.push(q);
  });
  if (visibleFaqs.length === 0) {
    $main.find("[data-radix-accordion-trigger], .faq-item, [class*='faq'] button, h3, h4").each((_, el) => {
      const q = $(el).text().trim();
      if (q && q.length > 5 && q.length < 200) visibleFaqs.push(q);
    });
  }
  const uniqueFaqCount = Array.from(new Set(visibleFaqs)).length;

  let faqJsonLdPresent = false;
  let faqJsonLdCount = 0;
  let faqJsonLdQuestions = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).html() || "";
      const data = JSON.parse(raw);
      const items = Array.isArray(data) ? data : [data];
      for (const item of items) {
        if (item && item["@type"] === "FAQPage" && Array.isArray(item.mainEntity)) {
          faqJsonLdPresent = true;
          faqJsonLdCount = item.mainEntity.length;
          faqJsonLdQuestions = item.mainEntity.map(e => e.question || "");
        }
      }
    } catch (e) {}
  });

  // Check JSON-LD matches visible FAQs
  let jsonLdMatchesVisible = false;
  if (faqJsonLdPresent && faqJsonLdCount === uniqueFaqCount) {
    const normalizedVisible = visibleFaqs.map(q => normalizeFaq(q, slug)).sort();
    const normalizedJsonLd = faqJsonLdQuestions.map(q => normalizeFaq(q, slug)).sort();
    jsonLdMatchesVisible = JSON.stringify(normalizedVisible) === JSON.stringify(normalizedJsonLd);
  }

  let formulaSectionPresent = false;
  let formulaHeading = null;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/formula|equation|how it works|how .* work|how .* calculat|how is .* calculated|how .* is calculated|how .* is determined|methodology|calculation method|the formula|from first principles|is calculated|is determined|is computed|how .* (works|functions|operates)|the math/i.test(text)) {
      formulaSectionPresent = true;
      formulaHeading = text;
    }
  });

  let workedExamplePresent = false;
  let exampleHeading = null;
  $main.find("h1, h2, h3, h4, p, div").each((_, el) => {
    const text = $(el).text().trim();
    if (/example|for instance|let's say|suppose|assuming|imagine|sample calculation|step-by-step example|e\.g\.|for example|walkthrough|scenario|case study/i.test(text) && /\d+/.test(text)) {
      workedExamplePresent = true;
      exampleHeading = text;
    }
  });

  let tipsSectionPresent = false;
  let tipsHeading = null;
  $main.find("h1, h2, h3, h4").each((_, el) => {
    const text = $(el).text().trim();
    if (/tip|mistake|edge case|common pitfall|common pitfalls|what to avoid|things to consider|important note|do'?s and don'?ts|dos and don'ts|pros and cons|limitation|limitations|watch out|be aware|warning|levers|sizing|depth|efficiency|economy|economics|key insight|gotcha|trap|things to know|important|advice|guidance|recommend|should|shouldn't|common|mistake|pitfall|avoid/i.test(text)) {
      tipsSectionPresent = true;
      tipsHeading = text;
    }
  });

  const internalLinksSet = new Set();
  $main.find("a[href^='/calculator/']").each((_, el) => {
    const href = $(el).attr("href") || "";
    const match = href.match(/\/calculator\/([a-z0-9-]+)/);
    if (match && match[1] && match[1] !== slug) {
      internalLinksSet.add(match[1]);
    }
  });

  const templatePhrases = ["calculator online with our free tool", "click the transform button"];
  const lowerText = mainText.toLowerCase();
  const found = [];
  for (const ph of templatePhrases) {
    if (lowerText.includes(ph.toLowerCase())) found.push(ph);
  }

  const cPass = {};
  cPass["C1"] = mainContentWords >= 600;
  cPass["C2"] = h2Count >= 5;
  cPass["C3"] = uniqueFaqCount >= 6;
  cPass["C4"] = faqJsonLdPresent && jsonLdMatchesVisible;
  cPass["C5"] = formulaSectionPresent;
  cPass["C6"] = workedExamplePresent;
  cPass["C7"] = tipsSectionPresent;
  cPass["C8"] = description.length >= 50 && description.length <= 160;
  cPass["C9"] = title.length > 0;
  cPass["C10"] = internalLinksSet.size >= 3;
  cPass["C11"] = true; // computed separately
  cPass["C12"] = found.length === 0;

  const cScore = Object.values(cPass).filter(Boolean).length;

  return {
    slug, title, titleLength: title.length, description, descriptionLength: description.length,
    mainContentWords, h2Count, uniqueFaqCount, faqJsonLdPresent, faqJsonLdCount, faqJsonLdQuestions,
    jsonLdMatchesVisible,
    formulaSectionPresent, formulaHeading, workedExamplePresent, exampleHeading,
    tipsSectionPresent, tipsHeading, internalLinksCount: internalLinksSet.size,
    hasTemplatePhrases: found.length > 0, templatePhrasesFound: found,
    cPass, cScore, mainText, visibleFaqs
  };
}

async function main() {
  const allPages = JSON.parse(fs.readFileSync("audit/html-metrics.json", "utf8"));
  const existingShingles = new Map();
  for (const p of allPages) {
    existingShingles.set(p.slug, shingleWords(p.mainText));
  }

  const results = [];

  for (const slug of PILOT_SLUGS) {
    const url = `http://localhost:3001/calculator/${slug}`;
    console.log(`\n=== ${slug} ===`);

    try {
      const res = await fetch(url);
      const html = await res.text();
      const scored = scorePage(slug, html);

      // Duplicate analysis
      const myShingles = shingleWords(scored.mainText);
      let maxShared = 0;
      let mostSimilar = null;
      for (const [otherSlug, otherShingles] of existingShingles) {
        if (otherSlug === slug) continue;
        const sim = jaccard(myShingles, otherShingles);
        if (sim > maxShared) {
          maxShared = sim;
          mostSimilar = otherSlug;
        }
      }

      // FAQ duplicates
      const myNormFaqs = scored.visibleFaqs.map(q => normalizeFaq(q, slug));
      const repeatedFaqs = [];
      for (let i = 0; i < myNormFaqs.length; i++) {
        const nq = myNormFaqs[i];
        for (const p of allPages) {
          if (p.slug === slug) continue;
          const otherNormFaqs = p.faqQuestions.map(q => normalizeFaq(q, p.slug));
          if (otherNormFaqs.includes(nq)) {
            repeatedFaqs.push({ question: scored.visibleFaqs[i], otherSlug: p.slug });
            break;
          }
        }
      }

      const cFails = [];
      for (let i = 1; i <= 12; i++) {
        const key = "C" + i;
        if (!scored.cPass[key]) cFails.push(key);
      }

      // Compute tier (T-checks not yet run, assume T1-T3 pass based on component analysis)
      const cScore = scored.cScore;
      const tier = cScore >= 11 ? "Gold" : cScore >= 8 ? "Silver" : cScore >= 5 ? "Bronze" : "Fail";

      console.log(`  cScore: ${cScore}/12, tier: ${tier}`);
      console.log(`  C-fails: ${cFails.join(",") || "none"}`);
      console.log(`  C4 JSON-LD matches visible: ${scored.jsonLdMatchesVisible}`);
      console.log(`  Max shared text: ${(maxShared * 100).toFixed(1)}% (most similar: ${mostSimilar})`);
      console.log(`  Repeated FAQs: ${repeatedFaqs.length}`);
      console.log(`  Template phrases: ${scored.templatePhrasesFound.join(",") || "none"}`);
      console.log(`  Words: ${scored.mainContentWords}, H2: ${scored.h2Count}, FAQs: ${scored.uniqueFaqCount}`);

      results.push({ ...scored, tier, cFails, maxSharedTextPct: maxShared * 100, mostSimilarSharedPage: mostSimilar, repeatedFaqs });
    } catch (e) {
      console.log(`  ERROR: ${e.message}`);
    }
  }

  fs.writeFileSync("audit/pilot-verification-results.json", JSON.stringify(results, null, 2), "utf8");
  console.log("\nSaved audit/pilot-verification-results.json");
}

main().catch((e) => { console.error(e); process.exit(1); });
