import test from "node:test";
import assert from "node:assert/strict";
import { calculateProfitability } from "../../src/domains/calculator/components/ProfitabilityIndexCalculator";
import { calculateForex } from "../../src/domains/calculator/components/ForexProfitCalculator";
import { calculateFixedCharges } from "../../src/domains/calculator/components/FixedChargeCoverageRatioCalculator";
import { calculateDebtToAsset } from "../../src/domains/calculator/components/DebtToAssetRatioCalculator";
import { calculateTotalDebt } from "../../src/domains/calculator/components/TotalDebtRatioCalculator";
import { calculateGrossMargin } from "../../src/domains/calculator/components/GrossMarginCalculator";
import { calculateQuickRatio } from "../../src/domains/calculator/components/QuickRatioCalculator";
import { calculateSafetyMargin } from "../../src/domains/calculator/components/MarginOfSafetyPercentageCalculator";
import { calculateArr } from "../../src/domains/calculator/components/AnnualRecurringRevenueCalculator";
import { calculateGlycemicLoad } from "../../src/domains/calculator/components/GlycemicIndexCalculator";

function near(actual: number | undefined | null, expected: number, tolerance = 1e-9) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("discounted profitability index, conventional IRR and signed cash flows", () => {
  const normal = calculateProfitability(1000, [660, 605], 10);
  near(normal?.ratio, 1.1);
  near(normal?.npv, 100);
  near(calculateProfitability(1000, [1100], 0)?.irr, 10);
  assert.equal(calculateProfitability(1000, [1500, -600], 0)?.irr, null);
  assert.equal(calculateProfitability(0, [0], 0), null);
});

test("forex signed long and short P&L, pip and quote currency conversion", () => {
  const long = calculateForex("long", 1.085, 1.092, 100000, 1, .0001, 1, 100, 1.08, 1.095);
  near(long?.pips, 70);
  near(long?.gross, 700);
  near(long?.margin, 1085);
  near(long?.riskReward, 2);
  near(calculateForex("short", 1.085, 1.092, 100000, 1, .0001, 2, 100, 0, 0)?.gross, -1400);
  near(calculateForex("short", 152, 151, 10000, 1, .01, .005, 20, 153, 150)?.pips, 100);
  assert.equal(calculateForex("long", 0, 1, 100000, 1, .0001, 1, 100, 0, 0), null);
});

test("EBIT plus included lease versus principal, interest and lease", () => {
  const r = calculateFixedCharges(180000, 40000, 50000, 60000);
  near(r?.coverage, 22 / 15);
  assert.equal(r?.cushion, 70000);
  assert.equal(calculateFixedCharges(-10, 0, 0, 0)?.coverage, null);
  assert.equal(calculateFixedCharges(1, 0, -1, 0), null);
});

test("debt to asset ratio on totals or itemized balances", () => {
  const detailed = { mortgage: 220000, auto: 20000, cards: 5000, otherDebt: 5000,
    property: 400000, cash: 20000, investments: 70000, otherAssets: 10000 };
  assert.equal(calculateDebtToAsset("details", detailed)?.ratio, 50);
  assert.equal(calculateDebtToAsset("totals", { debt: 250000, assets: 500000 })?.equity, 250000);
  assert.equal(calculateDebtToAsset("totals", { debt: 10, assets: 0 }), null);
});

test("personal total debt ratio includes student loans and negative equity", () => {
  const normal = { mortgage: 200000, auto: 15000, student: 25000, cards: 5000, otherDebt: 5000,
    property: 350000, cash: 30000, investments: 75000, otherAssets: 45000 };
  assert.equal(calculateTotalDebt(normal)?.ratio, 50);
  assert.equal(calculateTotalDebt({ ...normal, mortgage: 600000 })?.equity, -150000);
  assert.equal(calculateTotalDebt({ ...normal, student: Infinity }), null);
});

test("gross profit, sales margin and cost markup use distinct denominators", () => {
  const result = calculateGrossMargin(100, 60);
  assert.equal(result?.profit, 40);
  assert.equal(result?.margin, 40);
  near(result?.markup, 100 * 40 / 60);
  assert.equal(calculateGrossMargin(50, 60)?.margin, -20);
  assert.equal(calculateGrossMargin(0, 0)?.margin, null);
  assert.equal(calculateGrossMargin(10, 0)?.markup, null);
});

test("quick assets and break-even margin with undefined ratios", () => {
  assert.deepEqual(calculateQuickRatio(50000, 30000, 80000, 100000), { quick: 160000, ratio: 1.6, cushion: 60000 });
  assert.equal(calculateQuickRatio(50000, 0, 0, 0)?.ratio, null);
  assert.deepEqual(calculateSafetyMargin(250000, 175000), { margin: 75000, percent: 30 });
  assert.deepEqual(calculateSafetyMargin(140000, 175000), { margin: -35000, percent: -25 });
  assert.equal(calculateSafetyMargin(0, 175000)?.percent, null);
});

test("ARR annualization and retention exclude new business from the opening cohort", () => {
  const normal = calculateArr(50000, 2500, 1000, 800, 200);
  assert.equal(normal?.currentArr, 600000);
  assert.equal(normal?.closingArr, 630000);
  assert.equal(normal?.retention, 100);
  near(normal?.projection, 600000 * 1.05 ** 12);
  assert.equal(calculateArr(0, 1000, 0, 0, 0)?.closingArr, 12000);
  assert.equal(calculateArr(0, 1000, 0, 0, 0)?.retention, null);
  assert.equal(calculateArr(5, 20, 0, 6, 0), null);
});

test("glycemic load scales the published GI by available grams per portion", () => {
  assert.equal(calculateGlycemicLoad(60, 25), 15);
  assert.equal(calculateGlycemicLoad(60, 12.5), 7.5);
  assert.equal(calculateGlycemicLoad(75, 10), 7.5);
  assert.equal(calculateGlycemicLoad(60, 0), 0);
  assert.equal(calculateGlycemicLoad(60, -1), null);
});
