"use client";

import { useState } from "react";
import PopularCalculators from "@/components/PopularCalculators";
import { CopyCalculatorResult } from "./ui/CopyCalculatorResult";

const day = 86_400_000;
const source = "https://www.irs.gov/instructions/i8824";
const defaults = { transfer: "2026-12-01", returnDue: "2027-04-15" };

function dateStamp(value: string) {
  if (!/^(?:19|20|21)\d{2}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  const stamp = date.getTime();
  return Number.isFinite(stamp) && date.toISOString().slice(0, 10) === value ? stamp : null;
}

export function calculate1031Timeline(transfer: string, returnDue: string) {
  const transferredAt = dateStamp(transfer);
  const returnDueAt = dateStamp(returnDue);
  if (transferredAt === null || returnDueAt === null || returnDueAt <= transferredAt) return null;
  const identifyAt = transferredAt + 45 * day;
  const day180At = transferredAt + 180 * day;
  const receiveAt = Math.min(returnDueAt, day180At);
  const iso = (stamp: number) => new Date(stamp).toISOString().slice(0, 10);
  return {
    identifyBy: iso(identifyAt), maximum180DayDate: iso(day180At), receiveBy: iso(receiveAt),
    shorterReturnDate: returnDueAt < day180At, daysToReceive: (receiveAt - transferredAt) / day,
  };
}

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" });

export default function Exchange1031TimelineCalculator() {
  const [input, setInput] = useState(defaults);
  const result = calculate1031Timeline(input.transfer, input.returnDue);
  const dateLabel = (value: string) => date.format(new Date(`${value}T00:00:00Z`));
  return (
    <div className="racira-page-container py-4">
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={event => event.preventDefault()} className="grid min-w-0 content-start gap-3">
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Date the relinquished property was transferred
            <input type="date" className="w-full min-w-0 rounded-md border border-input bg-background p-2"
              value={input.transfer} onChange={event => setInput({ ...input, transfer: event.target.value })} />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Due date of the return for that tax year, including any valid extension
            <input type="date" className="w-full min-w-0 rounded-md border border-input bg-background p-2"
              value={input.returnDue} onChange={event => setInput({ ...input, returnDue: event.target.value })} />
          </label>
          <button type="button" className="justify-self-start rounded-md border border-input px-3 py-2"
            onClick={() => setInput(defaults)}>Reset to example</button>
        </form>
        <div className="min-w-0 space-y-3" aria-live="polite">
          {result ? <>
            <h2 className="text-sm font-semibold">Receive replacement property by</h2>
            <p className="break-words text-2xl font-bold text-primary">{dateLabel(result.receiveBy)}</p>
            <p>45-day identification deadline: {dateLabel(result.identifyBy)}.</p>
            <p>180th day after transfer: {dateLabel(result.maximum180DayDate)}.</p>
            <p>{result.shorterReturnDate ? "The entered return deadline comes first." : "The 180th day sets the modeled deadline."}</p>
            <CopyCalculatorResult text={`45-day identification deadline: ${result.identifyBy}; receive replacement property by: ${result.receiveBy}`} />
          </> : <p role="alert">Enter valid transfer and tax return due dates, with the due date after the transfer.</p>}
          <p className="text-sm"><a className="text-primary underline" href={source}>IRS 2026 Instructions for Form 8824</a></p>
        </div>
      </div>
      <PopularCalculators exclude="/calculator/1031-exchange-timeline-calculator" />
    </div>
  );
}
