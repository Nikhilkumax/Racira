import * as fs from "fs";
import * as path from "path";
import * as cheerio from "cheerio";

const slugs = ["pmi-calculator", "home-loan-calculator", "auto-loan-calculator", "bmi-calculator"];

async function main() {
  for (const slug of slugs) {
    const res = await fetch(`http://localhost:3000/calculator/${slug}`);
    const html = await res.text();
    const $ = cheerio.load(html);
    const h2s = $("main h2").map((_, el) => $(el).text().trim()).get();
    console.log(`=== ${slug} (${h2s.length} H2s) ===`);
    h2s.forEach((h) => console.log(`  H2: ${h}`));
    console.log("");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
