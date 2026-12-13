#!/usr/bin/env node
/**
 * Prints a loud warning during prebuild if operator placeholder values
 * (containing "[") remain in src/lib/site/operator.ts. Does not fail the build.
 */
import { readFileSync } from "fs";
import { resolve, join } from "path";

const opPath = join(resolve(import.meta.dirname, ".."), "src", "lib", "site", "operator.ts");
const src = readFileSync(opPath, "utf8");

const placeholders = [];
for (const m of src.matchAll(/export const (\w+)\s*=\s*"([^"]*)";/g)) {
  if (m[2].includes("[")) {
    placeholders.push(`${m[1]} = ${JSON.stringify(m[2])}`);
  }
}

if (placeholders.length > 0) {
  console.warn("\n======================================================================");
  console.warn("WARNING: Unfilled operator placeholder(s) in src/lib/site/operator.ts:");
  for (const p of placeholders) {
    console.warn(`  - ${p}`);
  }
  console.warn("Fill these before production launch. Continuing build...");
  console.warn("======================================================================\n");
}
