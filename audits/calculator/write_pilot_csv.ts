import fs from "fs";

const raw = JSON.parse(fs.readFileSync("audits/calculator/pilot_v2_raw.json", "utf8"));

interface PilotMeta {
  formula: string;
  suggested_bucket: string;
  notes: string;
  overrideTests?: Partial<Record<string, string>>;
  extraFailures?: string[];
}

const META: Record<string, PilotMeta> = {
  "pmi-calculator": {
    formula: "LTV = ((homeValue - dp) / homeValue) * 100; monthlyPMI = (loanAmt * pmiRate) / 12 + amortization until 80% LTV",
    suggested_bucket: "small-update — clear stale result when Calculate is disabled on invalid input",
    notes: "Reference standard; inline validation disables Calculate on invalid/zero/negative/over-cap inputs but leaves prior result visible",
  },
  "mortgage-calculator": {
    formula: "M = P * [r(1+r)^n] / [(1+r)^n - 1] + tax/insurance/HOA/PMI",
    suggested_bucket: "small-update — fix toLocaleString(undefined) hydration mismatch (#425) and clamp/validate negative Loan Amount",
    notes: "Hydration error #425 (toLocaleString(undefined) locale mismatch); negative Loan Amount ($-200 / $-9.99e15) on negative & very_large",
    overrideTests: {
      negative: "FAIL (impossible negative Loan Amount $-200)",
      very_large: "FAIL (impossible negative Loan Amount $-9,999,998,980,000,002)",
    },
  },
  "compound-interest-calculator": {
    formula: "A = P(1 + r/n)^(nt) + monthly contribution compounding loop",
    suggested_bucket: "small-update — fix toLocaleString(undefined) hydration mismatch (#425) and cap term years to prevent tab freeze",
    notes: "Hydration error #425 (toLocaleString(undefined)); tab froze >6s on very_large (999999999 years loop)",
  },
  "dti-calculator": {
    formula: "backEndRatio = (totalDebt / income) * 100; frontEndRatio = (housing / income) * 100; debtCapacity = income * (maxRatio/100) - totalDebt",
    suggested_bucket: "merge — canonicalized (HTTP 301) to /calculator/debt-to-income-calculator (same DtiCalculator component)",
    notes: "Alias (HTTP 301 -> /calculator/debt-to-income-calculator); also leaves stale result when Calculate is disabled on invalid inputs",
  },
  "bmi-calculator": {
    formula: "bmi = weightKg / (heightM * heightM); healthyRange = [18.5*h^2, 24.9*h^2]",
    suggested_bucket: "keep-candidate — passes all 7 tests with clear validation (clears result to —) and 902 words",
    notes: "Validates height 60-260cm and weight > 0 cleanly without stale results",
  },
  "calorie-calculator": {
    formula: "BMR (Mifflin-St Jeor / lean-mass 370 + 21.6*LBM) * activityMultiplier",
    suggested_bucket: "keep-candidate — passes all 7 tests with clear validation (clears result to —) and 890 words",
    notes: "Validates age 10-100 and height/weight > 0 cleanly without stale results",
  },
  "net-profit-margin-calculator": {
    formula: "grossProfit = rev - cogs; ebit = grossProfit - opex; netIncome = ebit - int - tax; margin = (netIncome / rev) * 100",
    suggested_bucket: "small-update — add validation message instead of silently clamping negative inputs to 0; expand content (538 words)",
    notes: "Silently clamps negative inputs (-100) to 0 without any validation message",
    overrideTests: {
      negative: "FAIL (silently clamped negative input to 0 without message)",
    },
    extraFailures: ["negative: silently clamped negative input to 0 without message"],
  },
  "times-interest-earned-calculator": {
    formula: "tie = interestExpense > 0 ? ebit / interestExpense : Infinity",
    suggested_bucket: "small-update — guard interestExpense <= 0 instead of rendering Infinity symbol (∞) with Strong status",
    notes: "Renders '∞' (Infinity) and 'Coverage Status: Strong' when negative inputs clamp interestExpense to 0 and EBIT is $-100",
  },
  "percentage-calculator": {
    formula: "base = (percent / 100) * value; increased = value * (1 + percent/100); decreased = value * (1 - percent/100)",
    suggested_bucket: "keep-candidate — passes all 7 tests cleanly with 896 words",
    notes: "Handles 0, negative, very large, and long decimals mathematically without error",
  },
  "quadratic-formula-calculator": {
    formula: "D = b^2 - 4ac; roots = (-b ± sqrt(D)) / (2a) with complex root support when D < 0",
    suggested_bucket: "keep-candidate — passes all 7 tests, validates a != 0, supports complex roots",
    notes: "Clear validation when a = 0; handles negative discriminant cleanly",
  },
  "molarity-calculator": {
    formula: "M = moles / volumeL; dilution C1*V1 = C2*V2",
    suggested_bucket: "small-update — clear stale result & show validation on invalid zero/blank/negative inputs; expand content (373 words)",
    notes: "Leaves stale result (2.5 mol/L) on zero/blank/negative inputs without validation message",
  },
  "reynolds-number-calculator": {
    formula: "Re = (density * velocity * diameterM) / dynamicPaS (or v * D / kinematic)",
    suggested_bucket: "small-update — fix toLocaleString(undefined) hydration mismatch (#425) on initial load",
    notes: "Hydration error #425 (toLocaleString(undefined) locale mismatch); all 7 calculation tests pass",
  },
  "age-calculator": {
    formula: "UTC date difference between Date of Birth and As-Of Date (years, months, days, total days)",
    suggested_bucket: "small-update — fix toLocaleString(undefined) hydration mismatch (#425) on initial load",
    notes: "Hydration error #425 (toLocaleString(undefined) locale mismatch); uses type=date inputs so numeric edge cases are NOT_TESTED",
  },
  "tip-calculator": {
    formula: "tip = (preTaxOrTotalBill * tipPercent / 100) rounded to increment; total = bill + tip; perPerson = total / partySize",
    suggested_bucket: "keep-candidate — passes all 7 tests with clear bill > 0 validation (clears result to —) and 875 words",
    notes: "Clean validation on zero/blank/negative bill",
  },
  "fuel-consumption-calculator": {
    formula: "L/100km = (fuelUsed / distance) * 100; km/L = distance / fuelUsed; mpgUS = km/L * 2.3521458",
    suggested_bucket: "keep-candidate — passes all 7 tests with distance > 0 validation (clears result to —) and 861 words",
    notes: "Clean validation on zero/blank/negative distance",
  },
  "podcast-hosting-cost-calculator": {
    formula: "monthlyBwGB = (eps * dl * sz) / 1024; bwCost = monthlyBwGB * p; storedGB = (eps * sz * ret) / 1024; storageCost = storedGB * p * 0.15",
    suggested_bucket: "small-update — add validation message instead of silently clamping negative inputs to 0/1; expand content (438 words)",
    notes: "Silently clamps negative inputs (-100) to 0 (and retention to 1 month) without validation message",
    overrideTests: {
      negative: "FAIL (silently clamped negative input to 0/1 without message)",
    },
    extraFailures: ["negative: silently clamped negative input to 0/1 without message"],
  },
  "delta-v-budget-calculator": {
    formula: "dv = Isp * 9.80665 * ln((burnout + propellant) / burnout) across 2 stages minus losses & reserve",
    suggested_bucket: "small-update — clear stale result & show validation on zero/blank/negative mass/Isp inputs",
    notes: "Leaves stale result on zero/blank/negative inputs",
  },
  "concrete-weight-calculator": {
    formula: "volumeWithWaste = volume * (1 + wastePct/100); weightKg = volumeWithWaste * density",
    suggested_bucket: "keep-candidate — passes all 7 tests with dimension > 0 validation (clears result to —) and 880 words",
    notes: "Clean validation on zero/blank/negative dimensions",
  },
  "gpa-calculator": {
    formula: "termGpa = sum(credits * gradePoints) / sum(credits); cumulativeGpa = (termQP + priorGpa*priorCredits) / totalCredits",
    suggested_bucket: "keep-candidate — passes all 7 tests with credit > 0 validation (clears result to —) and 854 words",
    notes: "Clean validation on zero/blank/negative credits",
  },
  "solar-curtailment-loss-calculator": {
    formula: "potentialMwh = capacityMw * 1000 * (specificYield / 1000); grossCurtailedMwh = hours * capacityMw * (avgOutputPct / 100)",
    suggested_bucket: "small-update — clear stale result & show validation on zero/blank/negative/over-cap inputs",
    notes: "Leaves stale result on zero/blank/negative/very_large inputs",
  },
};

function csvEscape(v: string | number): string {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const headers = [
  "slug",
  "url",
  "category",
  "component_path",
  "loads",
  "test_default",
  "test_typical_realistic",
  "test_zero",
  "test_blank",
  "test_negative",
  "test_very_large",
  "test_long_decimal",
  "failure_detail",
  "logic",
  "possible_duplicate_of",
  "content_words",
  "content_flag",
  "formula_as_implemented",
  "gsc_clicks",
  "gsc_impressions",
  "gsc_position",
  "finance_fit",
  "priority",
  "suggested_bucket",
  "notes",
];

const rows = [headers.join(",")];

for (const r of raw) {
  const m = META[r.slug];
  const ov = m.overrideTests || {};
  const tDefault = ov.default ?? r.default;
  const tTyp = ov.typical_realistic ?? r.typical_realistic;
  const tZero = ov.zero ?? r.zero;
  const tBlank = ov.blank ?? r.blank;
  const tNeg = ov.negative ?? r.negative;
  const tLarge = ov.very_large ?? r.very_large;
  const tDec = ov.long_decimal ?? r.long_decimal;

  const priority =
    r.finance_fit === "yes" ? "P2" : r.category.toUpperCase() === "HEALTH" ? "P3" : "P4";

  const allFails = [r.failure_detail, ...(m.extraFailures || [])]
    .filter(Boolean)
    .join("; ");

  const row = [
    r.slug,
    r.url,
    r.category,
    r.componentPath,
    r.loads.replace(/\r?\n/g, " "),
    tDefault.replace(/\r?\n/g, " "),
    tTyp.replace(/\r?\n/g, " "),
    tZero.replace(/\r?\n/g, " "),
    tBlank.replace(/\r?\n/g, " "),
    tNeg.replace(/\r?\n/g, " "),
    tLarge.replace(/\r?\n/g, " "),
    tDec.replace(/\r?\n/g, " "),
    allFails.replace(/\r?\n/g, " "),
    r.logic,
    r.possible_duplicate_of,
    r.content_words,
    r.content_flag,
    m.formula,
    "",
    "",
    "",
    r.finance_fit,
    priority,
    m.suggested_bucket,
    m.notes,
  ].map(csvEscape);

  rows.push(row.join(","));
}

fs.writeFileSync("audits/calculator/audit.csv", rows.join("\n"), "utf8");
console.log("Wrote audits/calculator/audit.csv with", rows.length - 1, "rows.");
