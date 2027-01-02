import test from "node:test";
import assert from "node:assert/strict";
import { convertMicrowave } from "../../src/domains/calculator/components/MicrowaveWattageConversionCalculator";
import { calculateLease } from "../../src/domains/calculator/components/AutoLeaseCalculator";
import { compareEarlyPayoff } from "../../src/domains/calculator/components/EarlyLoanPayoffSavingsCalculator";
import { calculateTotalLoan } from "../../src/domains/calculator/components/TotalLoanCostCalculator";
import { calculateAnnualCarCost } from "../../src/domains/calculator/components/MonthlyCarPaymentToAnnualCostCalculator";
import { calculateOwnership } from "../../src/domains/calculator/components/TotalCostOfOwnershipCalculator";
import { calculateCarInterest } from "../../src/domains/calculator/components/CarFinancingInterestCalculator";
import { calculateAffordability } from "../../src/domains/calculator/components/CarAffordabilityCalculator";
import { convertAcademicCredits } from "../../src/domains/calculator/components/QuarterToSemesterCreditCalculator";
import { calculateArm } from "../../src/domains/calculator/components/AdjustableRateMortgageCalculator";

function near(actual: number | null | undefined, expected: number, tolerance = 1e-8) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("microwave equal energy uses output watts times seconds", () => {
  assert.deepEqual(convertMicrowave(1000, 800, 2, 0), { original: 120, equivalent: 150, energy: 120000 });
  assert.equal(convertMicrowave(800, 1000, 0, 0)?.equivalent, 0);
  assert.equal(convertMicrowave(1000, 0, 2, 0), null);
  assert.equal(convertMicrowave(1000, 800, 2, 60), null);
});

test("lease factor uses adjusted cap cost plus residual from MSRP", () => {
  const r = calculateLease(40000, 36000, 2000, 0, 36, .001, 50, 5, 400, 0);
  assert.equal(r?.cap, 34400);
  assert.equal(r?.residual, 20000);
  near(r?.payment, 477.12);
  near(r?.cashCost, 19176.32);
  const trade = calculateLease(40000, 36000, 1000, 1000, 36, .001, 50, 5, 400, 0);
  near(trade?.economicCost, 19176.32);
  assert.equal(calculateLease(40000, 10000, 0, 0, 36, .001, 50, 5, 0, 0), null);
});

test("early payoff extras and final payment reduce the modeled interest", () => {
  const recurring = compareEarlyPayoff(1200, 0, 12, 50, 0, 1);
  assert.equal(recurring?.accelerated.monthsPaid, 8);
  assert.equal(recurring?.monthsSaved, 4);
  const immediate = compareEarlyPayoff(1200, 12, 12, 0, 2000, 1);
  near(immediate?.accelerated.interest, 12);
  near(immediate?.accelerated.schedule.monthly[0].payment, 1212);
  assert.equal(compareEarlyPayoff(1200, 0, 12, 0, 500, 14), null);
});

test("total loan outlay counts financed or upfront fees once", () => {
  const upfront = calculateTotalLoan("upfront", 24000, 0, 48, 250, 150);
  const financed = calculateTotalLoan("financed", 24000, 0, 48, 250, 150);
  assert.equal(upfront?.payment, 500);
  near(upfront?.total, 24400);
  near(financed?.payment, 24400 / 48);
  near(financed?.total, 24400);
  assert.equal(calculateTotalLoan("upfront", 24000, 0, 48, -250, 150), null);
});

test("cash budget counts only installments remaining within each period", () => {
  const r = calculateAnnualCarCost(500, 6, [1200, 1800, 500, 200, 300]);
  assert.equal(r?.annual, 7000);
  assert.equal(r?.fiveYear, 23000);
  assert.equal(calculateAnnualCarCost(500, 0, [200])?.annual, 200);
  assert.equal(calculateAnnualCarCost(500, 2.5, [200]), null);
});

test("TCO counts depreciation, expenses and only accrued interest", () => {
  const zero = calculateOwnership(20000, 14000, 5000, 1000, 0, 60, 2, 10000, 25, 3, [1800]);
  near(zero?.total, 13000);
  near(zero?.perMile, .65);
  const a = calculateOwnership(20000, 14000, 5000, 1000, 12, 60, 1, 0, 25, 3, [1800]);
  // Balance at month 12 is the present value of 48 remaining payments.
  const payment = 16000 * .01 / (1 - 1.01 ** -60);
  const expectedBalance = payment * (1 - 1.01 ** -48) / .01;
  near(a?.balance, expectedBalance);
  near(a?.interest, payment * 12 - (16000 - expectedBalance));
  assert.equal(a?.perMile, null);
});

test("car interest uses entered principal or builds principal once from price", () => {
  near(calculateCarInterest("principal", 12000, 3000, 0, 0, 12, 1)?.interest, 120);
  const quote = calculateCarInterest("quote", 15000, 4500, 10, 0, 12, 1);
  assert.equal(quote?.borrowed, 12000);
  near(quote?.interest, 120);
  assert.equal(calculateCarInterest("quote", 12000, 13000, 0, 0, 0, 1), null);
});

test("affordability discounts payments then solves price before tax", () => {
  const quote = calculateAffordability(500, 3000, 5000, 1000, 1000, 0, 60, 10);
  assert.equal(quote?.financing, 30000);
  assert.equal(quote?.price, 32727.27);
  near(calculateAffordability(101, 0, 0, 0, 0, 12, 1, 0)?.financing, 100);
  assert.equal(calculateAffordability(0, 0, 0, 100, 0, 0, 60, 0)?.price, null);
});

test("quarter credit and semester credit conversions with correct combined total", () => {
  assert.deepEqual(convertAcademicCredits("quarter", 45, 12, 120), { converted: 30, semesterTotal: 42, remaining: 78, progress: 35 });
  assert.deepEqual(convertAcademicCredits("semester", 15, 12, 0), { converted: 22.5, semesterTotal: 27, remaining: null, progress: null });
  assert.equal(convertAcademicCredits("quarter", -1, 0, 0), null);
});

test("ARM recomputes payment with first, later and lifetime caps", () => {
  const two = calculateArm(1200, 0, 2, 0, 1, 1, 3, 2, 2, 0, 6);
  assert.equal(two?.actualFirstPayment, 600);
  assert.equal(two?.maxPayment, 601);
  assert.equal(two?.endingRate, 2);
  assert.equal(calculateArm(1200, 0, 6, 0, 1, 1, 3, 2, 1, 0, 4)?.endingRate, 4);
  assert.equal(calculateArm(1200, 0, 6, 4, 1, 1, -3, 2, 1, 3, 5)?.endingRate, 3);
  assert.equal(calculateArm(1200, 0, 2, 3, 3, 1, 1, 1, 1, 0, 5), null);
});
