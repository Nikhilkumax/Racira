import fs from "fs";
import path from "path";

const data = JSON.parse(fs.readFileSync("audits/calculator/pilot_raw.json", "utf8"));

for (const r of data) {
  const src = fs.readFileSync(r.componentPath, "utf8");
  const lines = src.split("\n");
  const localImports = [...src.matchAll(/from\s+["'](\.\/[^"']+)["']/g)].map((m) => m[1]);

  // Find calculation lines in component or local logic file
  let calcSrc = src;
  for (const imp of localImports) {
    const p = path.resolve(path.dirname(r.componentPath), imp + ".ts");
    const pts = path.resolve(path.dirname(r.componentPath), imp + ".tsx");
    if (fs.existsSync(p)) calcSrc += "\n" + fs.readFileSync(p, "utf8");
    else if (fs.existsSync(pts)) calcSrc += "\n" + fs.readFileSync(pts, "utf8");
  }

  // Extract key arithmetic/formula lines (first 6 interesting lines)
  const formulaLines = calcSrc
    .split("\n")
    .map((l) => l.trim())
    .filter(
      (l) =>
        (l.startsWith("const ") || l.startsWith("return ")) &&
        (/[*/+\-÷×]|Math\./.test(l)) &&
        !l.includes("className") &&
        !l.includes("useState") &&
        !l.includes("parseFloat") &&
        !l.includes("parseInt") &&
        !l.includes("toLocaleString") &&
        l.length < 140
    )
    .slice(0, 6);

  console.log(`=== ${r.slug} (${r.componentPath}, ${lines.length} lines, ${r.content_words} words) ===`);
  console.log(`  Local imports: ${localImports.join(", ") || "none"}`);
  for (const fl of formulaLines) console.log(`  > ${fl}`);
}
