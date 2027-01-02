import test from "node:test";
import assert from "node:assert/strict";
import { calculateSequence } from "../../src/domains/calculator/components/NumberSequenceCalculator";
import { calculateRoot } from "../../src/domains/calculator/components/RootCalculator";
import { calculateAcceleration } from "../../src/domains/calculator/components/AccelerationCalculator";
import { calculateAvogadro } from "../../src/domains/calculator/components/AvogadrosNumberCalculator";
import { calculateMtbf } from "../../src/domains/calculator/components/MtbfCalculator";
import { calculateYoutube } from "../../src/domains/calculator/components/YoutubeRevenueCalculator";
import { calculateAdsense } from "../../src/domains/calculator/components/AdsenseRevenueCalculator";
import { solveMargin } from "../../src/domains/calculator/components/MarginCalculator";
import { calculateRealReturn } from "../../src/domains/calculator/components/InflationAdjustedReturnCalculator";
import { calculateHourly } from "../../src/domains/calculator/components/HourlyWageCalculator";

function near(actual: number | null | undefined, expected: number, tolerance = 1e-8) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("arithmetic, geometric and standard Fibonacci sums and edge cases", () => {
  assert.deepEqual(calculateSequence("arithmetic", 2, 3, 5), { terms: ["2", "5", "8", "11", "14"], sum: "40" });
  assert.deepEqual(calculateSequence("geometric", 2, 3, 4), { terms: ["2", "6", "18", "54"], sum: "80" });
  assert.deepEqual(calculateSequence("fibonacci", NaN, NaN, 6), { terms: ["0", "1", "1", "2", "3", "5"], sum: "12" });
  assert.equal(calculateSequence("fibonacci", 0, 0, 80)?.terms.at(-1), "14472334024676221");
  assert.equal(calculateSequence("geometric", 2, 0, 3)?.sum, "2");
  assert.equal(calculateSequence("geometric", 2, 1e100, 20), null);
});

test("principal complex angle, real odd roots and reciprocals", () => {
  const even = calculateRoot(-16, 4);
  near(even?.real, Math.sqrt(2));
  near(even?.imaginary, Math.sqrt(2));
  near(calculateRoot(-16, -2)?.imaginary, -.25);
  near(calculateRoot(-125, 3)?.real, -5);
  near(calculateRoot(81, -2)?.real, 1 / 9);
  assert.equal(calculateRoot(0, -2), null);
});

test("average acceleration keeps endpoint velocity signs", () => {
  assert.deepEqual(calculateAcceleration(0, 30, 6), { acceleration: 5, change: 30 });
  assert.equal(calculateAcceleration(-12, -4, 2)?.acceleration, 4);
  assert.equal(calculateAcceleration(12, 4, 2)?.acceleration, -4);
  assert.equal(calculateAcceleration(12, 4, 0), null);
});

test("SI Avogadro constant, mass basis and ideal gas in atmospheres", () => {
  near((calculateAvogadro("particles", 2, 0, 0, 0)?.particles ?? 0) / 1e23, 12.04428152);
  near(calculateAvogadro("mass", 18.015, 18.015, 0, 0)?.moles, 1);
  near(calculateAvogadro("gas", 1, 0, 0, 1)?.volume, 8.31446261815324 * 273.15 * 1000 / 101325);
  assert.equal(calculateAvogadro("gas", 1, 0, -273.15, 1), null);
  assert.equal(calculateAvogadro("mass", 1, 0, 0, 0), null);
});

test("MTBF observed exposure and exponential survival at chosen horizon", () => {
  const normal = calculateMtbf(1000, 5, 10, 100, 20);
  assert.equal(normal?.mtbf, 200);
  near(normal?.availability, 1000 / 1050);
  near(normal?.reliability, Math.exp(-.5));
  assert.equal(calculateMtbf(1000, 0, 10, 100, 20)?.mtbf, null);
  assert.equal(calculateMtbf(1000, 2.5, 10, 100, 20), null);
});

test("views and creator RPM convert to daily, 30- and 365-day earnings", () => {
  assert.deepEqual(calculateYoutube(10000, 4.5), { daily: 45, month: 1350, year: 16425, annualViews: 3650000 });
  assert.equal(calculateYoutube(10000, 0)?.year, 0);
  assert.equal(calculateYoutube(-1, 4.5), null);
});

test("AdSense page RPM and ad-impression click model use separate denominators", () => {
  assert.equal(calculateAdsense("rpm", 5000, 5, 0, 0, 0)?.daily, 25);
  const click = calculateAdsense("cpc", 5000, 0, 2, 1, .25);
  assert.deepEqual(click, { daily: 25, impressions: 10000, clicks: 100, effectiveRpm: 5 });
  assert.equal(calculateAdsense("rpm", 0, 5, 0, 0, 0)?.effectiveRpm, null);
  assert.equal(calculateAdsense("cpc", 100, 0, 2, 101, 1), null);
});

test("margin and markup modes including zero denominators", () => {
  assert.equal(solveMargin("costRevenue", 60, 100, 0, 0)?.margin, 40);
  assert.equal(solveMargin("costMargin", 60, 0, 40, 0)?.revenue, 100);
  assert.equal(solveMargin("revenueMargin", 0, 100, 40, 0)?.cost, 60);
  near(solveMargin("costMarkup", 60, 0, 0, 40)?.revenue, 84);
  assert.equal(solveMargin("costMargin", 60, 0, 100, 0), null);
});

test("Fisher real-return ratio and end-of-period purchasing power", () => {
  const result = calculateRealReturn(10000, 8, 3, 1);
  near(result?.real, (1.08 / 1.03 - 1) * 100);
  near(result?.purchasingPower, 10800 / 1.03);
  near(calculateRealReturn(10000, 8, 3, 0)?.purchasingPower, 10000);
  assert.equal(calculateRealReturn(10000, 8, -100, 1), null);
});

test("annual gross pay divided over actual paid hours and weeks", () => {
  const wage = calculateHourly(65000, 40, 5, 52);
  assert.equal(wage?.totalHours, 2080);
  assert.equal(wage?.hourly, 31.25);
  assert.equal(wage?.daily, 250);
  near(wage?.monthly, 65000 / 12);
  assert.equal(calculateHourly(20000, 20, 5, 50)?.hourly, 20);
  assert.equal(calculateHourly(65000, 40, 0, 52), null);
});
