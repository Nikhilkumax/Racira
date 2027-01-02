import assert from "node:assert/strict";
import test from "node:test";
import { calculateAutoLoan } from "../../src/domains/calculator/components/autoLoanLogic";
import { calculateHomeLoan } from "../../src/domains/calculator/components/homeLoanLogic";
import { calculateBiweeklyMortgage } from "../../src/domains/calculator/components/biweeklyMortgageLogic";
import { calculateBikeLoan } from "../../src/domains/calculator/components/BikeLoanCalculator";
import { calcBoatLoan } from "../../src/domains/calculator/components/BoatLoanCalculator";
import { calculateRegistrationFee } from "../../src/domains/calculator/components/CarRegistrationFeeCalculator";
import { calculateGymnastics } from "../../src/domains/calculator/components/GymnasticsDifficultyScoreCalculator";
import { calculate529 } from "../../src/domains/calculator/components/Plan529Calculator";
import { calculateSaleLeaseback } from "../../src/domains/calculator/components/SaleLeasebackValueCalculator";

const near = (actual: number | undefined, expected: number, tolerance = 1e-7) =>
  assert.ok(actual !== undefined && Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);

test("fixed-rate home payment from CFPB's $100,000 example and carrying costs", () => {
  const quote = { propertyPrice: 125000, downPaymentPct: 20, downPaymentAmt: 25000,
    dpMode: "percent" as const, interestRate: 4, loanTerm: 30, annualPropertyTax: 1200, annualInsurance: 600, monthlyHoa: 25 };
  const purchase = calculateHomeLoan(quote);
  assert.equal(purchase?.loanAmount, 100000);
  near(purchase?.monthlyPI, 477.4152954654538);
  near(purchase?.totalMonthlyPayment, 652.4152954654538);
  assert.equal(purchase?.monthlyRows.length, 360);
  assert.equal(purchase?.yearlyRows.length, 30);
  assert.equal(purchase?.monthlyRows.at(-1)?.balance, 0);
  const amount = calculateHomeLoan({ ...quote, dpMode: "amount", interestRate: 0, loanTerm: 20, downPaymentAmt: 50_000 });
  near(amount?.monthlyPI, 312.5);
  near(amount?.totalInterestPaid, 0);
  assert.equal(calculateHomeLoan({ ...quote, downPaymentPct: 100 })?.monthlyPI, 0);
  assert.equal(calculateHomeLoan({ ...quote, downPaymentPct: 101 }), null);
  assert.equal(calculateHomeLoan({ ...quote, loanTerm: 1e9 }), null);
  assert.equal(calculateHomeLoan({ ...quote, interestRate: NaN }), null);
});

const vehicle = {
  vehiclePrice: 20000, downPaymentAmt: 2000, tradeInValue: 3000, amountOwedOnTradeIn: 4000,
  salesTaxRate: 5, subtractTradeForSalesTax: false, titleAndRegistrationFees: 500, otherDealerFees: 0,
  cashIncentives: 500, interestRate: 0, loanTermMonths: 40, includeTaxAndFeesInLoan: true,
};

test("vehicle transaction cash outlay, trade equity and both tax and fee switches", () => {
  const financed = calculateAutoLoan(vehicle);
  // $20,000 − $2,000 + $1,000 negative equity − $500 rebate + $1,000 tax + $500 fees.
  assert.equal(financed?.totalLoanAmount, 20_000);
  assert.equal(financed?.monthlyPayment, 500);
  assert.equal(financed?.totalCostOfVehicle, 22_000);
  const settled = calculateAutoLoan({ ...vehicle, includeTaxAndFeesInLoan: false });
  assert.equal(settled?.totalLoanAmount, 18_500);
  assert.equal(settled?.monthlyPayment, 462.5);
  assert.equal(settled?.cashAtPurchase, 3500);
  assert.equal(calculateAutoLoan({ ...vehicle, subtractTradeForSalesTax: true })?.totalSalesTax, 850);
  assert.equal(calculateAutoLoan({ ...vehicle, loanTermMonths: 2.5 }), null);
  assert.equal(calculateAutoLoan({ ...vehicle, cashIncentives: -1 }), null);
});

test("motorcycle financing applies the quoted accessory amount once", () => {
  const { vehiclePrice, cashIncentives, otherDealerFees, ...rest } = vehicle;
  const quote = { ...rest, bikePrice: 9000, accessoriesAndGear: 800, downPaymentAmt: 1000,
    tradeInValue: 2000, amountOwedOnTradeIn: 2800, titleAndRegistrationFees: 210, loanTermMonths: 50 };
  const gearFinanced = calculateBikeLoan(quote);
  assert.equal(gearFinanced?.totalLoanAmount, 10300);
  assert.equal(gearFinanced?.monthlyPayment, 206);
  assert.equal(gearFinanced?.totalSalesTax, 490);
  assert.equal(calculateBikeLoan({ ...quote, includeTaxAndFeesInLoan: false })?.monthlyPayment, 192);
  assert.equal(calculateBikeLoan({ ...quote, subtractTradeForSalesTax: true })?.monthlyPayment, 204);
  assert.equal(calculateBikeLoan({ ...quote, accessoriesAndGear: Infinity }), null);
});

test("boat loan trades, tax basis and zero rate", () => {
  const quote = calcBoatLoan(24000, 5000, 4000, 0, 5, 5, 600);
  assert.equal(quote?.loanAmount, 16800);
  assert.equal(quote?.monthlyPayment, 280);
  assert.equal(quote?.totalCost, 21800);
  near(calcBoatLoan(24000, 5000, 4000, 0, 5, 5, 600, true)?.monthlyPayment, 16600 / 60);
  assert.equal(calcBoatLoan(24000, 21800, 4000, 0, 5, 5, 600)?.monthlyPayment, 0);
  assert.equal(calcBoatLoan(24000, 5000, 4000, 0, 0, 5, 600), null);
});

test("monthly and 14-day mortgage installments and final payment with actual/365 interest", () => {
  const quote = { loanAmount: 12000, interestRate: 0, loanTerm: 2, extraBiWeeklyPayment: 0 };
  const baseline = calculateBiweeklyMortgage(quote);
  assert.equal(baseline?.monthlyPayment, 500);
  assert.equal(baseline?.biWeeklyPayment, 250);
  near(baseline?.payoffYears, 672 / 365);
  near(calculateBiweeklyMortgage({ ...quote, extraBiWeeklyPayment: 50 })?.payoffYears, 560 / 365);
  const immediate = calculateBiweeklyMortgage({ ...quote, interestRate: 10, extraBiWeeklyPayment: 12000 });
  near(immediate?.biWeeklyTotalInterest, 12000 * 0.10 * 14 / 365);
  near(immediate?.payoffYears, 14 / 365);
  assert.equal(calculateBiweeklyMortgage({ ...quote, extraBiWeeklyPayment: -1 }), null);
});

test("value-based assessment plus entered flat registration charges", () => {
  const notice = { vehicleValue: "25000", baseFee: "50", adValoremRate: "1.5", plateFee: "25",
    titleFee: "15", localTax: "0", lateFee: "0" };
  assert.equal(calculateRegistrationFee(notice).totalRegistrationFee, 465);
  assert.equal(calculateRegistrationFee({ ...notice, lateFee: "8", localTax: "12" }).totalRegistrationFee, 485);
  assert.equal(calculateRegistrationFee({ ...notice, vehicleValue: "0" }).totalRegistrationFee, 90);
  for (const lateFee of ["", "oops", "-50", "1e999"]) assert.equal(calculateRegistrationFee({ ...notice, lateFee }).isError, true);
});

test("FIG credited difficulty and neutral deductions remain separate in each scoring mode", () => {
  const sample = calculateGymnastics("women", [0.3, 0.3, 0.3, 0.4, 0.4, 0.4, 0.5, 0.5], 2, 0.6, 9, 0.1);
  near(sample?.difficulty, 5.7);
  near(sample?.finalScore ?? undefined, 14.6);
  const men = calculateGymnastics("men", [0.2, 0.2, 0.2, 0.2, 0.3, 0.5, 0.3, 0.4], 1.3, 0, null, 0);
  near(men?.difficulty, 3.6);
  assert.equal(men?.finalScore, null);
  assert.deepEqual(calculateGymnastics("custom", [], 0, 0, 0, 0), { difficulty: 0, finalScore: 0 });
  assert.equal(calculateGymnastics("women", [NaN], 0, 0, 10, 0), null);
});

test("529 compound deposits, inflated school expenses and immediate enrollment", () => {
  const plan = { currentSavings: "2000", monthlyContribution: "100", yearsToCollege: "2", expectedReturn: "0",
    annualCollegeCost: "2000", collegeDuration: "3", collegeInflation: "10", showAdvanced: false };
  const zero = calculate529(plan);
  assert.equal(zero.totalSavingsAtStart, 4_400);
  near(zero.totalCollegeCost, 8010.2);
  near(zero.shortfallOrSurplus, -3610.2);
  assert.equal(zero.monthlyRequiredToCover, 250.43);
  const growth = calculate529({ ...plan, expectedReturn: "12", yearsToCollege: "1" });
  near(growth.totalSavingsAtStart, 2000 * 1.01 ** 12 + 100 * (1.01 ** 12 - 1) / 0.01);
  assert.equal(calculate529({ ...plan, yearsToCollege: "0" }).monthlyRequiredToCover, null);
  assert.equal(calculate529({ ...plan, yearsToCollege: "0.5" }).isError, true);
  assert.equal(calculate529({ ...plan, expectedReturn: "abc" }).isError, true);
});

test("present value of sale proceeds, escalating rent and the foregone terminal asset", () => {
  const offer = { price: 1_000_000, closingCost: 20_000, annualRent: 80_000, rentGrowth: 0,
    avoidedCost: 20_000, terminalValue: 900_000, discount: 10, years: 2 };
  near(calculateSaleLeaseback(offer)?.npv, 980_000 - 60_000 / 1.1 - 960_000 / 1.21);
  near(calculateSaleLeaseback({ ...offer, rentGrowth: 10, discount: 0 })?.npv, -48_000);
  assert.equal(calculateSaleLeaseback({ ...offer, years: 0 }), null);
  assert.equal(calculateSaleLeaseback({ ...offer, annualRent: -1 }), null);
});
