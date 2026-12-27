import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const ishPath = "src/domains/colors/seo/source/batch-13c-theory.json";
const ishArr = JSON.parse(fs.readFileSync(ishPath, "utf8"));
const ish = ishArr.find((x) => x.slug === "color-blindness-test-ishihara");
ish.content +=
  " Pairing clear text labels, icons, and sufficient luminance separation ensures interfaces remain usable for every visitor regardless of red-green or blue-yellow color discrimination.";
fs.writeFileSync(ishPath, JSON.stringify(ishArr, null, 2) + "\n");

const tmpDir = fs.mkdtempSync("audit-tmp/seo-gen-stage3d-");
const out2 = path.join(tmpDir, "batch-13c-theory.ts");
execFileSync(process.execPath, ["scripts/color-json-to-seo.mjs", ishPath, out2], { stdio: "pipe" });
execFileSync(process.execPath, ["scripts/apply-color-seo-batch.mjs", out2], { stdio: "inherit" });
fs.rmSync(tmpDir, { recursive: true, force: true });
