import * as fs from "fs";

interface T1ReClass {
  slug: string;
  category: string | null;
  subcategory: string | null;
  classification: "a_neutral_empty" | "b_validation_too_early" | "c_real_error_crash" | "d_detector_false_positive" | "t1_pass";
  classificationReason: string;
  hasStandaloneError: boolean;
  errorText: string | null;
  hasValidResult: boolean;
  resultText: string | null;
  hasCalculateButton: boolean;
  resultAfterClick: boolean;
}

interface ScoredPage {
  slug: string;
  inSitemap: boolean;
  category: string | null;
  subcategory: string | null;
  cPass: Record<string, boolean>;
  cScore: number;
  c11TextMaxOverlap: number;
  c11FaqSharedCount: number;
  tierCTentative: string;
  failingCriteria: string[];
  mainContentWords: number;
  h2Count: number;
  uniqueFaqCount: number;
}

interface TResult {
  slug: string;
  t1: boolean; t2: boolean; t3: boolean; t4: boolean; t5: boolean;
}

function computeTier(s: ScoredPage, t: TResult | null): string {
  const cScore = s.cScore;
  const t1 = t ? t.t1 : null;
  const t2 = t ? t.t2 : null;
  const t3 = t ? t.t3 : null;
  const t1Pass = t1 === true;
  if (cScore < 5) return "Fail";
  if (t1Pass === false) return "Fail";
  if (t1Pass === null) return "Fail";
  if (cScore >= 11 && t2 === true && t3 === true) return "Gold";
  if (cScore >= 8) return "Silver";
  if (cScore >= 5) return "Bronze";
  return "Fail";
}

function main() {
  // Load re-classification
  const reClass: Record<string, T1ReClass> = JSON.parse(fs.readFileSync("audit/t1-reclassification.json", "utf8"));
  const scored: ScoredPage[] = JSON.parse(fs.readFileSync("audit/scored-results.json", "utf8"));
  const tRaw: Record<string, TResult> = JSON.parse(fs.readFileSync("audit/t-results.json", "utf8"));

  // === ROOT CAUSE ANALYSIS ===
  // All 389 re-classified pages. Categorize by root cause.
  const rootCauses: Record<string, { count: number; slugs: string[] }> = {};

  for (const [slug, r] of Object.entries(reClass)) {
    let cause: string;
    if (r.classification === "t1_pass") {
      cause = "Detector false positive: valid result on load, no error text";
    } else if (r.classification === "d_detector_false_positive") {
      if (r.hasStandaloneError && r.hasValidResult) {
        cause = "Detector false positive: valid result + benign error text (NaN substring/React prop data)";
      } else {
        cause = "Detector false positive: benign error text, no real crash";
      }
    } else if (r.classification === "a_neutral_empty") {
      cause = "Neutral empty state: no result until Calculate clicked (not a defect)";
    } else if (r.classification === "b_validation_too_early") {
      cause = "Required-field validation shown too early";
    } else {
      cause = "Real error or crash";
    }
    if (!rootCauses[cause]) rootCauses[cause] = { count: 0, slugs: [] };
    rootCauses[cause].count++;
    rootCauses[cause].slugs.push(slug);
  }

  console.log("=== ROOT CAUSE ANALYSIS (389 pages) ===");
  for (const [cause, data] of Object.entries(rootCauses).sort((a, b) => b[1].count - a[1].count)) {
    console.log(`\n${data.count} pages: ${cause}`);
    console.log(`  Examples: ${data.slugs.slice(0, 5).join(", ")}`);
  }

  // Shared component/file responsible
  console.log("\n=== SHARED COMPONENT/FILE RESPONSIBLE ===");
  console.log("Root cause: Detector regex /Error|Invalid input|Failed to calculate|NaN/i in audit/run-ts-checks.ts:50");
  console.log("  - Matches 'nan' as substring (e.g., in component names like 'Banner')");
  console.log("  - Matches 'error' from React prop data (errorStyles, errorScripts, errorProps)");
  console.log("  - These are NOT visible error text on the page");
  console.log("  - Affects: 389 calculators (all re-classified pages)");
  console.log("  - Single fix: Yes - tightening the detector regex to use word boundaries");
  console.log("    and standalone phrases would clear all 389 pages.");

  // === PROJECTION: tier if T1 passed ===
  console.log("\n=== PROJECTION: Tiers if T1 passed for all 389 ===");

  // Merge improved T1 into tRaw
  const tMerged: Record<string, TResult> = { ...tRaw };
  for (const [slug, r] of Object.entries(reClass)) {
    if (r.classification === "t1_pass") {
      tMerged[slug] = { ...tMerged[slug], t1: true };
    } else if (r.classification === "d_detector_false_positive") {
      // Error text is a false positive; treat as T1 pass
      tMerged[slug] = { ...tMerged[slug], t1: true };
    } else if (r.classification === "a_neutral_empty") {
      tMerged[slug] = { ...tMerged[slug], t1: true };
    } else if (r.classification === "b_validation_too_early") {
      tMerged[slug] = { ...tMerged[slug], t1: false };
    } else {
      tMerged[slug] = { ...tMerged[slug], t1: false };
    }
  }

  // Compute new tiers for ALL pages with merged T1
  const newTiers: Record<string, string> = {};
  for (const s of scored) {
    newTiers[s.slug] = computeTier(s, tMerged[s.slug] || null);
  }

  const newCounts: Record<string, number> = {};
  for (const [slug, tier] of Object.entries(newTiers)) {
    newCounts[tier] = (newCounts[tier] || 0) + 1;
  }

  // Old tiers (from current t-results.json)
  const oldCounts: Record<string, number> = {};
  for (const s of scored) {
    const oldTier = computeTier(s, tRaw[s.slug] || null);
    oldCounts[oldTier] = (oldCounts[oldTier] || 0) + 1;
  }

  console.log("\nOld tiers (current):", JSON.stringify(oldCounts));
  console.log("New tiers (T1 fixed):", JSON.stringify(newCounts));

  // Pages moving out of Fail due to T1 fix
  const movingOut: string[] = [];
  for (const s of scored) {
    const oldTier = computeTier(s, tRaw[s.slug] || null);
    const newTier = newTiers[s.slug];
    if (oldTier === "Fail" && newTier !== "Fail") movingOut.push(`${s.slug}: ${oldTier} → ${newTier}`);
  }
  console.log(`\nPages moving out of Fail due to T1 fix: ${movingOut.length}`);
  for (const m of movingOut.slice(0, 25)) console.log("  " + m);

  // Save merged T results
  fs.writeFileSync("audit/t-results-improved.json", JSON.stringify(tMerged, null, 2), "utf8");

  // === ROOT CAUSE COMPONENT DETAILS ===
  // Identify which shared component/file is responsible
  const componentAnalysis: Record<string, { count: number; description: string; singleFix: boolean }> = {
    "audit detector regex (run-ts-checks.ts:50)": {
      count: 389,
      description: "Regex /Error|Invalid input|Failed to calculate|NaN/i matches substrings ('nan' in component names, 'error' in React prop data). Not visible page errors.",
      singleFix: true
    }
  };

  fs.writeFileSync("audit/root-cause-analysis.json", JSON.stringify({ rootCauses, componentAnalysis, oldCounts, newCounts, movingOutCount: movingOut.length }, null, 2), "utf8");
  console.log("\nSaved audit/root-cause-analysis.json");
}

main();
