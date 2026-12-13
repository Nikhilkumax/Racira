"use client";
import React from "react";

/** Shared input primitives for the baker's-percentage family. */

export const fmt = (n: number, dec = 0) =>
  !Number.isFinite(n)
    ? "0"
    : n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

export const fmtG = (n: number) => `${fmt(n, n < 10 ? 1 : 0)} g`;

export const NumInput = ({
  id,
  label,
  value,
  onChange,
  min,
  step,
  prefix,
  suffix,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: string;
  step?: string;
  prefix?: string;
  suffix?: string;
  hint?: string;
}) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="text-sm font-medium mb-1">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      {prefix && <span className="pl-3 text-sm text-muted-foreground font-medium">{prefix}</span>}
      <input
        id={id}
        type="number"
        min={min}
        step={step ?? "any"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground"
      />
      {suffix && <span className="pr-3 text-sm text-muted-foreground font-medium shrink-0">{suffix}</span>}
    </div>
    {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
  </div>
);

export const SelectInput = ({
  id,
  label,
  value,
  onChange,
  options,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}) => (
  <div className="flex flex-col">
    <label htmlFor={id} className="text-sm font-medium mb-1">
      {label}
    </label>
    <div className="relative w-full flex items-center rounded-md border border-input bg-background overflow-hidden h-10 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-full px-3 py-1 text-base bg-transparent outline-none focus:outline-none border-none text-foreground cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
    {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
  </div>
);

export const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="text-xs uppercase tracking-wide text-muted-foreground font-bold">{children}</div>
);

export const ModeToggle = ({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="grid grid-cols-2 gap-2.5">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        onClick={() => onChange(o.value)}
        className={`h-10 rounded-md text-sm font-semibold transition-colors border ${
          value === o.value
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-background text-muted-foreground border-border hover:bg-secondary"
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export interface DetailRow {
  label: string;
  value: string;
  highlight?: boolean;
  total?: boolean;
  note?: string;
}

export const DetailTable = ({ rows }: { rows: DetailRow[] }) => (
  <div className="overflow-x-auto rounded-lg border border-border bg-card">
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="bg-secondary/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
          <th className="p-2.5 pl-3">Detail</th>
          <th className="p-2.5 pr-3 text-right w-[170px]">Value</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border/50">
        {rows.map((r) => (
          <tr
            key={r.label}
            className={`hover:bg-secondary/20 transition-colors ${r.total ? "border-t-2 font-bold bg-secondary/30" : ""} ${
              r.highlight ? "bg-amber-500/10" : ""
            }`}
          >
            <td className={`p-2.5 pl-3 font-semibold ${r.highlight ? "text-amber-700" : "text-foreground"}`}>
              {r.label}
              {r.note && <span className="block text-[11px] font-normal text-muted-foreground">{r.note}</span>}
            </td>
            <td className={`p-2.5 pr-3 text-right font-semibold ${r.highlight ? "text-amber-700" : "text-foreground"}`}>
              {r.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const StatStrip = ({ items }: { items: { label: string; value: string; tone?: "primary" | "emerald" | "plain" }[] }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-secondary/30 border border-border rounded-lg text-sm">
    {items.map((it, i) => (
      <React.Fragment key={it.label}>
        {i > 0 && <div className="hidden sm:block w-px h-8 bg-border" />}
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{it.label}</span>
          <span
            className={`font-extrabold ${
              it.tone === "primary" ? "text-primary" : it.tone === "emerald" ? "text-emerald-600" : "text-foreground"
            }`}
          >
            {it.value}
          </span>
        </div>
      </React.Fragment>
    ))}
  </div>
);

export const GuideCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-muted/30 rounded-lg p-5">
    <h3 className="text-base font-semibold mb-3">{title}</h3>
    {children}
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
      Constants checked {verified} against the sources named in <code>bakersPercentConstants.ts</code> (King Arthur Baking
      ingredient weight chart and professional yeast reference). Amounts are weight-based on purpose — cup volumes vary with
      how a flour is milled, stored and scooped, so this family never converts cups to grams.
    </p>
  </div>
);

export const ErrorNote = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs text-red-500 font-medium">{children}</p>
);
