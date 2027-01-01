"use client";
import { formatContrastRatio } from "@/lib/color-contrast";

import { useState } from "react";
import { isLargeText, numberInRange } from "../calculations";
import { InputMessage, CalcLayout, FormGrid, Num, Panel, PanelTitle, RefTable, Res, ResBox, Sel, fmtTrim } from "../ui";

/**
 * WCAG Font Size Checker — checks a text style against the success criteria
 * that actually govern size:
 *   1.4.3 Contrast (Minimum)   — 4.5:1 normal, 3:1 large
 *   1.4.6 Contrast (Enhanced)  — 7:1 / 4.5:1
 *   1.4.4 Resize Text          — readable at 200% zoom
 *   1.4.12 Text Spacing        — minimum adjustable spacing without loss
 */
export default function WcagFontSizeChecker() {
  const [size, setSize] = useState("16");
  const [weight, setWeight] = useState("400");
  const [ratio, setRatio] = useState("4.5");
  const [zoom, setZoom] = useState("200");

  const px = numberInRange(size, 1, 512);
  const wt = parseFloat(weight) || 400;
  const r = numberInRange(ratio, 1, 21);
  const z = numberInRange(zoom, 100, 500);

  const large = isLargeText(px, wt);
  const valid = Number.isFinite(px) && Number.isFinite(r);
  const aa = large ? 3 : 4.5;
  const aaa = large ? 4.5 : 7;

  const spacingRows = [
    ["Line height", "≥ 1.5 × font size", `${fmtTrim(px * 1.5, 2)}px`],
    ["Paragraph spacing", "≥ 2 × font size", `${fmtTrim(px * 2, 2)}px`],
    ["Letter spacing", "≥ 0.12em", `${fmtTrim(px * 0.12, 2)}px`],
    ["Word spacing", "≥ 0.16em", `${fmtTrim(px * 0.16, 2)}px`],
  ];

  const checks = [
    { name: "AA contrast (1.4.3)", pass: Number.isFinite(r) && r >= aa, detail: `needs ${aa}:1 — you have ${Number.isFinite(r) ? formatContrastRatio(r) : "—"}:1` },
    { name: "AAA contrast (1.4.6)", pass: Number.isFinite(r) && r >= aaa, detail: `needs ${aaa}:1` },
  ];

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Text style</PanelTitle>
        <FormGrid>
          <Num name="size" label="Font size" unit="px" value={size} onChange={setSize} step={0.5} />
          <Sel
            name="weight"
            label="Font weight"
            value={weight}
            onChange={setWeight}
            options={[300, 400, 500, 600, 700, 800].map((x) => ({ value: String(x), label: String(x) }))}
          />
          <Num name="ratio" label="Contrast ratio" unit=":1" value={ratio} onChange={setRatio} step={0.1} />
          <Num name="zoom" label="Required zoom support" unit="%" value={zoom} onChange={setZoom} step={10} />
        </FormGrid>
        {(!valid || !Number.isFinite(z)) && <InputMessage>Enter a font size from 1 to 512px, a contrast ratio from 1 to 21, and a zoom target from 100% to 500%.</InputMessage>}
        <ResBox>
          <Res name="size" label="Classification" value={!valid ? "—" : large ? "Large text (≥24px, or ≥18.66px bold)" : "Normal text"} />
          <Res name="pt" label="Equivalent in points" value={`${fmtTrim(px * 0.75, 2)}pt`} />
          <Res name="aa" label="AA requires" value={valid ? `${aa}:1` : "—"} />
          <Res name="aaa" label="AAA requires" value={valid ? `${aaa}:1` : "—"} />
          <Res name="fail" label="Failed contrast checks" value={valid ? String(checks.filter((check) => !check.pass).length) : "—"} />
        </ResBox>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Contrast checks</PanelTitle>
          <p className="mb-3 text-sm text-muted-foreground">Manual resize test: check your actual page at 200% and at your chosen {Number.isFinite(z) ? fmtTrim(z, 0) + "%" : "zoom"}. Look for lost content or functionality.</p>
          <div className="space-y-2">
            {valid && checks.map((c) => (
              <div key={c.name} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card/40 px-3 py-2">
                <div>
                  <div className="text-sm font-medium text-foreground">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.detail}</div>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    c.pass ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-destructive/15 text-destructive"
                  }`}
                >
                  {c.pass ? "PASS" : "FAIL"}
                </span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel>
          <PanelTitle>1.4.12 text-spacing minimums</PanelTitle>
          <RefTable
            cols={["Property", "Requirement", `At ${fmtTrim(px, 2)}px`]}
            rows={Number.isFinite(px) ? spacingRows : []}
            minWidth={380}
            note="Readers must be able to apply these without any loss of content or functionality — never lock line-height with fixed pixel heights."
          />
        </Panel>
      </div>
    </CalcLayout>
  );
}
