"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { readCalculatorNumber } from "../lib/read-number";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const statuses = {
  single: "Single",
  joint: "Married filing jointly",
  separate: "Married filing separately",
  head: "Head of household",
  survivor: "Qualifying surviving spouse",
};
type Status = keyof typeof statuses;
type Year = "2026" | "2027";

// Rev. Proc. 2025-32 §4.01 and §4.14, and Rev. Proc. 2026-35 §3.01 and §3.15.
const schedules = {
  2026: {
    single: { standard: 16100, edges: [12400, 50400, 105700, 201775, 256225, 640600] },
    joint: { standard: 32200, edges: [24800, 100800, 211400, 403550, 512450, 768700] },
    separate: { standard: 16100, edges: [12400, 50400, 105700, 201775, 256225, 384350] },
    head: { standard: 24150, edges: [17700, 67450, 105700, 201750, 256200, 640600] },
  },
  2027: {
    single: { standard: 16600, edges: [12800, 52025, 109125, 208325, 264550, 661375] },
    joint: { standard: 33200, edges: [25600, 104050, 218250, 416650, 529100, 793650] },
    separate: { standard: 16600, edges: [12800, 52025, 109125, 208325, 264550, 396825] },
    head: { standard: 24925, edges: [18250, 69650, 109100, 208300, 264550, 661350] },
  },
} as const;

const sources = {
  2026: { label: "Rev. Proc. 2025-32", url: "https://www.irs.gov/irb/2025-45_IRB" },
  2027: { label: "Rev. Proc. 2026-35", url: "https://www.irs.gov/irb/2026-48_irb" },
};
const rates = [10, 12, 22, 24, 32, 35, 37];
const labels = {
  agi: "Federal adjusted gross income",
  withheld: "Federal income tax withheld",
  estimatedPayments: "Other federal estimated payments",
  deductions: "Total deductions to use in place of the basic standard amount",
  nonRefundableCredits: "Nonrefundable credits you qualify for",
  refundableCredits: "Refundable credits you qualify for",
} as const;

type TaxNumber = keyof typeof labels;
type TaxInput = Record<TaxNumber, number> & { taxYear: Year; status: Status; useStandard: boolean };

const cents = (dollars: number) => Math.round(dollars * 100);

export function calculateTaxRefund(input: TaxInput) {
  const status = input.status === "survivor" ? "joint" : input.status;
  const schedule = schedules[input.taxYear]?.[status];
  const { agi, withheld, estimatedPayments, deductions, nonRefundableCredits, refundableCredits, useStandard } = input;
  if (!schedule || ![agi, withheld, estimatedPayments, nonRefundableCredits, refundableCredits,
      ...(useStandard ? [] : [deductions])].every(amount => Number.isFinite(amount) && amount >= 0 &&
        amount <= 1e9 && Math.abs(amount * 100 - cents(amount)) < 0.00002)) return null;
  const deduction = useStandard ? schedule.standard : deductions;
  const taxableCents = Math.max(0, cents(agi) - cents(deduction));
  let lower = 0;
  const taxHundredthsOfCent = rates.reduce((sum, rate, index) => {
    const upper = index < schedule.edges.length ? schedule.edges[index] * 100 : taxableCents;
    const band = Math.max(0, Math.min(taxableCents, upper) - lower);
    lower = upper;
    return sum + band * rate;
  }, 0);
  const taxCents = Math.round(taxHundredthsOfCent / 100);
  const netTaxCents = Math.max(0, taxCents - cents(nonRefundableCredits));
  const paidCents = cents(withheld) + cents(estimatedPayments) + cents(refundableCredits);
  return {
    deduction, taxable: taxableCents / 100, tax: taxCents / 100,
    netTax: netTaxCents / 100, paid: paidCents / 100, refund: (paidCents - netTaxCents) / 100,
  };
}

const defaults = {
  taxYear: "2026" as Year, status: "single" as Status, useStandard: true,
  agi: "80000", withheld: "9000", estimatedPayments: "0", deductions: "0",
  nonRefundableCredits: "0", refundableCredits: "0",
};
const format = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const inputClass = "min-w-0 rounded-md border border-input bg-background p-2";

export default function TaxRefundCalculator() {
  const [inputs, setInputs] = useState(defaults);
  const [advanced, setAdvanced] = useState(false);
  const numeric = Object.fromEntries((Object.keys(labels) as TaxNumber[]).map(key => [key, readCalculatorNumber(inputs[key])])) as Record<TaxNumber, number>;
  const result = calculateTaxRefund({ ...inputs, ...numeric });
  const source = sources[inputs.taxYear];
  const field = (key: TaxNumber) => (
    <label key={key} className="grid min-w-0 gap-1 text-sm font-medium">
      {labels[key]} ($)
      <input className={inputClass} type="number" min="0" step="any" value={inputs[key]}
        onChange={event => setInputs({ ...inputs, [key]: event.target.value })} />
    </label>
  );

  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form className="grid min-w-0 content-start gap-3" onSubmit={event => event.preventDefault()}>
          <label className="grid gap-1 text-sm font-medium">
            Tax year
            <select className={inputClass} value={inputs.taxYear} onChange={event => setInputs({ ...inputs, taxYear: event.target.value as Year })}>
              <option>2026</option><option>2027</option>
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Filing status
            <select className={inputClass} value={inputs.status} onChange={event => setInputs({ ...inputs, status: event.target.value as Status })}>
              {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          {field("agi")}
          {field("withheld")}
          <button type="button" aria-expanded={advanced} className="justify-self-start text-sm font-medium text-primary"
            onClick={() => setAdvanced(!advanced)}>Deductions, credits and payments</button>
          {advanced && <div className="grid gap-3">
            <label className="flex items-baseline gap-2 text-sm font-medium">
              <input type="checkbox" checked={inputs.useStandard}
                onChange={event => setInputs({ ...inputs, useStandard: event.target.checked })} />
              Use basic standard deduction
            </label>
            {!inputs.useStandard && field("deductions")}
            {field("estimatedPayments")}
            {field("nonRefundableCredits")}
            {field("refundableCredits")}
          </div>}
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => { setInputs(defaults); setAdvanced(false); }}>Reset</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">
              {result.refund < 0 ? "Estimated balance due" : result.refund > 0 ? "Estimated federal refund" : "Estimated refund or balance due"}
            </h2>
            <p className="break-words text-3xl font-bold text-primary">{format.format(Math.abs(result.refund))}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Deduction used", result.deduction], ["Taxable ordinary income", result.taxable],
                ["Income tax before credits", result.tax], ["Income tax after nonrefundable credits", result.netTax],
                ["Payments and refundable credits", result.paid],
              ].map(([label, amount]) => (
                <div key={label} className="min-w-0 break-words"><dt className="font-medium">{label}</dt><dd>{format.format(amount as number)}</dd></div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground">
              Ordinary-income rate schedule effective for tax year {inputs.taxYear}. <a className="underline" href={source.url}>{source.label}</a>
            </p>
            <CopyCalculatorResult text={`Tax year ${inputs.taxYear} · ${result.refund < 0 ? "Estimated balance due" : "Estimated refund"}: ${format.format(Math.abs(result.refund))}`} />
          </> : <p role="alert">Enter non-negative amounts up to one billion dollars with up to two decimal places. Clear unused entries to zero.</p>}
        </div>
      </div>
      <PopularCalculators exclude="/calculator/tax-refund-calculator" />
    </div>
  );
}
