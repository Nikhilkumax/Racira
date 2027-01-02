"use client";

import NumericCalculator, { percent, usd } from "./ui/NumericCalculator";
import { fixedMonthlyLoan } from "../lib/fixed-monthly-loan";
import { sumBalances } from "../lib/balance-sheet-ratios";

export function calculateCarInterest(mode: string, quote: number, down: number, tax: number, fees: number, rate: number, months: number) {
  if (sumBalances([quote, down, fees]) === null || !Number.isFinite(tax) || tax < 0 || tax > 100 || !["principal", "quote"].includes(mode)) return null;
  const charges = mode === "quote" ? Math.round(quote * tax) / 100 + fees : 0;
  const borrowed = mode === "quote" ? quote + charges - down : quote;
  const loan = fixedMonthlyLoan(borrowed, rate, months);
  return loan && { ...loan, borrowed, charges, cashCost: loan.paid + down, share: borrowed > 0 ? loan.interest / borrowed * 100 : null };
}

export default function CarFinancingInterestCalculator() {
  return <NumericCalculator slug="car-financing-interest-calculator" printable
    modes={[{ id: "principal", label: "Enter amount already financed" }, { id: "quote", label: "Calculate principal from the purchase quote" }]}
    fields={[
      { id: "principal", label: "Amount financed from disclosure ($)", initial: 28000, modes: ["principal"] },
      { id: "price", label: "Taxable purchase price before fees ($)", initial: 28000, modes: ["quote"] },
      { id: "down", label: "Cash down payment ($)", initial: 5000 },
      { id: "tax", label: "Purchase tax rate (%)", initial: 7, modes: ["quote"] },
      { id: "fees", label: "Additional fees financed ($)", initial: 0, modes: ["quote"] },
      { id: "rate", label: "Contract annual interest rate (%)", initial: 7.5 },
      { id: "term", label: "Loan term (months)", initial: 60 },
    ]}
    error="Check the financed amount, fees, down payment, annual rate and whole number of payments."
    evaluate={({ principal, price, down, tax, fees, rate, term }, mode) => {
      const r = calculateCarInterest(mode, principal ?? price, down, tax ?? 0, fees ?? 0, rate, term);
      return r && { label: "Total interest on the car loan", value: usd(r.interest), schedule: r.schedule,
        details: [["Amount financed", usd(r.borrowed)], ["Monthly payment", usd(r.payment)], ["Entered cash down and total installments", usd(r.cashCost)],
          ["Interest as a share of principal", r.share === null ? "Unavailable with zero loan" : percent(r.share)]] };
    }}
  />;
}
