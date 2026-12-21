import fs from "node:fs";
import path from "node:path";

const ROOTS = ["src/domains/finance", "src/app/finance"];
const IGNORE_DIRS = new Set(["node_modules", ".next"]);

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const warnings = [];

for (const root of ROOTS) {
  for (const file of walk(root)) {
    const rel = path.relative(process.cwd(), file).replace(/\\/g, "/");
    const isAdmin = rel.includes("/admin/") || rel.endsWith("/admin-shell.tsx");
    const isContainer = rel.endsWith("/finance-container.tsx");
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);

    lines.forEach((line, idx) => {
      const lineNo = idx + 1;

      // 1. Any reference to the old 1120px container pattern
      if (/min-\[1168px\]:px-0/.test(line) || (isContainer && /max-w-\[1120px\]/.test(line))) {
        warnings.push(`${rel}:${lineNo} — reference to old 1120px container`);
      }

      // 2. Page-level max-w-[...] container outside FinanceContainer (skip admin and article-measure grid)
      if (
        !isContainer &&
        !isAdmin &&
        /mx-auto/.test(line) &&
        /max-w-(?:\[\d+px\]|7xl|6xl|5xl)/.test(line)
      ) {
        warnings.push(`${rel}:${lineNo} — page-level centered container outside FinanceContainer`);
      }

      // 3. mx-auto on article-measure blocks
      if (
        !isAdmin &&
        /mx-auto/.test(line) &&
        /max-w-(?:\[(?:720|760|960|1000|1120)px\]|\[70ch\]|2xl|3xl|4xl)/.test(line)
      ) {
        warnings.push(`${rel}:${lineNo} — mx-auto on narrow/article-measure block`);
      }
    });
  }
}

if (warnings.length > 0) {
  console.warn("Page margin check warnings:\n" + warnings.map((w) => `  - ${w}`).join("\n"));
  process.exit(1);
}

console.log("check:page-margin passed (0 warnings).");
