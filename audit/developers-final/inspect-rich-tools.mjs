import fs from "node:fs";

const batches = [1, 2, 3, 4].flatMap(n =>
  JSON.parse(fs.readFileSync(`audit/developers-final/batch-${n}.json`, "utf8"))
);

for (const b of batches) {
  if ((b.seo?.wordsExclPrivacy || 0) >= 450) {
    console.log(`\n=== ${b.slug} (total=${b.seo.totalWords}, excl=${b.seo.wordsExclPrivacy}, faqs=${b.seo.faqCount}) ===`);
    console.log("  flags:", {
      what: b.seo.hasWhatItIs,
      howTo: b.seo.hasHowToUse,
      howWorks: b.seo.hasHowItWorks,
      example: b.seo.hasWorkedExample,
      limits: b.seo.hasLimitations,
      why: b.seo.hasWhyUseIt,
      privacy: b.seo.hasPrivacy,
      faq: b.seo.hasFaq,
    });
    console.log("  headings:", b.seo.structure.map(s => `${s.tag}:${s.heading}(${s.words}w)`).join(" | "));
    console.log("  faqs:", b.seo.faqQuestions);
  }
}
