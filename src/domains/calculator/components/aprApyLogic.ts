import { pmt } from "@/lib/auto/autoFinance";
/**
 * aprApyLogic.ts — pure calculation cores for AprCalculator and ApyCalculator.
 * Moved verbatim from the .tsx components so the math can be unit-tested.
 */

// --- APR ---------------------------------------------------------------------

export interface AprInputs {
  loanAmount: number;
  interestRate: number;
  loanTerm: number;
  originationFee: number;
  otherFees: number;
}

export interface AprResults {
  loanAmount: number;
  monthlyPayment: number;
  apr: number;
  totalInterest: number;
  totalPaid: number;
  fees: number;
  netAmount: number;
  chartData: Array<{ name: string; value: number }>;
}

export const calculateApr = (inputs: AprInputs): AprResults | null => {
  const {loanAmount, interestRate, loanTerm, originationFee, otherFees} = inputs;
  const fees = originationFee + otherFees;
  if (![originationFee, otherFees].every(value => Number.isFinite(value) && value >= 0) ||
      !Number.isFinite(loanAmount) || loanAmount < 0.01 || loanAmount > 1e9 ||
      !Number.isFinite(interestRate) || interestRate < 0 || interestRate > 100 ||
      !Number.isInteger(loanTerm) || loanTerm < 1 || loanTerm > 600 || loanAmount - fees < 0.01) return null;

  const monthlyPayment = pmt(loanAmount, interestRate, loanTerm / 12);
  const netAmount = loanAmount - fees;
  let apr = interestRate;
  if (fees > 0) {
    let low = interestRate / 1200;
    let high = monthlyPayment / netAmount;
    for (let round = 0; round < 120; round++) {
      const rate = (low + high) / 2;
      const presentValue = monthlyPayment * -Math.expm1(-loanTerm * Math.log1p(rate)) / rate;
      if (presentValue > netAmount) low = rate;
      else high = rate;
    }
    apr = (low + high) / 2 * 1200;
  }
  const totalPaid = monthlyPayment * loanTerm;
  const totalInterest = Math.max(0, totalPaid - loanAmount);
  const chartData = [
    { name: "Net proceeds", value: netAmount },
    { name: "Interest", value: totalInterest },
    { name: "Financing fees", value: fees },
  ];
  return { loanAmount, monthlyPayment, apr, totalInterest, totalPaid, fees, netAmount, chartData };
};

// --- APY ---------------------------------------------------------------------

export interface ApyInputs {
  nominalRate: number;
  compounding: number;
  initialDeposit: number;
}

export interface ApyResults {
  apy: number;
  dailyRate: number;
  monthlyRate: number;
  effectiveDailyRate: number;
  chartData: Array<{ year: string; nominal: number; withCompounding: number }>;
  schedule: Array<{ year: number; balance: number; interestEarned: number }>;
  totalInterest: number;
  finalBalance: number;
}

export const calculateApy = (inputs: ApyInputs): ApyResults => {
  const r = inputs.nominalRate / 100;
  const n = inputs.compounding;
  const p = inputs.initialDeposit;

  if (r < 0 || n <= 0 || p < 0) {
    return {
      apy: 0,
      dailyRate: 0,
      monthlyRate: 0,
      effectiveDailyRate: 0,
      chartData: [],
      schedule: [],
      totalInterest: 0,
      finalBalance: p
    };
  }

  const apy = (Math.pow(1 + r / n, n) - 1) * 100;
  const dailyRate = (r / 365) * 100;
  const monthlyRate = (r / 12) * 100;
  const effectiveDailyRate = (Math.pow(1 + r / n, n / 365) - 1) * 100;

  // Chart data: 5 years comparison (Nominal simple vs Compounded)
  const chartData = [];
  const schedule = [];
  let currentBalance = p;

  for (let year = 1; year <= 5; year++) {
    const nominalBalance = p + (p * r * year);
    currentBalance = p * Math.pow(1 + r / n, n * year);

    chartData.push({
      year: `Year ${year}`,
      nominal: Math.round(nominalBalance),
      withCompounding: Math.round(currentBalance)
    });

    schedule.push({
      year,
      balance: currentBalance,
      interestEarned: currentBalance - p
    });
  }

  const finalBalance = currentBalance;
  const totalInterest = currentBalance - p;

  return {
    apy,
    dailyRate,
    monthlyRate,
    effectiveDailyRate,
    chartData,
    schedule,
    totalInterest,
    finalBalance
  };
};
