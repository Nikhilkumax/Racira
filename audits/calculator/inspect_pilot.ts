import fs from "fs";
import path from "path";
import { calculatorRegistry } from "../../src/domains/calculator/registry";
import { canonicalSlug, isAliasSlug, CANONICAL_SLUG_MAP } from "../../src/domains/calculator/canonicalSlugs";

// Parse lazyComponents.tsx to get slug -> component path
const lazySrc = fs.readFileSync(
  path.resolve("src/app/calculator/lazyComponents.tsx"),
  "utf8"
);
const slugToImport = new Map<string, string>();
for (const m of lazySrc.matchAll(/"([^"]+)":\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)) {
  slugToImport.set(m[1], m[2]);
}

// Group slugs by component path to detect duplicates / shared generic
const importToSlugs = new Map<string, string[]>();
for (const [slug, imp] of slugToImport.entries()) {
  const arr = importToSlugs.get(imp) || [];
  arr.push(slug);
  importToSlugs.set(imp, arr);
}

const live = calculatorRegistry.filter((c) => c.status === "live");
console.log("Total status=live:", live.length);

// Pick 20 pilot calculators: pmi-calculator + mix across all 12 categories
const pilotSlugs = [
  "pmi-calculator",                  // FINANCE (reference standard)
  "mortgage-calculator",             // FINANCE
  "compound-interest-calculator",    // FINANCE
  "dti-calculator",                  // FINANCE (alias test)
  "bmi-calculator",                  // HEALTH
  "calorie-calculator",              // HEALTH
  "break-even-calculator",           // BUSINESS
  "profit-margin-calculator",        // BUSINESS
  "percentage-calculator",           // MATH
  "quadratic-formula-calculator",    // MATH
  "ohms-law-calculator",             // SCIENCE
  "molarity-calculator",             // SCIENCE
  "age-calculator",                  // EVERYDAY_LIFE
  "tip-calculator",                  // EVERYDAY_LIFE
  "fuel-consumption-calculator",     // TRANSPORTATION
  "pipe-flow-calculator",            // ENGINEERING
  "reynolds-number-calculator",      // ENGINEERING
  "concrete-weight-calculator",      // CONSTRUCTION
  "gpa-calculator",                  // EDUCATION
  "solar-curtailment-loss-calculator", // ENVIRONMENT or TECHNOLOGY
];

for (const slug of pilotSlugs) {
  const item = live.find((c) => c.slug === slug);
  const imp = slugToImport.get(slug) || slugToImport.get(canonicalSlug(slug)) || "MISSING";
  const resolvedPath = imp.startsWith("@/")
    ? "src/" + imp.slice(2) + ".tsx"
    : imp;
  const exists = fs.existsSync(resolvedPath);
  const siblings = importToSlugs.get(imp) || [];
  console.log(
    `${slug} | ${item?.category ?? "NOT_FOUND"} | ${resolvedPath} (exists=${exists}) | siblings=${siblings.length > 1 ? siblings.join(",") : "-"}`
  );
}
