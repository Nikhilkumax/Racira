import test from "node:test";
import assert from "node:assert/strict";
import { calculateComparison } from "../../src/domains/calculator/components/DdpVsExwCostComparisonCalculator";
import { estimateCalorieNeeds } from "../../src/domains/calculator/components/CalorieCalculator";
import { calculateHours, DEFAULTS as hours } from "../../src/domains/calculator/components/HoursCalculator";
import { computeGpa, DEFAULTS as gpa } from "../../src/domains/calculator/components/GpaCalculator";
import { calculatePmi, getPmiInputError, type PmiInputs } from "../../src/domains/calculator/components/pmiLogic";
import { getFhaAnnualMipRate } from "../../src/domains/calculator/components/pmiRates";
import { calcCycling, CYCLING_ACTIVITIES } from "../../src/domains/calculator/components/CyclingCaloriesCalculator";
import { calculateShooting, type ShootingInputs } from "../../src/domains/calculator/components/BasketballShootingPercentageCalculator";

const near = (actual: number, expected: number, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);

test("Incoterms 2020 landed-cost comparison, ties and zero denominator", () => {
  const landed = calculateComparison(35000, 6500, 4200, 51000);
  assert.ok(landed);
  assert.equal(landed.exwTotal, 45700);
  assert.equal(landed.ddpTotal, 51000);
  assert.equal(landed.difference, 5300);
  assert.equal(landed.cheaperOption, "EXW");
  near(landed.premiumPct!, 11.597374179431072);
  assert.equal(calculateComparison(0.10, 0.20, 0, 0.30)?.cheaperOption, "Equal");
  assert.equal(calculateComparison(0.10, 0.20, 0, 0.10)?.cheaperOption, "DDP");
  assert.equal(calculateComparison(0, 0, 0, 10)?.premiumPct, null);
  for (const invalid of [-1, NaN, 1e12, 1.015]) assert.equal(calculateComparison(invalid, 0, 0, 0), null);
});

test("Mifflin–St Jeor resting estimate for both coefficients and all activity scenarios", () => {
  const expected = [2097, 2402.8125, 2708.625, 3014.4375, 3320.25];
  for (const [index, factor] of [1.2, 1.375, 1.55, 1.725, 1.9].entries()) {
    const row = estimateCalorieNeeds("male", 30, 178, 78, factor);
    assert.ok(row);
    assert.equal(row.resting, 1747.5);
    near(row.daily, expected[index]);
    assert.deepEqual(row.scenarios.map(scenario => Math.round(scenario.daily)), [2097, 2403, 2709, 3014, 3320]);
  }
  near(estimateCalorieNeeds("female", 30, 178, 78, 1.55)!.daily, 2451.325);
  assert.ok(estimateCalorieNeeds("female", 19, 165, 55, 1.2));
  assert.ok(estimateCalorieNeeds("male", 78, 165, 55, 1.2));
  assert.equal(estimateCalorieNeeds("male", 18, 178, 78, 1.55), null);
  assert.equal(estimateCalorieNeeds("male", 30, 1e20, 78, 1.55), null);
  assert.equal(estimateCalorieNeeds("male", 30, 178, NaN, 1.55), null);
});

test("elapsed clock minutes, overnight overtime and shift-rounding modes", () => {
  assert.equal(calculateHours(hours).workedMin, 480);
  const night = calculateHours({ ...hours, start: "21:30", end: "06:15" });
  assert.equal(night.crossesMidnight, true);
  assert.equal(night.spanMin, 525);
  assert.equal(night.workedH, 8.25);
  assert.equal(night.otH, 0.25);
  assert.equal(night.totalPay, 209.375);
  const short = { ...hours, start: "09:00", end: "09:08", breakMin: 0 };
  assert.equal(calculateHours(short).workedMin, 8);
  assert.equal(calculateHours({ ...short, roundingMin: 5 }).workedMin, 10);
  assert.equal(calculateHours({ ...short, roundingMin: 15, decimals: 1 }).workedMin, 15);
  assert.equal(calculateHours({ ...short, end: short.start }).workedMin, 0);
  for (const patch of [{ start: "" }, { breakMin: 9 }, { breakMin: 0.25 }, { roundingMin: -1 }, { hourlyRate: 1e12 }]) {
    assert.equal(calculateHours({ ...short, ...patch }).valid, false);
  }
});

test("credit-weighted GPA, term, cumulative and projection", () => {
  const row = {
    ...gpa, courses: [{ id: 1, name: "A course", credits: 4, letter: "A" }, { id: 2, name: "B course", credits: 3, letter: "B" }],
    priorCredits: 30, priorGpa: 3.20, upcomingCredits: 6, expectedGpa: 3.50,
  };
  const result = computeGpa(row);
  assert.equal(result.valid, true);
  assert.equal(result.termQualityPoints, 25);
  near(result.termGpa, 25 / 7);
  near(result.cumulativeGpa, 121 / 37);
  near(result.projectedGpa, 142 / 43);
  near(result.bestCaseGpa, 145 / 43);
  near(result.worstCaseGpa, 121 / 43);
  near(computeGpa({ ...row, priorCredits: 0, upcomingCredits: 0 }).projectedGpa, 25 / 7);
  near(computeGpa({ ...row, courses: [{ id: 1, name: "", credits: 2.5, letter: "F" }] }).termGpa, 0);
  for (const patch of [{ priorGpa: 4.01 }, { expectedGpa: NaN }, { upcomingCredits: -1 }, { courses: [] }]) {
    assert.equal(computeGpa({ ...row, ...patch }).valid, false);
  }
});

const mortgage: PmiInputs = {
  homeValue: 300000, dpMode: "percent", dpPct: 10, dpAmt: 30000, interestRate: 6, loanTerm: 30,
  loanType: "conventional", propertyUse: "primary", startMonth: "Jan", startYear: "2027",
  paymentFreq: "monthly", pmiMode: "auto", manualPmiRate: 0.5, propertyTax: 0, homeInsurance: 0,
  hoaFee: 0, extraMonthly: 0, oneTimeExtra: 0, annualExtra: 0, fhaMipMode: "auto", manualFhaMipRate: 0,
  vaFundingFeeRate: 2.15, usdaUpfrontRate: 1, usdaAnnualRate: 0.35, appreciationRate: 0,
};

test("fixed-rate amortization, conventional 80% request model, payoff and frequency scenarios", () => {
  assert.equal(getPmiInputError(mortgage), null);
  const result = calculatePmi(mortgage);
  assert.equal(result.loanAmount, 270000);
  assert.equal(result.monthlyPmi, 112.5);
  near(result.monthlyPI, 1618.786417912445, 0.00000001);
  assert.equal(result.payoffPeriods, 360);
  assert.equal(result.amortizationRows.at(-1)?.balance, 0);
  assert.equal(calculatePmi({ ...mortgage, dpMode: "amount" }).monthlyPmi, 112.5);
  assert.equal(calculatePmi({ ...mortgage, pmiMode: "manual", manualPmiRate: 0.4 }).monthlyPmi, 90);
  assert.equal(calculatePmi({ ...mortgage, dpPct: 20 }).monthlyPmi, 0);
  const zero = { ...mortgage, interestRate: 0, loanTerm: 1 };
  // Twelve $22,500 instalments cross $240,000 after the second one.
  assert.equal(calculatePmi(zero).totalPmiCost, 225);
  assert.equal(calculatePmi({ ...zero, appreciationRate: 20 }).pmiCancelMonth, 2);
  assert.equal(calculatePmi({ ...zero, oneTimeExtra: 30000 }).pmiCancelMonth, 1);
  assert.equal(calculatePmi({ ...zero, propertyUse: "investment" }).totalPmiCost, 1350);
  assert.equal(calculatePmi({ ...zero, extraMonthly: 45000 }).payoffPeriods, 4);
  assert.equal(calculatePmi({ ...zero, annualExtra: 1000 }).totalPI, 270000);
  assert.equal(calculatePmi({ ...zero, paymentFreq: "biweekly" }).periodicPI, 11250);
  assert.equal(calculatePmi({ ...zero, paymentFreq: "biweekly" }).payoffPeriods, 24);
  assert.equal(calculatePmi({ ...zero, paymentFreq: "weekly" }).periodicPI, 5625);
  assert.equal(calculatePmi({ ...zero, paymentFreq: "weekly" }).payoffPeriods, 48);
  for (const patch of [{ homeValue: NaN }, { homeValue: 1e12 }, { dpPct: -1 }, { loanTerm: 41 }, { interestRate: -1 }, { startYear: "" }]) {
    assert.ok(getPmiInputError({ ...mortgage, ...patch }));
  }
});

test("HUD 2023-05 mortgage insurance, VA example and USDA fee arithmetic", () => {
  assert.equal(getFhaAnnualMipRate(96.5, 300000, 30), 0.55);
  near(getFhaAnnualMipRate(96.5, 900000, 30), 0.75);
  assert.equal(getFhaAnnualMipRate(90, 300000, 15), 0.15);
  assert.equal(getFhaAnnualMipRate(79, 900000, 15), 0.40);
  assert.equal(getFhaAnnualMipRate(91, 900000, 15), 0.65);
  // At zero interest over one year, scheduled starting balances average 13/24 of base principal.
  // $240,000 x 13/24 x 0.15% / 12 = $16.25 in the first loan year.
  const fha = { ...mortgage, loanType: "fha" as const, dpPct: 20, interestRate: 0, loanTerm: 1 };
  assert.equal(calculatePmi(fha).upfrontMip, 4200);
  assert.equal(calculatePmi(fha).monthlyMip, 16.25);
  assert.equal(calculatePmi({ ...fha, fhaMipMode: "manual", manualFhaMipRate: 0.3 }).monthlyMip, 32.5);
  assert.equal(calculatePmi({ ...fha, dpPct: 3.5, loanTerm: 30 }).fhaPmiLifetime, true);
  assert.equal(calculatePmi({ ...fha, loanTerm: 30 }).pmiCancelMonth, 132);
  const va = calculatePmi({ ...mortgage, loanType: "va", homeValue: 200000, dpPct: 5, vaFundingFeeRate: 1.5 });
  assert.equal(va.vaFundingFee, 2850);
  assert.equal(va.loanAmount, 192850);
  assert.equal(va.totalPmiCost, 0);
  assert.equal(calculatePmi({ ...mortgage, loanType: "va", vaFundingFeeRate: 0 }).vaFundingFee, 0);
  const usda = calculatePmi({ ...mortgage, loanType: "usda", homeValue: 99000, dpPct: 0, interestRate: 0 });
  assert.equal(usda.upfrontUsdaFee, 1000);
  assert.equal(usda.loanAmount, 100000);
  assert.equal(usda.monthlyMip, 28.72); // $100,000 x (1 - 5.5/360) x 0.35% / 12.
  assert.ok(usda.amortizationRows.at(-1)!.pmi < usda.monthlyMip);
  assert.ok(getPmiInputError({ ...mortgage, loanType: "usda", loanTerm: 15 }));
});

test("2024 Adult Compendium cycling codes and oxygen-equivalent calorie estimate", () => {
  const standard = calcCycling(70, "kg", 60, "01030")!;
  near(standard.gross, 588);
  near(standard.active, 514.5);
  assert.equal(Math.round(standard.active), 515);
  near(calcCycling(100, "lb", 60, "01010")!.gross, 190.5087954, 1e-6);
  const cases = {
    "01010": 4, "01020": 6.8, "01030": 8, "01040": 10, "01050": 12, "01060": 16.8,
    "01008": 8.5, "01009": 8.5, "01003": 14, "01200": 6.8,
    "01210": 3.5, "01228": 8, "01270": 9,
  } as const;
  assert.deepEqual(Object.keys(CYCLING_ACTIVITIES).sort(), Object.keys(cases).sort());
  for (const key of Object.keys(cases) as (keyof typeof cases)[]) {
    near(calcCycling(100, "kg", 100, key)!.gross, 175 * cases[key]);
  }
  assert.equal(calcCycling(70, "kg", 0, "01030")?.gross, 0);
  assert.equal(calcCycling(-1, "kg", 60, "01030"), null);
  assert.equal(calcCycling(70, "kg", 1441, "01030"), null);
  assert.equal(calcCycling(NaN, "kg", 30, "01030"), null);
});

test("NBA box score formulas, zero attempts and custom reference levels", () => {
  const line: ShootingInputs = { fgm: 8, fga: 16, threes: 2, threeAttempts: 6, ftm: 5, fta: 6, leagueFg: 45, leagueThree: 35 };
  const result = calculateShooting(line)!;
  assert.equal(result.points, 23);
  assert.equal(result.fg, 50);
  assert.equal(result.effective, 56.25);
  near(result.three!, 100 / 3);
  near(result.trueShooting!, 2300 / 37.28);
  assert.equal(result.fgVsLeague, "5.0 percentage points");
  assert.equal(calculateShooting({ ...line, leagueFg: 0 })?.fgVsLeague, "50.0 percentage points");
  const empty = calculateShooting({ ...line, fgm: 0, fga: 0, threes: 0, threeAttempts: 0, ftm: 0, fta: 0 })!;
  assert.equal(empty.points, 0);
  assert.equal(empty.effective, null);
  assert.equal(empty.trueShooting, null);
  for (const patch of [{ threeAttempts: 14 }, { ftm: 7 }, { fgm: 0.5 }, { fga: NaN }, { fga: 1e12 }]) {
    assert.equal(calculateShooting({ ...line, ...patch }), null);
  }
});
