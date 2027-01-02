import { getFhaAnnualMipRate, FHA_UPFRONT_MIP_RATE } from "./pmiRates";

export type LoanType = "conventional" | "fha" | "va" | "usda";
export type PaymentFreq = "monthly" | "biweekly" | "weekly";
export type DpMode = "percent" | "amount";
export type PmiMode = "auto" | "manual";

export interface PmiInputs {
  homeValue: number;
  dpMode: DpMode;
  dpPct: number;
  dpAmt: number;
  interestRate: number;
  loanTerm: number; // years
  loanType: LoanType;
  propertyUse: string;
  startMonth: string;
  startYear: string;
  paymentFreq: PaymentFreq;
  pmiMode: PmiMode;
  manualPmiRate: number;
  propertyTax: number;
  homeInsurance: number;
  hoaFee: number;
  extraMonthly: number;
  oneTimeExtra: number;
  annualExtra: number;
  fhaMipMode: PmiMode;
  manualFhaMipRate: number;
  vaFundingFeeRate: number;
  usdaUpfrontRate: number;
  usdaAnnualRate: number;
  appreciationRate: number; // annual %
}

export interface AmortizationRow {
  month: number;
  date: string;
  payment: number;
  principal: number;
  interest: number;
  pmi: number;
  balance: number;
  cumulativeInterest: number;
  isPmiCancelRow: boolean;
}

export interface LtvPoint {
  month: number;
  ltv: number;
}

export interface PmiResults {
  loanAmount: number;
  ltv: number;
  monthlyPI: number;
  pmiRequired: boolean;
  pmiRate: number;
  monthlyPmi: number;
  totalMonthly: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  pmiCancelMonth: number;
  pmiCancelDate: string;
  totalPmiCost: number;
  monthlySavingsAfterPmi: number;
  upfrontMip: number;
  upfrontUsdaFee: number;
  annualMipRate: number;
  monthlyMip: number;
  noMipLoan: boolean;
  totalInterest: number;
  totalPI: number;
  payoffMonths: number;
  payoffPeriods: number;
  vaFundingFee: number;
  fhaPmiLifetime: boolean;
  creditTierLabel: string;
  interestSaved: number;
  pmiMonthsSaved: number;
  ltvCurve: LtvPoint[];
  ltvCurveAccel: LtvPoint[];
  ltvCurveAppreciation: LtvPoint[];
  amortizationRows: AmortizationRow[];
  noPmiSavingsVs10: number;
  // Savings vs monthly (for bi-weekly/weekly)
  interestSavedVsMonthly: number;
  payoffMonthsSavedVsMonthly: number;
  pmiMonthsSavedVsMonthly: number;
  // Periodic breakdowns
  periodicPI: number;
  periodicTax: number;
  periodicInsurance: number;
  periodicHoa: number;
  periodicPmi: number;
  periodicTotal: number;
}

export const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const EXAMPLE_PMI_RATE = 0.50;

export function getPmiInputError(inp: PmiInputs): string | null {
  const down = inp.dpMode === "percent" ? inp.homeValue * inp.dpPct / 100 : inp.dpAmt;
  const costs = [inp.propertyTax, inp.homeInsurance, inp.hoaFee, inp.extraMonthly, inp.oneTimeExtra, inp.annualExtra];
  const rates = [
    inp.interestRate, inp.appreciationRate,
    ...(inp.loanType === "conventional" && inp.pmiMode === "manual" ? [inp.manualPmiRate] : []),
    ...(inp.loanType === "fha" && inp.fhaMipMode === "manual" ? [inp.manualFhaMipRate] : []),
    ...(inp.loanType === "va" ? [inp.vaFundingFeeRate] : []),
    ...(inp.loanType === "usda" ? [inp.usdaUpfrontRate, inp.usdaAnnualRate] : []),
  ];
  if (!Number.isFinite(inp.homeValue) || inp.homeValue <= 0 || inp.homeValue > 1e9 ||
      !Number.isFinite(down) || down < 0 || down >= inp.homeValue) {
    return "Enter a positive home value up to $1 billion and a down payment below that value.";
  }
  if (!Number.isInteger(inp.loanTerm) || inp.loanTerm < 1 || inp.loanTerm > 40 ||
      (inp.loanType === "usda" && inp.loanTerm !== 30) || (inp.loanType === "fha" && inp.loanTerm > 30)) {
    return "Enter a whole term of 1–40 years. Use 30 years for USDA and at most 30 years for FHA.";
  }
  if (!rates.every(rate => Number.isFinite(rate) && rate >= 0 && rate <= 20) ||
      !costs.every(cost => Number.isFinite(cost) && cost >= 0 && cost <= 1e9)) {
    return "Enter rates from 0 to 20% and non-negative costs and extra payments up to $1 billion.";
  }
  if (!MONTHS.includes(inp.startMonth) || !/^\d{4}$/.test(inp.startYear) ||
      Number(inp.startYear) < 1900 || Number(inp.startYear) > 2100) return "Enter a start date from 1900 to 2100.";
  if (inp.loanType === "fha") {
    const loanMonth = Number(inp.startYear) * 12 + MONTHS.indexOf(inp.startMonth);
    if (loanMonth < 2013 * 12 + 6) return "Use a start month of July 2013 or later for this FHA duration model.";
    if (inp.fhaMipMode === "auto" && loanMonth < 2023 * 12 + 2) {
      return "For older FHA scenarios, enter a quoted annual MIP rate in Advanced Options.";
    }
  }
  return null;
}

export function addMonths(monthName: string, year: string, n: number): string {
  const idx = MONTHS.indexOf(monthName);
  const y = parseInt(year) || new Date().getFullYear();
  const totalMonths = y * 12 + idx + n;
  const newYear = Math.floor(totalMonths / 12);
  const newMonth = totalMonths % 12;
  return `${MONTHS[newMonth]} ${newYear}`;
}

// ─── Amortization Loop ────────────────────────────────────────────────────────
interface LoopOpts {
  la: number;
  annualRate: number;
  loanTermMonths: number;
  freq: PaymentFreq;
  extraMonthly: number;
  oneTimeExtra: number;
  annualExtra: number;
  activeMonthlyPmi: number;
  annualPremiums: readonly number[];
  pmiRequired: boolean;
  isFha: boolean;
  isUsda: boolean;
  fhaPmiLifetime: boolean;
  canRequestPmiCancellation: boolean;
  initHomeValue: number;
  appreciationRate: number; // annual %
  startMonth: string;
  startYear: string;
  collectRows: boolean;
}

interface LoopResult {
  totalInterest: number;
  pmiCancelMonth: number;
  payoffMonths: number;
  payoffPeriods: number;
  totalPmiCost: number;
  ltvCurve: LtvPoint[];
  amortizationRows: AmortizationRow[];
}

function periodsConfig(freq: PaymentFreq): { periodsPerYear: number; rDivisor: number } {
  if (freq === "weekly")   return { periodsPerYear: 52, rDivisor: 52 };
  if (freq === "biweekly") return { periodsPerYear: 26, rDivisor: 26 };
  return { periodsPerYear: 12, rDivisor: 12 };
}

function calcPiPayment(la: number, annualRate: number, loanTermMonths: number, freq: PaymentFreq): number {
  const rMonthly = annualRate / 100 / 12;
  const nMonthly = loanTermMonths;
  const monthlyPi = rMonthly === 0 ? la / nMonthly : la * rMonthly / -Math.expm1(-nMonthly * Math.log1p(rMonthly));
  if (freq === "weekly") return monthlyPi / 4;
  if (freq === "biweekly") return monthlyPi / 2;
  return monthlyPi;
}

export function schedulePremiums(balance: number, interestRate: number, termMonths: number, percent: number, upfrontFactor: number) {
  const payment = calcPiPayment(balance, interestRate, termMonths, "monthly");
  const rate = interestRate / 1200;
  const years: number[] = [];
  let sum = 0;
  for (let month = 0; month < termMonths; month++) {
    sum += balance;
    balance = Math.max(0, balance * (1 + rate) - payment);
    if ((month + 1) % 12 === 0 || month + 1 === termMonths) {
      const months = (month % 12) + 1;
      const annualFee = Math.round(sum / months * percent) / 100;
      const basePremium = Math.round(annualFee / (1 + upfrontFactor) * 100) / 100;
      years.push(Math.round(basePremium / 12 * 100) / 100);
      sum = 0;
    }
  }
  return years;
}

function runLoop(opts: LoopOpts): LoopResult {
  const { la, annualRate, loanTermMonths, freq, extraMonthly, oneTimeExtra, annualExtra,
    activeMonthlyPmi, annualPremiums, pmiRequired, isFha, isUsda, fhaPmiLifetime, canRequestPmiCancellation,
    initHomeValue, appreciationRate, startMonth, startYear, collectRows } = opts;

  const { periodsPerYear, rDivisor } = periodsConfig(freq);
  const rPeriod = annualRate / 100 / rDivisor;
  const piPayment = calcPiPayment(la, annualRate, loanTermMonths, freq);
  // Extra monthly converted to per-period equivalent
  const extraPerPeriod = (extraMonthly * 12) / periodsPerYear;

  let balance = la;
  let totalInterest = 0;
  let totalPmiCost = 0;
  let pmiCancelPeriod = -1;
  let currentPeriod = 0;
  const maxPeriods = 100 * periodsPerYear;
  const ltvCurve: LtvPoint[] = [];
  const rows: AmortizationRow[] = [];
  let cumulativeInterest = 0;
  // Monthly appreciation multiplier
  const monthlyApprFactor = appreciationRate > 0 ? Math.pow(1 + appreciationRate / 100, 1 / 12) : 1;
  let currentHv = initHomeValue;
  let lastApprMonth = 0;

  while (balance > 0.005 && currentPeriod < maxPeriods) {
    currentPeriod++;

    // Advance appreciation by elapsed months
    const elapsedMonth = Math.ceil(currentPeriod * 12 / periodsPerYear);
    if (appreciationRate > 0 && elapsedMonth > lastApprMonth) {
      const newMonths = elapsedMonth - lastApprMonth;
      currentHv *= Math.pow(monthlyApprFactor, newMonths);
      lastApprMonth = elapsedMonth;
    }

    const interest = balance * rPeriod;
    totalInterest += interest;
    cumulativeInterest += interest;

    // Extra payments
    let extra = extraPerPeriod;
    if (currentPeriod === 1) extra += oneTimeExtra;
    // Annual extra: at each full year's worth of periods
    if (annualExtra > 0 && currentPeriod % periodsPerYear === 0) extra += annualExtra;

    let principal = piPayment - interest + extra;
    if (principal < 0) principal = 0;
    const prevBalance = balance;
    if (principal > balance) principal = balance;
    balance = prevBalance - principal;
    const currentMonth = Math.ceil(currentPeriod * 12 / periodsPerYear);
    const currentTarget = initHomeValue * 0.80;

    // PMI tracking
    let pmiThisPeriod = 0;
    if (pmiRequired) {
      let pmiActive = false;
      if (isUsda) {
        pmiActive = true;
      } else if (isFha) {
        pmiActive = fhaPmiLifetime || currentMonth <= 132; // 11 years
      } else {
        // Conventional: PMI active while actual balance > 80% threshold
        pmiActive = !canRequestPmiCancellation || prevBalance - currentTarget > 0.005;
      }

      if (pmiActive) {
        const monthRate = isFha || isUsda
          ? (annualPremiums[Math.floor((currentMonth - 1) / 12)] ?? 0)
          : activeMonthlyPmi;
        pmiThisPeriod = monthRate * (12 / periodsPerYear);
        totalPmiCost += pmiThisPeriod;
      }

      // Record cancel period for conventional (first period where actual balance crosses below threshold)
      if (canRequestPmiCancellation && pmiCancelPeriod === -1 && balance - currentTarget <= 0.005) {
        pmiCancelPeriod = currentPeriod;
      }
    }

    // LTV curve: record once per month
    if (currentPeriod % Math.max(1, Math.round(periodsPerYear / 12)) === 0) {
      ltvCurve.push({ month: currentMonth, ltv: parseFloat(Math.max(0, (balance / currentHv) * 100).toFixed(2)) });
    }

    if (collectRows) {
      const dateStr = addMonths(startMonth, startYear, currentMonth);
      rows.push({
        month: currentMonth,
        date: dateStr,
        payment: parseFloat((interest + principal).toFixed(2)),
        principal: parseFloat(principal.toFixed(2)),
        interest: parseFloat(interest.toFixed(2)),
        pmi: parseFloat(pmiThisPeriod.toFixed(2)),
        balance: parseFloat(balance.toFixed(2)),
        cumulativeInterest: parseFloat(cumulativeInterest.toFixed(2)),
        isPmiCancelRow: pmiCancelPeriod === currentPeriod,
      });
    }
  }

  // Determine PMI cancel month in calendar months
  let pmiCancelMonth: number;
  if (isFha) {
    pmiCancelMonth = fhaPmiLifetime
      ? Math.ceil(currentPeriod * 12 / periodsPerYear)
      : Math.min(132, Math.ceil(currentPeriod * 12 / periodsPerYear));
  } else if (isUsda) {
    pmiCancelMonth = Math.ceil(currentPeriod * 12 / periodsPerYear);
  } else if (pmiRequired) {
    pmiCancelMonth = pmiCancelPeriod > 0
      ? Math.ceil(pmiCancelPeriod * 12 / periodsPerYear)
      : Math.ceil(currentPeriod * 12 / periodsPerYear);
  } else {
    pmiCancelMonth = 0;
  }

  return {
    totalInterest,
    pmiCancelMonth,
    payoffMonths: Math.ceil(currentPeriod * 12 / periodsPerYear),
    payoffPeriods: currentPeriod,
    totalPmiCost,
    ltvCurve,
    amortizationRows: rows,
  };
}

// ─── Public Entry Point ───────────────────────────────────────────────────────
export function calculatePmi(inp: PmiInputs): PmiResults {
  const hv = inp.homeValue;
  const dpAmt = inp.dpMode === "percent" ? hv * (inp.dpPct / 100) : inp.dpAmt;
  const baseLa = hv - dpAmt;
  const ltv = hv > 0 ? (baseLa / hv) * 100 : 0;

  const isFha = inp.loanType === "fha";
  const isConventional = inp.loanType === "conventional";
  const isVa = inp.loanType === "va";
  const isUsda = inp.loanType === "usda";
  const noMipLoan = isVa;
  const loanTermMonths = inp.loanTerm * 12;

  // Financed fees
  let upfrontMip = 0;
  let upfrontUsdaFee = 0;
  let vaFundingFee = 0;
  let la = baseLa;
  if (isFha) {
    upfrontMip = Math.floor(baseLa * FHA_UPFRONT_MIP_RATE * 100 + 1e-8) / 100;
    la += upfrontMip;
  } else if (isVa) {
    vaFundingFee = baseLa * (inp.vaFundingFeeRate / 100);
    la += vaFundingFee;
  } else if (isUsda) {
    upfrontUsdaFee = baseLa / (1 - inp.usdaUpfrontRate / 100) - baseLa;
    la += upfrontUsdaFee;
  }

  // Standard monthly P&I for display
  const monthlyPI = calcPiPayment(la, inp.interestRate, loanTermMonths, "monthly");

  const monthlyTax = inp.propertyTax / 12;
  const monthlyInsurance = inp.homeInsurance / 12;
  const monthlyHoa = inp.hoaFee;

  // PMI rate & tier
  let pmiRate = 0;
  let creditTierLabel = "";
  const pmiRequired = isConventional ? ltv > 80 : (isFha || isUsda);

  if (isConventional && pmiRequired) {
    if (inp.pmiMode === "manual") {
      pmiRate = inp.manualPmiRate;
      creditTierLabel = "Manual rate";
    } else {
      pmiRate = EXAMPLE_PMI_RATE;
      creditTierLabel = "Illustrative rate";
    }
  }

  const monthlyPmi = isConventional && pmiRequired ? (baseLa * pmiRate / 100) / 12 : 0;

  // FHA MIP
  let annualMipRate = 0;
  let fhaPmiLifetime = false;
  if (isFha) {
    annualMipRate = inp.fhaMipMode === "manual"
      ? inp.manualFhaMipRate
      : getFhaAnnualMipRate(ltv, baseLa, inp.loanTerm);
    fhaPmiLifetime = ltv > 90;
  } else if (isUsda) {
    annualMipRate = inp.usdaAnnualRate;
  }

  const annualPremiums = isFha || isUsda
    ? schedulePremiums(la, inp.interestRate, loanTermMonths, annualMipRate, isFha ? upfrontMip / baseLa : 0)
    : [];
  const monthlyMip = annualPremiums[0] ?? 0;
  const activeMonthlyPmi = isFha || isUsda ? monthlyMip : (isConventional ? monthlyPmi : 0);
  const totalMonthly = monthlyPI + monthlyTax + monthlyInsurance + monthlyHoa + activeMonthlyPmi;

  const periodicPI = inp.paymentFreq === "weekly" ? monthlyPI / 4 : inp.paymentFreq === "biweekly" ? monthlyPI / 2 : monthlyPI;
  const rDivisor = inp.paymentFreq === "weekly" ? 52 : inp.paymentFreq === "biweekly" ? 26 : 12;
  const periodicTax = inp.propertyTax / rDivisor;
  const periodicInsurance = inp.homeInsurance / rDivisor;
  const periodicHoa = (inp.hoaFee * 12) / rDivisor;
  const periodicPmi = (activeMonthlyPmi * 12) / rDivisor;
  const periodicTotal = periodicPI + periodicTax + periodicInsurance + periodicHoa + periodicPmi;

  const commonOpts = {
    la, annualRate: inp.interestRate, loanTermMonths,
    freq: inp.paymentFreq,
    activeMonthlyPmi, annualPremiums, pmiRequired, isFha, isUsda, fhaPmiLifetime,
    canRequestPmiCancellation: isConventional && inp.propertyUse === "primary" && (
      Number(inp.startYear) > 1999 || (inp.startYear === "1999" && MONTHS.indexOf(inp.startMonth) >= 7)
    ),
    initHomeValue: hv, appreciationRate: 0,
    startMonth: inp.startMonth, startYear: inp.startYear,
  };

  // ── Main loop (with user's extra payments) ──────────────────────────────
  const main = runLoop({ ...commonOpts, extraMonthly: inp.extraMonthly, oneTimeExtra: inp.oneTimeExtra, annualExtra: inp.annualExtra, collectRows: true });

  // ── No-extra baseline (for interestSaved / pmiMonthsSaved) ─────────────
  const hasExtra = inp.extraMonthly > 0 || inp.oneTimeExtra > 0 || inp.annualExtra > 0;
  let interestSaved = 0;
  let pmiMonthsSaved = 0;
  let noExtraLtvCurve: LtvPoint[] = main.ltvCurve; // default: same
  let accelLtvCurve: LtvPoint[] = [];

  if (hasExtra) {
    const noExtra = runLoop({ ...commonOpts, extraMonthly: 0, oneTimeExtra: 0, annualExtra: 0, collectRows: true });
    interestSaved = Math.max(0, noExtra.totalInterest - main.totalInterest);
    pmiMonthsSaved = Math.max(0, noExtra.pmiCancelMonth - main.pmiCancelMonth);
    noExtraLtvCurve = noExtra.ltvCurve;
    accelLtvCurve = main.ltvCurve;
  }

  // ── Appreciation curve ──────────────────────────────────────────────────
  let ltvCurveAppreciation: LtvPoint[] = [];
  if (inp.appreciationRate > 0) {
    const apprLoop = runLoop({ ...commonOpts, appreciationRate: inp.appreciationRate, extraMonthly: inp.extraMonthly, oneTimeExtra: inp.oneTimeExtra, annualExtra: inp.annualExtra, collectRows: false });
    ltvCurveAppreciation = apprLoop.ltvCurve;
  }

  // ── Savings vs monthly baseline ─────────────────────────────────────────
  let interestSavedVsMonthly = 0;
  let payoffMonthsSavedVsMonthly = 0;
  let pmiMonthsSavedVsMonthly = 0;
  if (inp.paymentFreq !== "monthly") {
    const monthlyLoop = runLoop({ ...commonOpts, freq: "monthly", extraMonthly: inp.extraMonthly, oneTimeExtra: inp.oneTimeExtra, annualExtra: inp.annualExtra, collectRows: false });
    interestSavedVsMonthly = Math.max(0, monthlyLoop.totalInterest - main.totalInterest);
    payoffMonthsSavedVsMonthly = Math.max(0, monthlyLoop.payoffMonths - main.payoffMonths);
    pmiMonthsSavedVsMonthly = Math.max(0, monthlyLoop.pmiCancelMonth - main.pmiCancelMonth);
  }

  // ── No PMI savings vs 10% down ──────────────────────────────────────────
  let noPmiSavingsVs10 = 0;
  if (!pmiRequired && isConventional) {
    const rate10 = inp.pmiMode === "manual" ? inp.manualPmiRate : EXAMPLE_PMI_RATE;
    noPmiSavingsVs10 = (hv * 0.90 * rate10 / 100) / 12;
  }

  // ── PMI cancel date ─────────────────────────────────────────────────────
  const pmiCancelMonth = main.pmiCancelMonth;
  let pmiCancelDate: string;
  if (isFha) {
    pmiCancelDate = (fhaPmiLifetime && pmiCancelMonth >= main.payoffMonths)
      ? "Life of Loan"
      : addMonths(inp.startMonth, inp.startYear, pmiCancelMonth);
  } else if (isUsda) {
    pmiCancelDate = "Life of Loan";
  } else if (isVa) {
    pmiCancelDate = "Not Required";
  } else {
    pmiCancelDate = pmiCancelMonth === 0 ? "Not Required"
      : !commonOpts.canRequestPmiCancellation ? "Through payoff in this estimate"
      : addMonths(inp.startMonth, inp.startYear, pmiCancelMonth);
  }

  const monthlySavingsAfterPmi = isFha
    ? (fhaPmiLifetime && pmiCancelMonth >= main.payoffMonths ? 0 : monthlyMip)
    : isUsda || !commonOpts.canRequestPmiCancellation ? 0 : monthlyPmi;

  return {
    loanAmount: la, ltv, monthlyPI, pmiRequired, pmiRate, monthlyPmi,
    totalMonthly, monthlyTax, monthlyInsurance, monthlyHoa,
    pmiCancelMonth, pmiCancelDate,
    totalPmiCost: main.totalPmiCost,
    monthlySavingsAfterPmi,
    upfrontMip, upfrontUsdaFee, annualMipRate, monthlyMip, noMipLoan,
    totalInterest: main.totalInterest, totalPI: la + main.totalInterest,
    payoffMonths: main.payoffMonths, payoffPeriods: main.payoffPeriods,
    vaFundingFee, fhaPmiLifetime,
    creditTierLabel, interestSaved, pmiMonthsSaved,
    ltvCurve: noExtraLtvCurve,
    ltvCurveAccel: accelLtvCurve,
    ltvCurveAppreciation,
    amortizationRows: main.amortizationRows,
    noPmiSavingsVs10,
    interestSavedVsMonthly, payoffMonthsSavedVsMonthly, pmiMonthsSavedVsMonthly,
    periodicPI, periodicTax, periodicInsurance, periodicHoa, periodicPmi, periodicTotal,
  };
}
