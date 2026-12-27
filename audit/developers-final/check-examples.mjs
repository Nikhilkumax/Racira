import fs from "node:fs";

const seo = JSON.parse(fs.readFileSync("src/domains/developers/registry/tool-seo.json", "utf8"));
for (const slug of ["jwt-generator", "jwt-decoder", "regex-tester", "hash-generator", "hmac-generator", "bcrypt-generator"]) {
  const entry = seo[slug];
  console.log(`\n=== ${slug} ===`);
  for (const s of entry.sections || []) {
    if (/example|mistake|limit/i.test(s.heading || "")) {
      console.log("  H2:", s.heading);
      console.log("  Text:", JSON.stringify(s.content || s.paragraphs).slice(0, 500));
    }
  }
}
