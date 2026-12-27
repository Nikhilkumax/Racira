import fs from "node:fs";

// Parse registry.ts groups and built set without needing tsx
const regSrc = fs.readFileSync("src/domains/developers/registry.ts", "utf8");
const allowSrc = fs.readFileSync("src/domains/developers/allowlist.ts", "utf8");

function toSlug(s) {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Actually import toSlug logic from src/lib/utils/slug.ts to be exact!
const slugSrc = fs.readFileSync("src/lib/utils/slug.ts", "utf8");

// Let's parse groups from registry.ts
const groupsMatch = regSrc.match(/const groups: Record<string, Entry\[\]> = (\{[\s\S]*?\n\});/);
// Use Function to evaluate groups object literal safely (it's just string arrays)
const groups = new Function(`return ${groupsMatch[1]};`)();

const builtMatch = regSrc.match(/const built = new Set\((\[[\s\S]*?\])\);/);
const built = new Set(JSON.parse(builtMatch[1]));

const allowMatch = allowSrc.match(/DEVELOPER_ALLOWLIST[^=]*=\s*\[([\s\S]*?)\]/);
const allowed = [...allowMatch[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
const allowSet = new Set(allowed);

// Check src/lib/utils/slug.ts
console.log("slug.ts:", slugSrc.trim());
