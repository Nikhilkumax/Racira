import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const TARGETS = [
  { target: "tetradic-palette-generator", from: "triadic-palette-generator", label: "tetradic palette generator" },
  { target: "color-format-converter", from: "color-picker", label: "color format converter" },
  { target: "relative-luminance-calculator", from: "contrast-checker", label: "relative luminance calculator" },
  { target: "hsl-channel-adjuster", from: "rgb-channel-adjuster", label: "HSL channel adjuster" },
  { target: "opacity-calculator", from: "color-mixer-2", label: "opacity calculator" },
];

const srcDir = "src/domains/colors/seo/source";
const srcFiles = fs.readdirSync(srcDir).filter((f) => f.endsWith(".json")).sort();
const modified = new Set();

for (const f of srcFiles) {
  const fp = path.join(srcDir, f);
  const arr = JSON.parse(fs.readFileSync(fp, "utf8"));
  let changed = false;
  for (const t of TARGETS) {
    const entry = arr.find((x) => x.slug === t.from);
    if (entry && !(entry.whenToUse || "").includes(`{{${t.target}|`)) {
      const w = (entry.whenToUse || "").trim();
      const link = `{{${t.target}|${t.label}}}`;
      entry.whenToUse = w.endsWith(".")
        ? `${w.slice(0, -1)}, or pair it with the ${link}.`
        : `${w} You can also pair it with the ${link}.`;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(fp, JSON.stringify(arr, null, 2) + "\n");
    modified.add(fp);
  }
}

const tmpDir = fs.mkdtempSync("audit-tmp/seo-gen2-");
const generated = [];
for (const fp of modified) {
  const out = path.join(tmpDir, `${path.basename(fp, ".json")}.ts`);
  execFileSync(process.execPath, ["scripts/color-json-to-seo.mjs", fp, out], { stdio: "pipe" });
  generated.push(out);
}
if (generated.length > 0) {
  execFileSync(process.execPath, ["scripts/apply-color-seo-batch.mjs", ...generated], { stdio: "inherit" });
}
fs.rmSync(tmpDir, { recursive: true, force: true });
