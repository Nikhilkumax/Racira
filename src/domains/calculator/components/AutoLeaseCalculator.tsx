"use client";

import NumericCalculator, { usd } from "./ui/NumericCalculator";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateLease(msrp: number, price: number, cash: number, trade: number, term: number, factor: number,
  residualRate: number, taxRate: number, financedFees: number, upfrontFees: number) {
  if (sumBalances([msrp, price, cash, trade, financedFees, upfrontFees]) === null || msrp === 0 || price === 0 ||
      !Number.isInteger(term) || term < 1 || term > 120 || !Number.isFinite(factor) || factor < 0 || factor > 1 ||
      ![residualRate, taxRate].every(rate => Number.isFinite(rate) && rate >= 0 && rate <= 100)) return null;
  const cap = price + financedFees - cash - trade;
  const residual = msrp * residualRate / 100;
  if (cap < residual) return null;
  const depreciation = (cap - residual) / term;
  const rent = (cap + residual) * factor;
  const tax = (depreciation + rent) * taxRate / 100;
  const payment = depreciation + rent + tax;
  const cashCost = payment * term + cash + upfrontFees;
  return { cap, residual, depreciation, rent, tax, payment, cashCost, economicCost: cashCost + trade };
}

export default function AutoLeaseCalculator() {
  return <NumericCalculator slug="car-lease-calculator"
    fields={[
      { id: "msrp", label: "MSRP used to calculate residual ($)", initial: 36000 },
      { id: "price", label: "Negotiated vehicle price ($)", initial: 35000 },
      { id: "cash", label: "Cash applied to reduce capitalized cost ($)", initial: 2000 },
      { id: "trade", label: "Net trade equity applied to lease ($)", initial: 0 },
      { id: "term", label: "Lease payments in months", initial: 36 },
      { id: "factor", label: "Contract money factor", initial: .0025 },
      { id: "residual", label: "Residual value as percentage of MSRP", initial: 55 },
      { id: "tax", label: "Tax applied to each lease payment (%)", initial: 7 },
      { id: "financed", label: "Fees financed in capitalized cost ($)", initial: 595 },
      { id: "upfront", label: "Separate upfront fees paid in cash ($)", initial: 0 },
    ]}
    error="Use valid lease amounts and a capitalized cost at least as large as the residual. Negative trade equity belongs in financed charges if the contract allows it."
    evaluate={({ msrp, price, cash, trade, term, factor, residual, tax, financed, upfront }) => {
      const r = calculateLease(msrp, price, cash, trade, term, factor, residual, tax, financed, upfront);
      return r && { label: "Estimated monthly lease payment", value: usd(r.payment), details: [
        ["Adjusted capitalized cost", usd(r.cap)], ["Residual", usd(r.residual)], ["Monthly depreciation", usd(r.depreciation)],
        ["Monthly rent charge", usd(r.rent)], ["Monthly tax", usd(r.tax)], ["Lease cash outlay", usd(r.cashCost)],
        ["Lease cost including trade value", usd(r.economicCost)],
      ] };
    }}
  />;
}
