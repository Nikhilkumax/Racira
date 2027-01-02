import { amortize, pmt, totalInterest, totalPaid, yearlySchedule } from "@/lib/auto/autoFinance";

export function fixedMonthlyLoan(balance: number, rate: number, months: number, extraMonthly = 0, oneTimeExtra = 0, oneTimeAtPeriod = 1) {
  if (!Number.isFinite(balance) || balance < 0 || balance > 1e12 || (balance > 0 && balance < 0.01) ||
      !Number.isFinite(rate) || rate < 0 || rate > 100 ||
      !Number.isInteger(months) || months < 1 || months > 600 ||
      ![extraMonthly, oneTimeExtra].every(value => Number.isFinite(value) && value >= 0 && value <= 1e12) ||
      (oneTimeExtra > 0 && (!Number.isInteger(oneTimeAtPeriod) || oneTimeAtPeriod < 1 || oneTimeAtPeriod > months))) return null;
  const monthly = amortize(balance, rate, months / 12, { extraMonthly, oneTimeExtra, oneTimeAtPeriod });
  const adjusted = monthly.map(row => ({
    ...row, payment: row.payment + (row.extraPayment ?? 0), principal: row.principal + (row.extraPayment ?? 0), extraPayment: undefined,
  }));
  return { payment: pmt(balance, rate, months / 12), interest: totalInterest(monthly), paid: totalPaid(monthly),
    monthsPaid: monthly.length, schedule: { monthly: adjusted, yearly: yearlySchedule(adjusted) } };
}
