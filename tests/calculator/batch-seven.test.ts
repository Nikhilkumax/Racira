import test from "node:test";
import assert from "node:assert/strict";
import { calculateCapm } from "../../src/domains/calculator/components/CapitalAssetPricingModelCalculator";
import { calculateYieldToCall } from "../../src/domains/calculator/components/YieldToCallCalculator";
import { calculateZeroCoupon } from "../../src/domains/calculator/components/ZeroCouponBondCalculator";
import { calculateGrowth } from "../../src/domains/calculator/components/CagrCalculator";
import { calculateDoubling } from "../../src/domains/calculator/components/RuleOf72Calculator";
import { calculateLtc } from "../../src/domains/calculator/components/LoanToCostRatioCalculator";
import { calculateRecast } from "../../src/domains/calculator/components/MortgageRecastCalculator";
import { calculateBusinessLoan } from "../../src/domains/calculator/components/BusinessLoanPaymentCalculator";
import { calculateOrigination } from "../../src/domains/calculator/components/LoanOriginationFeeCalculator";
import { compareRebate } from "../../src/domains/calculator/components/CashBackVsLowInterestCalculator";

function near(actual: number | undefined | null, expected: number, tolerance = 1e-8) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("CAPM market premium scales with positive, zero and negative beta", () => {
  near(calculateCapm(4.5, 1.2, 10.5)?.expected, 11.7);
  near(calculateCapm(4.5, 0, 10.5)?.expected, 4.5);
  near(calculateCapm(4.5, -1, 10.5)?.expected, -1.5);
  assert.equal(calculateCapm(0, NaN, 1), null);
});

test("call redemption differs from coupon face, across coupon frequencies", () => {
  near(calculateYieldToCall(1000, 1000, 6, 1020, 1, 1)?.yield, 8);
  for (const frequency of [1, 2, 4, 12]) near(calculateYieldToCall(1000, 1000, 6, 1000, 3, frequency)?.yield, 6);
  near(calculateYieldToCall(1250, 1000, 0, 1000, 1, 1)?.yield, -20);
  assert.equal(calculateYieldToCall(1000, 1000, 6, 1000, 0.7, 4), null);
});

test("zero-coupon present value and discount compound through maturity", () => {
  const result = calculateZeroCoupon(1210, 10, 2);
  near(result?.price, 1000);
  near(result?.totalReturn, 21);
  near(calculateZeroCoupon(810, -10, 2)?.price, 1000);
  near(calculateZeroCoupon(1000, 0, 10)?.discount, 0);
  assert.equal(calculateZeroCoupon(1000, -100, 1), null);
});

test("CAGR, future value and time modes invert the compound growth equation", () => {
  near(calculateGrowth("cagr", 10000, 14641, 4, 0), 10);
  near(calculateGrowth("future", 10000, 0, 4, 10), 14641);
  near(calculateGrowth("years", 10000, 14641, 0, 10), 4);
  assert.equal(calculateGrowth("cagr", 10000, 0, 4, 0), -100);
  assert.equal(calculateGrowth("years", 10000, 14641, 0, -10), null);
  assert.equal(calculateGrowth("years", 10000, 10000, 0, 0), 0);
});

test("doubling rules approximate forward and reverse annual compounding", () => {
  const at8 = calculateDoubling("rate", 8);
  assert.equal(at8?.rule72, 9);
  near(at8?.exact, Math.log(2) / Math.log(1.08));
  const at9 = calculateDoubling("years", 9);
  assert.equal(at9?.rule72, 8);
  near(at9?.exact, (2 ** (1 / 9) - 1) * 100);
  assert.equal(calculateDoubling("rate", 0), null);
});

test("loan-to-cost cap and loan-to-value compare different denominators", () => {
  assert.deepEqual(calculateLtc(600000, 800000, 1000000, 70), {
    ratio: 75, valueRatio: 60, maximum: 560000, equity: 200000, excess: 0, withinLimit: false,
  });
  assert.equal(calculateLtc(0, 100000, 0, 80)?.valueRatio, null);
  assert.equal(calculateLtc(0, 100000, 100000, 80)?.valueRatio, 0);
  assert.equal(calculateLtc(100, 0, 100, 80), null);
});

test("same-term mortgage recast with and without interest and fees", () => {
  const fixed = calculateRecast(120000, 0, 120, 24000, 250);
  assert.equal(fixed?.oldPayment, 1000);
  assert.equal(fixed?.payment, 800);
  assert.equal(fixed?.netSavings, -250);
  near(calculateRecast(120000, 12, 1, 24000, 250)?.netSavings, -10);
  assert.equal(calculateRecast(120000, 5, 120, 130000, 0), null);
});

test("business installment, withheld proceeds and cash coverage", () => {
  const loan = calculateBusinessLoan(12000, 0, 12, 600, 1500);
  assert.equal(loan?.monthlyPayment, 1000);
  assert.equal(loan?.netAmount, 11400);
  assert.equal(loan?.coverage, 1.5);
  assert.equal(loan?.schedule.yearly.length, 1);
  near(calculateBusinessLoan(1050, 0, 1, 50, 0)?.apr, 60);
  assert.equal(calculateBusinessLoan(12000, 0, 12, 12000, 0), null);
});

test("origination fee collected upfront, deducted or financed", () => {
  const calc = (mode: string) => calculateOrigination(mode, 100000, 20, 1, 500, 0, 10);
  assert.equal(calc("upfront")?.cashToClose, 21300);
  assert.equal(calc("upfront")?.disbursed, 80000);
  assert.equal(calc("deducted")?.disbursed, 79200);
  assert.equal(calc("rolled")?.financed, 80800);
  assert.equal(calc("rolled")?.cashToClose, 20500);
  assert.equal(calculateOrigination("rolled", 100000, 110, 1, 500, 0, 10), null);
});

test("rebate comparison includes principal and finds early payoff crossover", () => {
  const sameRates = compareRebate(20000, 5000, 5, 0, 0, 50);
  assert.equal(sameRates?.difference, 1000);
  assert.equal(sameRates?.rebatePayment, 280);
  assert.equal(sameRates?.crossover, null);
  // After one month $990 at 12% incurs $9.90, less than $10. The next period exceeds the rebate.
  const crossover = compareRebate(1000, 0, 1, 12, 0, 12);
  assert.equal(crossover?.crossover, 2);
  assert.ok(crossover && crossover.difference < 0);
  assert.equal(compareRebate(1000, 990, 10, 0, 0, 12), null);
});
