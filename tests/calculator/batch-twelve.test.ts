import test from "node:test";
import assert from "node:assert/strict";
import { calculateAssetCoverage } from "../../src/domains/calculator/components/AssetCoverageRatioCalculator";
import { calculateBuyDown } from "../../src/domains/calculator/components/BuyDownCalculator";
import { calculateGrossIncome } from "../../src/domains/calculator/components/GrossIncomeCalculator";
import { calculateHousingRatio } from "../../src/domains/calculator/components/HousingRatioCalculator";
import { calculateNetIncome } from "../../src/domains/calculator/components/NetIncomeCalculator";
import { calculateCarCostPerMile } from "../../src/domains/calculator/components/TotalCarCostPerMileCalculator";
import { calculateMpg } from "../../src/domains/calculator/components/MilesPerGallonCalculator";
import { number, percent, usd } from "../../src/domains/calculator/components/ui/NumericCalculator";

function near(actual: number | null | undefined, expected: number, tolerance = 1e-8) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("book tangible assets less non-debt current liabilities", () => {
  const r = calculateAssetCoverage(10e6, 1.5e6, 2e6, .5e6, 3e6);
  assert.equal(r?.available, 7e6);
  near(r?.ratio, 7 / 3);
  assert.equal(calculateAssetCoverage(100, 0, 0, 0, 0)?.ratio, null);
  assert.equal(calculateAssetCoverage(100, 0, 10, 15, 30), null);
  assert.equal(calculateAssetCoverage(100, 0, 0, 0, Number.MIN_VALUE)?.ratio, null);
});

test("temporary subsidy uses note payment less the borrower portion in all modes", () => {
  const payment = (rate: number) => 300000 * (rate / 1200) / (1 - (1 + rate / 1200) ** -360);
  const note = payment(6);
  near(calculateBuyDown("1-0", 300000, 6, 30)?.funds, 12 * (note - payment(5)));
  near(calculateBuyDown("2-1", 300000, 6, 30)?.funds, 12 * (2 * note - payment(4) - payment(5)));
  near(calculateBuyDown("3-2-1", 300000, 6, 30)?.funds, 12 * (3 * note - payment(3) - payment(4) - payment(5)));
  near(calculateBuyDown("1-0", 300000, 1, 30)?.periods[0].borrower, 300000 / 360);
  assert.equal(calculateBuyDown("3-2-1", 300000, 2, 30), null);
});

test("gross income annualization in every supported input period", () => {
  assert.equal(calculateGrossIncome("hourly", 35, 40, 0, 52)?.annual, 72800);
  assert.equal(calculateGrossIncome("daily", 200, 0, 5, 50)?.annual, 50000);
  assert.equal(calculateGrossIncome("weekly", 1000, 0, 0, 52)?.annual, 52000);
  assert.equal(calculateGrossIncome("biweekly", 2000, 0, 0, 52)?.annual, 52000);
  assert.equal(calculateGrossIncome("semi-monthly", 3000, 0, 0, 0)?.annual, 72000);
  assert.equal(calculateGrossIncome("monthly", 6000, 0, 0, 0)?.annual, 72000);
  assert.equal(calculateGrossIncome("annual", 72000, 0, 0, 0)?.annual, 72000);
  assert.equal(calculateGrossIncome("hourly", 35, 0, 0, 52), null);
});

test("front-end housing ratio on either income basis with signed headroom", () => {
  const costs = [2200, 400, 150, 200, 0];
  near(calculateHousingRatio("annual", 120000, costs, 28)?.ratio, 29.5);
  near(calculateHousingRatio("monthly", 10000, costs, 28)?.gap, -150);
  assert.equal(calculateHousingRatio("annual", 0, costs, 28), null);
  assert.equal(calculateHousingRatio("annual", 1200, [150], 28)?.remaining, -50);
});

test("net income subtracts documented taxes and deductions once", () => {
  const r = calculateNetIncome(75000, [9000, 3000, 0, 5000], [1800, 3750]);
  assert.equal(r?.taxes, 17000);
  assert.equal(r?.net, 52450);
  near(r?.monthly, 52450 / 12);
  near(r?.biweekly, 52450 / 26);
  assert.equal(calculateNetIncome(100, [110], [])?.net, -10);
  assert.equal(calculateNetIncome(0, [], [])?.taxShare, null);
});

test("vehicle economic cost counts depreciation and interest without repayment of principal", () => {
  const r = calculateCarCostPerMile(15000, 25, 3.5, 4500, 1200, [1200, 800, 200]);
  assert.equal(r?.fuel, 2100);
  assert.equal(r?.annual, 10000);
  near(r?.perMile, 10000 / 15000);
  assert.equal(calculateCarCostPerMile(0, 25, 3.5, 4500, 0, [])?.perMile, null);
  assert.equal(calculateCarCostPerMile(100, 0, 3.5, 4500, 0, []), null);
  assert.equal(calculateCarCostPerMile(Number.MIN_VALUE, 25, 3.5, 4500, 0, [])?.perMile, null);
});

test("formatters use a visible unavailable state for nonfinite numeric results", () => {
  assert.equal(number(Infinity), "Unavailable");
  assert.equal(percent(-Infinity), "Unavailable");
  assert.equal(usd(NaN), "Unavailable");
});

test("MPG and metric units match measured fuel and distance in both modes", () => {
  const measured = calculateMpg("trip", 300, 0, 0, 12, 3.5, 16);
  assert.equal(measured?.mpg, 25);
  assert.equal(measured?.tripCost, 42);
  near(measured?.metric, 100 * 12 * 3.785411784 / (300 * 1.609344));
  assert.equal(measured?.tankRange, 400);
  near(calculateMpg("odometer", 0, 45000, 45300, 12, 3.5, 0)?.perMile, .14);
  assert.equal(calculateMpg("odometer", 0, 45000, 44999, 12, 3.5, 0), null);
  assert.equal(calculateMpg("trip", 0, 0, 0, 12, 3.5, 0)?.metric, null);
});
