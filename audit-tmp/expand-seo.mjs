import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const muiPath = "src/domains/colors/seo/source/batch-12b-css.json";
const muiArr = JSON.parse(fs.readFileSync(muiPath, "utf8"));
const mui = muiArr.find((x) => x.slug === "material-ui-color-exporter");
mui.content +=
  "\n\nBecause MUI components automatically read theme.palette.primary.main, light, dark, and contrastText across buttons, text fields, tabs, and badges, copying the four-token block eliminates manual hex guessing and keeps interactive hover, focus, and disabled states visually balanced across both light and dark application surfaces.";
fs.writeFileSync(muiPath, JSON.stringify(muiArr, null, 2) + "\n");

const ishPath = "src/domains/colors/seo/source/batch-13c-theory.json";
const ishArr = JSON.parse(fs.readFileSync(ishPath, "utf8"));
const ish = ishArr.find((x) => x.slug === "color-blindness-test-ishihara");
ish.content +=
  "\n\nIf you miss a plate during testing, disable any warm-tint night mode, True Tone, or screen dimmer and try again in neutral indoor lighting to see how much display settings affect color discrimination, then verify your own UI palettes and text pairings for accessible contrast and redundant non-color cues.";
fs.writeFileSync(ishPath, JSON.stringify(ishArr, null, 2) + "\n");

const tmpDir = fs.mkdtempSync("audit-tmp/seo-gen-stage3c-");
const out1 = path.join(tmpDir, "batch-12b-css.ts");
const out2 = path.join(tmpDir, "batch-13c-theory.ts");
execFileSync(process.execPath, ["scripts/color-json-to-seo.mjs", muiPath, out1], { stdio: "pipe" });
execFileSync(process.execPath, ["scripts/color-json-to-seo.mjs", ishPath, out2], { stdio: "pipe" });
execFileSync(process.execPath, ["scripts/apply-color-seo-batch.mjs", out1, out2], { stdio: "inherit" });
fs.rmSync(tmpDir, { recursive: true, force: true });
