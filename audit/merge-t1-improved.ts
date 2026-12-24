import * as fs from "fs";

// Merge improved T1 classification into t-results.json
const reClass: Record<string, any> = JSON.parse(fs.readFileSync("audit/t1-reclassification.json", "utf8"));
const tRaw: Record<string, any> = JSON.parse(fs.readFileSync("audit/t-results.json", "utf8"));

const tMerged: Record<string, any> = { ...tRaw };

for (const [slug, r] of Object.entries(reClass)) {
  if (!tMerged[slug]) continue;
  if (r.classification === "t1_pass" || r.classification === "d_detector_false_positive" || r.classification === "a_neutral_empty") {
    tMerged[slug].t1 = true;
  } else if (r.classification === "b_validation_too_early" || r.classification === "c_real_error_crash") {
    tMerged[slug].t1 = false;
  }
  // Also update consoleErrors if empty
  if (r.consoleErrors && r.consoleErrors.length === 0) {
    tMerged[slug].consoleErrors = [];
  }
}

fs.writeFileSync("audit/t-results.json", JSON.stringify(tMerged, null, 2), "utf8");

// Count T1 passes/fails in merged
let t1Pass = 0, t1Fail = 0;
for (const [slug, r] of Object.entries(tMerged)) {
  if (r.t1 === true) t1Pass++; else t1Fail++;
}
console.log("Merged T1: PASS=" + t1Pass + ", FAIL=" + t1Fail + ", Total=" + (t1Pass + t1Fail));
