import test from "node:test";
import assert from "node:assert/strict";
import { calculateHomeLoanEmi } from "../../src/domains/calculator/components/HomeLoanEmiIndia";
import { calcCommercialLoan } from "../../src/domains/calculator/components/CommercialLoanCalculator";
import { calculateEducationLoan } from "../../src/domains/calculator/components/EducationLoanCalculator";
import { calculateRvLoan } from "../../src/domains/calculator/components/RvLoanCalculator";
import { calculatePayment } from "../../src/domains/calculator/components/PaymentCalculator";
import { calculateAmortization } from "../../src/domains/calculator/components/amortizationLogic";
import { calculateApr } from "../../src/domains/calculator/components/aprApyLogic";
import { calculatePromotion } from "../../src/domains/calculator/components/ZeroAprPromotionPayoffCalculator";
import { calculate1031Timeline } from "../../src/domains/calculator/components/Exchange1031TimelineCalculator";
import { calculateYieldToMaturity } from "../../src/domains/calculator/components/YieldToMaturityCalculator";

function near(actual: number | null | undefined, expected: number, tolerance = 1e-7) {
  assert.ok(actual != null && Math.abs(actual - expected) < tolerance, `${actual} versus ${expected}`);
}

test("EMI annuity for both tenure units, zero interest and invalid tenor", () => {
  const expected = 120000 * 0.01 / (1 - 1.01 ** -24);
  near(calculateHomeLoanEmi(120000, 12, 24, "months")?.emi, expected);
  near(calculateHomeLoanEmi(120000, 12, 2, "years")?.emi, expected);
  near(calculateHomeLoanEmi(120000, 0, 2, "years")?.emi, 5000);
  assert.equal(calculateHomeLoanEmi(120000, 12, 2.2, "months"), null);
  assert.equal(calculateHomeLoanEmi(NaN, 0, 24, "months"), null);
});

test("commercial coverage, annual debt service and cash due at the balloon", () => {
  const estimate = calcCommercialLoan(1_200_000, 600_000, 0, 10, 5, 90_000);
  assert.equal(estimate?.monthlyPayment, 5000);
  assert.equal(estimate?.annualDebtService, 60_000);
  assert.equal(estimate?.balloonPayment, 300_000);
  assert.equal(estimate?.dscr, 1.5);
  assert.equal(estimate?.ltv, 50);
  // After 12 of 24 monthly payments, discount the remaining twelve installments.
  const payment = 100_000 * 0.01 / (1 - 1.01 ** -24);
  near(calcCommercialLoan(140_000, 100_000, 12, 2, 1, 80_000)?.balloonPayment, payment * (1 - 1.01 ** -12) / 0.01);
  assert.equal(calcCommercialLoan(1_200_000, 600_000, 0, 10, 11, 90_000), null);
});

test("education simple grace interest paid or capitalized once", () => {
  const terms = { tuitionFees: 15_000, livingExpenses: 0, otherExpenses: 0, scholarshipsOrGrants: 3_000,
    personalSavings: 0, interestRate: 12, repaymentTermYears: 2, gracePeriodMonths: 6 };
  const paid = calculateEducationLoan({ ...terms, payInterestDuringGrace: true });
  const financed = calculateEducationLoan({ ...terms, payInterestDuringGrace: false });
  assert.equal(paid?.interestAccruedDuringGrace, 720);
  assert.equal(financed?.principalAtRepaymentStart, 12_720);
  near(paid?.monthlyPayment, 12000 * 0.01 / (1 - 1.01 ** -24));
  near(financed?.monthlyPayment, 12720 * 0.01 / (1 - 1.01 ** -24));
  assert.equal(calculateEducationLoan({ ...terms, personalSavings: 12_000, payInterestDuringGrace: false })?.monthlyPayment, 0);
  assert.equal(calculateEducationLoan({ ...terms, gracePeriodMonths: Infinity, payInterestDuringGrace: false }), null);
});

test("RV financed fees, negative trade equity and optional tax deduction", () => {
  const quote = { rvPrice: 36000, downPaymentAmt: 6000, tradeInValue: 5000, amountOwedOnTradeIn: 7000,
    salesTaxRate: 5, subtractTradeForSalesTax: false, titleAndRegistrationFees: 200, dealerFees: 0,
    interestRate: 0, loanTermYears: 5, includeTaxAndFeesInLoan: true };
  const result = calculateRvLoan(quote);
  assert.equal(result?.totalLoanAmount, 34000);
  near(result?.monthlyPayment, 34000 / 60);
  near(calculateRvLoan({ ...quote, includeTaxAndFeesInLoan: false })?.monthlyPayment, 32000 / 60);
  assert.equal(calculateRvLoan({ ...quote, subtractTradeForSalesTax: true })?.totalSalesTax, 1550);
  assert.equal(calculateRvLoan({ ...quote, loanTermYears: 0 }), null);
});

test("fixed payments and effective annual rate for each periodicity", () => {
  for (const paymentFrequency of [1, 4, 12, 26, 52]) {
    const zero = calculatePayment({ loanAmount: 5200, annualInterestRate: 0, loanTermYears: 1, paymentFrequency });
    near(zero?.recurringPayment, 5200 / paymentFrequency);
    assert.equal(zero?.scheduleRows.length, paymentFrequency);
    assert.equal(zero?.scheduleRows.at(-1)?.balance, 0);
    const rate = 0.12 / paymentFrequency;
    const interest = calculatePayment({ loanAmount: 1200, annualInterestRate: 12, loanTermYears: 1, paymentFrequency });
    near(interest?.recurringPayment, 1200 * rate / (1 - (1 + rate) ** (-paymentFrequency)));
    near(interest?.effectiveAPR, ((1 + rate) ** paymentFrequency - 1) * 100);
  }
  assert.equal(calculatePayment({ loanAmount: 5200, annualInterestRate: 0, loanTermYears: 0.51, paymentFrequency: 4 }), null);
});

test("amortization with no extra, recurring extra and capped final payment", () => {
  const quote = { loanAmount: 1200, interestRate: 0, loanTermYears: 1, extraMonthlyPayment: 0 };
  assert.equal(calculateAmortization(quote)?.monthsToPayoff, 12);
  assert.equal(calculateAmortization({ ...quote, extraMonthlyPayment: 50 })?.monthsToPayoff, 8);
  assert.equal(calculateAmortization({ ...quote, interestRate: 12, extraMonthlyPayment: 1200 })?.totalPaid, 1212);
  assert.equal(calculateAmortization({ ...quote, extraMonthlyPayment: -2 }), null);
});

test("Appendix J equal-month actuarial APR with and without finance charges", () => {
  const terms = { loanAmount: 1050, loanTerm: 1, interestRate: 0, originationFee: 50, otherFees: 0 };
  const result = calculateApr(terms);
  assert.equal(result?.monthlyPayment, 1050);
  assert.equal(result?.netAmount, 1000);
  near(result?.apr, (1050 / 1000 - 1) * 1200);
  assert.equal(calculateApr({ ...terms, interestRate: 12, originationFee: 0 })?.apr, 12);
  assert.equal(calculateApr({ ...terms, originationFee: 1050 }), null);
});

test("true promotional APR, no post-promo delay and non-amortizing payment", () => {
  assert.deepEqual(calculatePromotion(2000, 1, 12, 1100), { remainingAfterPromo: 900, required: 2000, interest: 9, months: 2 });
  assert.equal(calculatePromotion(100, 3, 24, 33.33)?.required, 33.34);
  assert.equal(calculatePromotion(300, 3, 24, 100)?.months, 3);
  assert.equal(calculatePromotion(100, 0, 24, 0)?.months, null);
  assert.equal(calculatePromotion(200, 1.5, 0, 50), null);
});

test("section 1031 45-day identification and earlier return or 180-day cutoff", () => {
  const dates = calculate1031Timeline("2026-12-01", "2027-04-15");
  assert.equal(dates?.identifyBy, "2027-01-15");
  assert.equal(dates?.maximum180DayDate, "2027-05-30");
  assert.equal(dates?.receiveBy, "2027-04-15");
  assert.equal(calculate1031Timeline("2026-12-01", "2027-10-15")?.receiveBy, "2027-05-30");
  assert.equal(calculate1031Timeline("2027-02-29", "2027-10-15"), null);
});

test("bond par, discount and negative yield with consistent periodic basis", () => {
  for (const frequency of [1, 2, 4, 12]) near(calculateYieldToMaturity(1000, 1000, 6, 2, frequency)?.ytmPercent, 6);
  const cashPrice = 30 / 1.05 + 1030 / 1.05 ** 2;
  near(calculateYieldToMaturity(cashPrice, 1000, 6, 1, 2)?.ytmPercent, 10);
  near(calculateYieldToMaturity(1250, 1000, 0, 1, 1)?.ytmPercent, -20);
  assert.equal(calculateYieldToMaturity(1000, 1000, 6, 0.7, 2), null);
});
