"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const labels = {
  balance: "Promotional balance ($)",
  promo: "Payments before the promotion ends",
  rate: "Annual interest rate afterward (%)",
  payment: "Planned monthly payment ($)",
};
const defaults = { balance: "5000", promo: "15", rate: "24.99", payment: "200" };
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function calculatePromotion(balance: number, promo: number, rate: number, payment: number) {
  if (![balance, payment].every(value => Number.isFinite(value) && value >= 0 && value <= 1e9) ||
      !Number.isInteger(promo) || promo < 0 || promo > 120 || !Number.isFinite(rate) || rate < 0 || rate > 100) return null;
  const toCents = (value: number) => Math.round(value * 100);
  const principal = toCents(balance);
  const monthly = toCents(payment);
  const promoEnd = Math.max(0, principal - promo * monthly);
  const required = promo === 0 ? null : Math.ceil(principal / promo) / 100;
  const result = { remainingAfterPromo: promoEnd / 100, required, interest: 0, months: 0 as number | null };
  if (principal === 0) return result;
  if (promoEnd === 0) return { ...result, months: Math.ceil(principal / monthly) };
  const interestPerMonth = (amount: number) => Math.round(amount * (rate / 1200));
  if (monthly <= interestPerMonth(promoEnd)) return { ...result, months: null };

  let balanceCents = promoEnd;
  let interestCents = 0;
  let months = promo;
  while (balanceCents > 0 && months < 1200) {
    const interest = interestPerMonth(balanceCents);
    balanceCents = Math.max(0, balanceCents + interest - monthly);
    interestCents += interest;
    months++;
  }
  return { ...result, months: balanceCents === 0 ? months : null, interest: interestCents / 100 };
}

export default function ZeroAprPromotionPayoffCalculator() {
  const [input, setInput] = useState(defaults);
  const result = calculatePromotion(readCalculatorNumber(input.balance), readCalculatorNumber(input.promo),
    readCalculatorNumber(input.rate), readCalculatorNumber(input.payment));
  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          {(Object.keys(labels) as (keyof typeof labels)[]).map(key => (
            <label className="grid min-w-0 gap-1 text-sm font-medium" key={key}>
              {labels[key]}
              <input className="min-w-0 rounded-md border border-input bg-background p-2" type="number" min={0}
                step={key === "promo" ? "1" : "any"} value={input[key]} onChange={event => setInput({ ...input, [key]: event.target.value })} />
            </label>
          ))}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => setInput(defaults)}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Balance when the promotion ends</h2>
            <p className="break-words text-3xl font-bold text-primary">{money.format(result.remainingAfterPromo)}</p>
            <p>{result.required === null ? "There are no promotional payments available." :
              `Pay ${money.format(result.required)} per month to clear it within the promotion.`}</p>
            <p>{result.months === null ? "This payment does not clear the balance within 1,200 months." :
              `Payoff in ${result.months} months with ${money.format(result.interest)} total modeled interest.`}</p>
            <CopyCalculatorResult text={`Balance at promotion end: ${money.format(result.remainingAfterPromo)}${
              result.months === null ? "; no payoff within 1,200 months" : `; payoff in ${result.months} months; modeled interest ${money.format(result.interest)}`
            }`} />
            <button type="button" onClick={() => window.print()} className="print:hidden text-sm text-primary underline">Print result</button>
          </> : <p role="alert">Enter non-negative amounts, 0–120 whole promotion payments and an interest rate from 0% to 100%.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/0-apr-promotion-payoff-calculator" />
    </div>
  );
}
