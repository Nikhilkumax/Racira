"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";
import { calculateMeteredBill, METERED_DEFAULTS, type MeteredInputs } from "../lib/metered-billing";

const money = (cents: bigint) => `$${(cents / BigInt(100)).toLocaleString("en-US")}.${String(cents % BigInt(100)).padStart(2, "0")}`;
const quantity = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 3 });

export default function MeteredBillingCostCalculator() {
  const [inputs, setInputs] = useState(METERED_DEFAULTS);
  const [advanced, setAdvanced] = useState(false);
  const result = calculateMeteredBill(inputs);

  function field(key: keyof MeteredInputs, label: string) {
    return (
      <label className="grid gap-1 text-sm font-medium">
        {label}
        <input type="number" min="0" step={key === "customers" ? "1" : "any"}
          className="min-w-0 rounded-md border border-input bg-background p-2"
          value={inputs[key]} onChange={event => setInputs({ ...inputs, [key]: event.target.value })} />
      </label>
    );
  }

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid content-start gap-3" onSubmit={event => event.preventDefault()}>
          {field("basePrice", "Base price per customer ($)")}
          {field("includedUnits", "Included units per customer")}
          {field("overageRate", "Overage price per unit ($)")}
          {field("usage", "Usage per customer")}
          <button type="button" aria-expanded={advanced} className="justify-self-start text-sm font-medium text-primary"
            onClick={() => setAdvanced(!advanced)}>Advanced options</button>
          {advanced && <div className="grid gap-3">
            {field("customers", "Customers with this usage")}
            {field("setupFee", "One-time setup fee per customer ($)")}
          </div>}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => { setInputs(METERED_DEFAULTS); setAdvanced(false); }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Monthly bill per customer</h2>
            <p className="break-words text-3xl font-bold text-primary">{money(result.monthlyCents)}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Overage units", quantity(result.overageUnits)],
                ["Overage charge", money(result.overageCents)],
                ["Allowance utilization", result.utilization === null ? "No included units" : `${quantity(result.utilization)}%`],
                ["First bill per customer", money(result.firstBillCents)],
                ["Recurring monthly revenue", money(result.monthlyRevenueCents)],
                ["First-month revenue", money(result.firstMonthRevenueCents)],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0 break-words">
                  <dt className="font-medium">{label}</dt><dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <CopyCalculatorResult text={`Monthly bill: ${money(result.monthlyCents)}; first bill: ${money(result.firstBillCents)}; monthly revenue: ${money(result.monthlyRevenueCents)}; first-month revenue: ${money(result.firstMonthRevenueCents)}`} />
              <button type="button" onClick={() => window.print()} className="text-sm font-medium text-primary underline">Print</button>
            </div>
          </> : <p role="alert">Enter non-negative numbers up to one billion. Use whole customers, up to 3 decimals for usage, 2 for fees and 6 for the overage rate. Open Advanced options to check hidden fields.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/metered-billing-cost-calculator" />
    </div>
  );
}
