"use client";
import React from "react";

/**
 * Family-specific UI for the baking-substitution calculators.
 *
 * The generic input primitives (NumInput, SelectInput, DetailTable, StatStrip,
 * GuideCard, ErrorNote, fmt, …) are shared within the calculator domain and are
 * re-exported from the baker's-percentage family so a single definition serves
 * both. Only the substitution-specific pieces are defined here.
 */
export {
  fmt,
  NumInput,
  SelectInput,
  SectionLabel,
  ModeToggle,
  DetailTable,
  StatStrip,
  GuideCard,
  ErrorNote,
  type DetailRow,
} from "./bakersPercentInputs";

import type { PlannedSubstitute } from "./bakingSubstitutionLogic";

/** One card per substitute, with its components, caveat and source. */
export const SubstitutionTable = ({
  rows,
  heading,
}: {
  rows: PlannedSubstitute[];
  heading: string;
}) => (
  <div className="flex flex-col gap-3">
    <h3 className="text-sm font-bold text-foreground">{heading}</h3>
    {rows.map((r, i) => (
      <div
        key={r.key}
        className={`rounded-xl border p-4 ${
          i === 0 ? "border-primary/40 bg-primary/5" : "border-border bg-card"
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className={`text-sm font-bold ${i === 0 ? "text-primary" : "text-foreground"}`}>
            {i === 0 && <span className="mr-1.5 text-[10px] uppercase tracking-wider">Most used</span>}
            {r.label}
          </span>
          <span className="text-sm font-extrabold text-foreground tabular-nums">{r.headline}</span>
        </div>
        <ul className="mt-2 space-y-1">
          {r.components.map((c) => (
            <li key={c.name} className="text-[12px] text-muted-foreground">
              <span className="font-semibold text-foreground">{c.display}</span> — {c.name}
              {c.note ? <span className="block pl-1 text-[11px] italic">{c.note}</span> : null}
            </li>
          ))}
        </ul>
        {r.bestFor ? (
          <p className="mt-2 text-[12px] text-muted-foreground">
            <span className="font-semibold text-foreground">Best for: </span>
            {r.bestFor}
          </p>
        ) : null}
        <p className="mt-2 text-[12px] text-muted-foreground">{r.note}</p>
        <p className="mt-2 text-[10px] text-muted-foreground/80">Source: {r.source}</p>
      </div>
    ))}
  </div>
);

/** Formula + source disclosure. Every calculator in this family carries one. */
export const MethodCard = ({
  formula,
  notes,
  verified,
}: {
  formula: React.ReactNode;
  notes: string[];
  verified: string;
}) => (
  <div className="rounded-xl border border-border bg-card p-4">
    <h3 className="text-sm font-bold text-foreground mb-2">Method &amp; assumptions</h3>
    <div className="text-[13px] text-muted-foreground space-y-1.5">{formula}</div>
    <ul className="mt-3 space-y-1.5 list-disc pl-5 text-[12px] text-muted-foreground">
      {notes.map((n, i) => (
        <li key={i}>{n}</li>
      ))}
    </ul>
    <p className="mt-3 text-[11px] text-muted-foreground">
      Constants checked {verified} against the sources named in{" "}
      <code>bakingSubstitutionConstants.ts</code> — the American Olive Oil Producers Association conversion chart,
      Colorado State University Extension, Oregon State University Extension Food Hero, Kansas State University
      Research and Extension, Bob&apos;s Red Mill and the U.S. butter grade standard. Every substitution in this
      family is a starting point, not a guarantee: bakers should expect small texture and browning differences,
      and read the amount as &ldquo;about&rdquo;, not exact.
    </p>
  </div>
);

/** Warning strip used by every calculator in the family. */
export const WarningList = ({ items }: { items: string[] }) =>
  items.length ? (
    <div className="flex flex-col gap-2">
      {items.map((w, i) => (
        <div
          key={i}
          className="text-sm font-semibold text-amber-600 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-md"
        >
          ⚠️ {w}
        </div>
      ))}
    </div>
  ) : null;
