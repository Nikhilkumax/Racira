const fs = require("fs");
const cheerio = require("cheerio");
const html = fs.readFileSync("audit/sample-pmi.html", "utf8");
const c = cheerio.load(html);
const jsonLdQs = [];
c('script[type="application/ld+json"]').each((_, el) => {
  try {
    const j = JSON.parse(c(el).html() || "{}");
    if (j["@type"] === "FAQPage" && Array.isArray(j.mainEntity)) {
      for (const q of j.mainEntity) jsonLdQs.push(q.name);
    }
  } catch {}
});
const detailsQs = [];
c("main details").each((_, el) => {
  detailsQs.push(c(el).find("summary").first().text().replace(/\s+/g, " ").trim());
});
console.log("JSON-LD FAQs:", jsonLdQs.length);
jsonLdQs.forEach((q, i) => console.log("  J" + (i + 1) + ":", q));
console.log("Details in <main>:", detailsQs.length);
detailsQs.forEach((q, i) => console.log("  D" + (i + 1) + ":", q));
const jSet = new Set(jsonLdQs);
console.log("In <details> but NOT in JSON-LD:", detailsQs.filter((q) => !jSet.has(q)));
