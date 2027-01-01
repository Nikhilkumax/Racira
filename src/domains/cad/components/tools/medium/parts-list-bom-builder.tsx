"use client";

import { useState } from "react";
import { cadNumber, engineeringNumber } from "../shared/numbers";
import { Btn, CalcLayout, Panel, PanelTitle, Res, ResBox } from "../easy/ui";

type Row = { part: string; material: string; qty: string; unit: string; notes: string };

function csvCell(v: string): string {
  // Prevent spreadsheet formula evaluation in user-entered text columns.
  const text = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(v) ? "'" + v : v;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Parts List (BOM) Builder — editable item table with quantity totals and a
 * copyable CSV export. Line-item numbers are assigned automatically.
 */
export default function PartsListBomBuilder() {
  const [rows, setRows] = useState<Row[]>([
    { part: "Bracket", material: "Aluminium 6061", qty: "2", unit: "pcs", notes: "CNC machined" },
    { part: "M4 × 0.7 cap screw", material: "Steel", qty: "8", unit: "pcs", notes: "" },
    { part: "Flat washer M4", material: "Steel", qty: "8", unit: "pcs", notes: "DIN 125" },
  ]);
  const [status, setStatus] = useState("");

  const parsed = rows.map((r) => ({ ...r, qtyv: cadNumber(r.qty) }));
  const lines = parsed.filter((r) => r.part.trim() !== "");
  const hasInvalidQty = lines.some((r) => !Number.isFinite(r.qtyv) || r.qtyv < 0);
  const totals = new Map<string, number>();
  if (!hasInvalidQty) {
    for (const row of lines) {
      const unit = row.unit.trim();
      totals.set(unit, (totals.get(unit) ?? 0) + row.qtyv);
    }
  }
  const canCopy = lines.length > 0 && !hasInvalidQty;

  const setCell = (i: number, k: keyof Row, v: string) =>
    { setStatus(""); setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: v } : r))); };
  const addRow = () => setRows((rs) => [...rs, { part: "", material: "", qty: "1", unit: "pcs", notes: "" }]);
  const rmRow = () => setRows((rs) => (rs.length > 1 ? rs.slice(0, -1) : rs));

  const csv = [
    "Item,Part,Material,Qty,Unit,Notes",
    ...lines.map((r, i) =>
      [String(i + 1), csvCell(r.part), csvCell(r.material), String(r.qtyv), csvCell(r.unit), csvCell(r.notes)].join(","),
    ),
  ].join("\r\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(csv);
      setStatus(`Copied ${lines.length} line items`);
    } catch {
      setStatus("Copy blocked — select the CSV preview below manually");
    }
  };

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Bill of materials</PanelTitle>
        <div className="space-y-1.5">
          <div className="hidden gap-2 px-1 sm:grid sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,1fr)_auto]">
            {["Part", "Material", "Qty", "Unit", "Notes", ""].map((h, i) => (
              <span key={i} className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                {h}
              </span>
            ))}
          </div>
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-2 items-center gap-2 rounded-lg border border-border p-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,1fr)_auto] sm:border-0 sm:p-0">
              <input
                data-testid={`in-part${i}`}
                type="text"
                value={r.part}
                onChange={(e) => setCell(i, "part", e.target.value)}
                placeholder="Part name"
                className="min-w-0 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              />
              <input
                data-testid={`in-mat${i}`}
                type="text"
                value={r.material}
                onChange={(e) => setCell(i, "material", e.target.value)}
                placeholder="Material"
                className="min-w-0 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              />
              <input
                data-testid={`in-qty${i}`}
                type="number"
                aria-label={`Quantity, row ${i + 1}`}
                placeholder="Qty"
                inputMode="decimal"
                value={r.qty}
                onChange={(e) => setCell(i, "qty", e.target.value)}
                className="min-w-0 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground outline-none focus:border-primary"
              />
              <input
                data-testid={`in-unit${i}`}
                type="text"
                value={r.unit}
                onChange={(e) => setCell(i, "unit", e.target.value)}
                placeholder="unit"
                className="min-w-0 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              />
              <input
                data-testid={`in-notes${i}`}
                type="text"
                value={r.notes}
                onChange={(e) => setCell(i, "notes", e.target.value)}
                placeholder="Notes"
                className="min-w-0 w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              />
              <button
                type="button"
                data-testid={`rm-row-${i}`}
                onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                disabled={rows.length <= 1}
                className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={`Remove row ${i + 1}`}
              >
                ✕
              </button>
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <Btn kind="ghost" testid="add-row" onClick={addRow} disabled={rows.length >= 200}>+ Add row</Btn>
            {rows.length > 1 && (
              <Btn kind="ghost" testid="rm-row" onClick={rmRow}>− Remove last</Btn>
            )}
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Item numbers are assigned automatically in row order. Empty part names are excluded
          from the totals and the CSV export.
        </p>
        {hasInvalidQty && (
          <p data-testid="neg-qty-error" className="mt-2 text-xs font-medium text-destructive">
            Quantities must be 0 or greater. Fix negative or blank quantities to compute totals.
          </p>
        )}
      </Panel>
      <Panel>
        <PanelTitle>Totals & export</PanelTitle>
        <ResBox>
          <Res name="lines" label="Line items" value={String(lines.length)} />
          <Res name="total" label="Quantity by unit" value={totals.size ? [...totals].map(([unit, qty]) => `${Number(engineeringNumber(qty, 8))}${unit ? ` ${unit}` : " (unit blank)"}`).join(", ") : "—"} />
        </ResBox>
        <div className="mt-3 flex items-center gap-2">
          <Btn testid="copy-csv" disabled={!canCopy} onClick={copy}>Copy CSV</Btn>
          {status && <span data-testid="res-status" className="text-xs text-muted-foreground">{status}</span>}
        </div>
        <div className="mt-3">
          <pre
            data-testid="res-csv"
            className="max-h-64 overflow-auto rounded-xl border border-border bg-background p-3 font-mono text-[11px] leading-relaxed text-foreground"
          >
            {canCopy ? csv : "Add a named item and correct any invalid quantities to generate CSV."}
          </pre>
        </div>
      </Panel>
    </CalcLayout>
  );
}