import test from "node:test";
import assert from "node:assert/strict";
import { calculateReturns } from "../../src/domains/calculator/components/ReturnsProcessingCostCalculator";
import { calculateRv, DEFAULTS as rv } from "../../src/domains/calculator/components/RvLoanPaymentCalculator";
import { calculateReaction } from "../../src/domains/calculator/components/ReactionTimeCalculator";
import { calculatePayoff, DEFAULTS as payoff } from "../../src/domains/calculator/components/PersonalLoanPayoffCalculator";
import { calculatePoints, DEFAULTS as points } from "../../src/domains/calculator/components/MortgagePointsCalculator";
import { calculateTaxRefund } from "../../src/domains/calculator/components/TaxRefundCalculator";
import { calculateAlternator } from "../../src/domains/calculator/components/AlternatorOutputCalculator";
import { calculateFha, DEFAULTS as fha } from "../../src/domains/calculator/components/FhaLoanCalculator";
import { calculateCostPerMile } from "../../src/domains/calculator/components/CostPerMileCalculator";
import { amortize, pmt, totalPaid } from "../../src/lib/auto/autoFinance";

const near = (value: number, expected: number, tolerance = 1e-8) =>
  assert.ok(Math.abs(value - expected) <= tolerance, `${value} differs from ${expected}`);

test("per-return variable cost and weighted loss of inventory value", () => {
  const estimate = calculateReturns(100, 80, 5, 4, 1, 25);
  assert.equal(estimate?.totalUnitCost, 30);
  assert.equal(estimate?.totalMonthlyCost, 3000);
  assert.equal(calculateReturns(0, 80, 5, 4, 1, 25)?.totalMonthlyCost, 0);
  assert.equal(calculateReturns(100, 80, 0, 0, 0, 100)?.totalUnitCost, 80);
  for (const count of [1.25, -1, NaN, 1e20]) assert.equal(calculateReturns(count, 80, 5, 4, 1, 25), null);
  assert.equal(calculateReturns(100, 80, 5, 4, 1, 101), null);
});

test("fixed-rate instalment payments, trade credit and capped final RV payment", () => {
  const quote = { ...rv, price: 12000, downPct: 10, tradeIn: 800, rate: 0, termYears: 5, salesTaxPct: 5, fees: 400, extraMonthly: 100 };
  const model = calculateRv(quote);
  assert.equal(model.financed, 11000);
  near(model.monthly, 11000 / 60);
  near(model.monthlyTotal, 11000 / 60 + 100);
  assert.equal(model.payoffMonths, 39);
  assert.equal(model.totalInterest, 0);
  assert.equal(model.totalCost, 13000);
  assert.equal(calculateRv({ ...quote, downPct: 100, tradeIn: 1000 }).monthlyTotal, 0);
  assert.equal(calculateRv({ ...quote, rate: -1 }).breakdown.length, 0);
  assert.equal(calculateRv({ ...quote, fees: NaN }).breakdown.length, 0);
  // Twelve 12%-annual installments on $1,000, computed using the annuity equation.
  near(pmt(1000, 12, 1), 88.8487886783417);
  const instant = amortize(1000, 12, 1, { extraMonthly: 2000 });
  assert.equal(instant.length, 1);
  assert.equal(totalPaid(instant), 1010);
});

test("constant-speed reaction distance in feet and metres", () => {
  const estimate = calculateReaction({ speed: "60", reactionTime: "1.5" });
  assert.equal(estimate.distanceFt, 132);
  assert.equal(estimate.distanceM, 40.2);
  const row = estimate.schedule.find(row => row.speed === 60);
  assert.equal(row?.alert, 132);
  assert.equal(row?.distracted, 264);
  assert.equal(calculateReaction({ speed: "0", reactionTime: "1.5" }).distanceFt, 0);
  assert.equal(calculateReaction({ speed: "60", reactionTime: "0" }).distanceM, 0);
  for (const speed of ["", "4a", "-1", "1e60"]) {
    assert.equal(calculateReaction({ speed, reactionTime: "1.5" }).isError, true);
  }
});

test("personal-loan and hypothetical minimum-payment schedules", () => {
  const base = { ...payoff, balance: 1000, apr: 12, payment: 520, extra: 0, annualFee: 0, decimals: 2 };
  const two = calculatePayoff(base);
  assert.equal(two.months, 2);
  assert.equal(two.firstPrincipal, 510);
  near(two.totalInterest, 14.9);
  near(two.totalCost, 1014.9);
  const fast = calculatePayoff({ ...base, extra: 500 });
  assert.equal(fast.months, 1);
  near(fast.interestSaved, 4.9);
  const fee = calculatePayoff({ ...base, apr: 0, payment: 100, extra: 20, annualFee: 120 });
  assert.equal(fee.months, 10);
  assert.equal(fee.monthsBase, 12);
  near(fee.totalCost, 1100);
  assert.equal(calculatePayoff({ ...base, strategy: "min2", balance: 2000, apr: 0 }).minPayment, 40);
  assert.equal(calculatePayoff({ ...base, strategy: "min3", balance: 2000, apr: 0 }).minPayment, 60);
  assert.equal(calculatePayoff({ ...base, payment: 10 }).valid, false);
  assert.equal(calculatePayoff({ ...base, payment: 10, extra: 1000 }).monthsBase, null);
  assert.equal(calculatePayoff({ ...base, annualFee: -1 }).valid, false);
  assert.equal(calculatePayoff({ ...base, balance: NaN }).valid, false);
});

test("discount points cash-flow break-even and interest horizon", () => {
  const quote = { ...points, loanAmount: 120000, rate: 0, altRate: 6, termYears: 15, points: 1, yearsStay: 1, extraMonthly: 0 };
  const estimate = calculatePoints(quote);
  assert.equal(estimate.pointsCost, 1200);
  near(estimate.paymentAlt, 1012.62819365814);
  near(estimate.payment, 120000 / 180);
  assert.equal(estimate.breakEvenMonths, 4);
  near(estimate.netAtStay, 5861.53750421067);
  near(calculatePoints({ ...quote, extraMonthly: 200 }).netAtStay, 5794.42502963069);
  assert.equal(calculatePoints({ ...quote, altRate: 0 }).breakEvenMonths, null);
  assert.equal(calculatePoints({ ...quote, yearsStay: 0 }).netAtStay, -1200);
  assert.equal(calculatePoints({ ...quote, points: 0 }).breakEvenMonths, 0);
  assert.equal(calculatePoints({ ...quote, extraMonthly: 1e12 }).valid, false);
  assert.equal(calculatePoints({ ...quote, rate: NaN }).valid, false);
});

test("IRS ordinary-income schedules by filing status, year, and deduction or credits", () => {
  const input = {
    taxYear: "2026", status: "single", useStandard: true, agi: 80000, withheld: 9000, estimatedPayments: 0,
    deductions: 0, nonRefundableCredits: 0, refundableCredits: 0,
  } as const;
  assert.equal(calculateTaxRefund(input)?.taxable, 63900);
  assert.equal(calculateTaxRefund(input)?.tax, 8770);
  assert.equal(calculateTaxRefund(input)?.refund, 230);
  assert.equal(calculateTaxRefund({ ...input, taxYear: "2027" })?.refund, 510.5);
  assert.equal(calculateTaxRefund({ ...input, status: "joint" })?.tax, 5240);
  assert.equal(calculateTaxRefund({ ...input, status: "head" })?.tax, 6348);
  assert.equal(calculateTaxRefund({ ...input, status: "separate" })?.tax, 8770);
  assert.equal(calculateTaxRefund({ ...input, status: "survivor" })?.tax, 5240);
  assert.equal(calculateTaxRefund({ ...input, agi: 16100, withheld: 100, refundableCredits: 250 })?.refund, 350);
  assert.equal(calculateTaxRefund({ ...input, agi: 16100.05, withheld: 0 })?.refund, -0.01);
  assert.equal(calculateTaxRefund({ ...input, useStandard: false, deductions: 20000, nonRefundableCredits: 500, refundableCredits: 200, estimatedPayments: 50 })?.refund, 1838);
  assert.equal(calculateTaxRefund({ ...input, withheld: 0 })?.refund, -8770);
  assert.equal(calculateTaxRefund({ ...input, agi: NaN }), null);
  assert.equal(calculateTaxRefund({ ...input, agi: 1e30 }), null);
});

test("DC electrical power and current margins at two measured operating points", () => {
  const input = { voltage: 14, idle: 75, running: 120, base: 30, audio: 280, lighting: 140, extra: 0 };
  assert.deepEqual(calculateAlternator(input), { wattsCurrent: 30, total: 60, idleMargin: 15, runningMargin: 60 });
  assert.equal(calculateAlternator({ ...input, extra: 15 })?.idleMargin, 0);
  assert.equal(calculateAlternator({ ...input, extra: 45 })?.idleMargin, -30);
  assert.equal(calculateAlternator({ ...input, voltage: 0 }), null);
  assert.equal(calculateAlternator({ ...input, audio: NaN }), null);
});

test("HUD FHA premium average scheduled balances with a financed upfront premium", () => {
  const quote = {
    ...fha, price: 200000, downPct: 10, rate: 0, termYears: 15, upfrontMipPct: 1.75, annualMipPct: 0.15,
    propertyTaxPct: 0, homeInsAnnual: 0, hoaMonthly: 0, decimals: 2,
  };
  const estimate = calculateFha(quote);
  assert.equal(estimate.baseLoan, 180000);
  assert.equal(estimate.totalLoan, 183150);
  assert.equal(estimate.monthlyPI, 1017.5);
  assert.equal(estimate.monthlyMip, 21.81);
  assert.equal(estimate.monthlyTotal, 1039.31);
  assert.equal(estimate.ltvAtClose, 90);
  assert.equal(estimate.mipEndsMonth, 132);
  assert.equal(calculateFha({ ...quote, downPct: 3.5, termYears: 30 }).mipEndsMonth, 360);
  assert.equal(calculateFha({ ...quote, termYears: 20, annualMipPct: 0 }).totalCost, 203150);
  assert.equal(calculateFha({ ...quote, downPct: 100 }).valid, false);
  assert.equal(calculateFha({ ...quote, upfrontMipPct: NaN }).valid, false);
});

test("net acquisition, running cost and financing interest per ownership mile", () => {
  const input = {
    purchasePrice: 30000, downPayment: 10000, loanApr: 0, loanTermYears: 5, annualInsurance: 1000,
    annualFuel: 2000, annualMaintenance: 700, annualRegistration: 300, annualParking: 0,
    annualMiles: 12000, ownershipYears: 2, resaleValue: 24000,
  };
  const estimate = calculateCostPerMile(input);
  assert.equal(estimate?.totalCost, 14000);
  assert.equal(estimate?.miles, 24000);
  near(estimate!.costPerMile, 7 / 12);
  assert.equal(calculateCostPerMile({ ...input, downPayment: 30000, loanTermYears: 0 })?.totalCost, 14000);
  assert.equal(calculateCostPerMile({ ...input, annualMiles: 0 }), null);
  assert.equal(calculateCostPerMile({ ...input, resaleValue: NaN }), null);
});
