"use client";

import { useState } from "react";
import { Btn, Panel, PanelTitle, RefTable, Res, ResBox, Sel, SliderNum, TextInput, fmtTrim } from "../ui";

type Script = "italic" | "foundational" | "copperplate" | "uncial";

interface ScriptSpec {
  label: string;
  nibWidths: number;
  slant: number;
  xHeightMm: number;
  note: string;
}

/** Classic nib-width proportions for the four common broad-edge/calligraphic scripts. */
const SCRIPTS: Record<Script, ScriptSpec> = {
  italic: { label: "Italic (cancellaresca)", nibWidths: 5, slant: 8, xHeightMm: 6, note: "5 nib widths of x-height, a modest forward slant, generous ascenders." },
  foundational: { label: "Foundational hand", nibWidths: 4, slant: 0, xHeightMm: 5, note: "4 nib widths, upright, circular bowls — the teaching script." },
  copperplate: { label: "Copperplate (pointed pen)", nibWidths: 0, slant: 35, xHeightMm: 7, note: "Pointed nib: proportion comes from the pointed-stroke ratio, not nib widths; steep 55° slant." },
  uncial: { label: "Uncial", nibWidths: 5, slant: 0, xHeightMm: 7, note: "5 nib widths, upright, rounded majuscule forms with almost no ascenders." },
};

/**
 * Calligraphy Guideline Generator — builds the ruled sheet a calligrapher writes
 * on. The x-height is expressed in nib widths for broad-edge scripts (the way the
 * proportions are actually taught) and in millimetres for pointed-pen work, with
 * the slant, ascender and descender rules derived from the chosen script.
 */
export function guideMeasures(nibWidths: number, nib: number, pointedHeight: number, slant: number) {
  const xh = nibWidths ? nibWidths * nib : pointedHeight;
  const ascender = xh * 1.6;
  const descender = xh * 0.7;
  const row = ascender + xh + descender + 4;
  return { xh, ascender, descender, row, slantOffset: Math.tan(slant * Math.PI / 180) * xh };
}

export default function CalligraphyGuidelineGenerator() {
  const [script, setScript] = useState<Script>("italic");
  const [nib, setNib] = useState("2");
  const [xHeightMm, setXHeightMm] = useState("6");
  const [slant, setSlant] = useState("8");
  const [lines, setLines] = useState("6");
  const [copy, setCopy] = useState("abcdefghijklmnopqrstuvwxyz");

  const spec = SCRIPTS[script];
  const nibMm = Number(nib);
  const sl = Number(slant);
  const n = Math.round(Number(lines));
  const { xh, ascender, descender, row, slantOffset } = guideMeasures(spec.nibWidths, nibMm, Number(xHeightMm), sl);

  const specs = [
    ["x-height", `${fmtTrim(xh, 2)}mm`, Boolean(spec.nibWidths) ? `${spec.nibWidths} nib widths of a ${fmtTrim(nibMm, 1)}mm nib` : `${fmtTrim(xh, 1)}mm specified directly`],
    ["Ascender", `${fmtTrim(ascender, 2)}mm`, "≈ 1.6× x-height"],
    ["Descender", `${fmtTrim(descender, 2)}mm`, "≈ 0.7× x-height"],
    ["Slant", `${sl}°`, "degrees from upright"],
    ["Nib width", `${fmtTrim(nibMm, 2)}mm`, "drives the x-height for broad-edge scripts"],
    ["Line spacing", `${fmtTrim(row, 2)}mm`, "ascender + x-height + descender plus a small gap"],
  ];

  return (
    <div className="space-y-4" data-calligraphy-tool>
      <Panel className="print:hidden">
        <PanelTitle>Script & proportions</PanelTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          <Sel
            name="script"
            label="Script"
            value={script}
            onChange={(v) => {
              setScript(v as Script);
              const s = SCRIPTS[v as Script];
              setSlant(String(s.slant));
              setXHeightMm(String(s.xHeightMm));
            }}
            options={Object.entries(SCRIPTS).map(([k, v]) => ({ value: k, label: v.label }))}
          />
          <SliderNum name="nib" label="Nib width" unit="mm" value={nib} onChange={setNib} disabled={!spec.nibWidths} min={0.5} max={8} step={0.25} />
          <SliderNum name="xh" label="x-height (pointed pen)" unit="mm" value={xHeightMm} onChange={setXHeightMm} disabled={!!spec.nibWidths} min={2} max={20} step={0.5} />
          <SliderNum name="slant" label="Slant from upright" unit="deg" value={slant} onChange={setSlant} min={0} max={75} step={1} />
          <SliderNum name="lines" label="Guide rows" value={lines} onChange={setLines} min={1} max={10} step={1} />
          <TextInput name="copy" label="Practice alphabet" value={copy} onChange={setCopy} limit={120} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Btn onClick={() => window.print()}>Print guidelines</Btn>
          <span className="text-xs text-muted-foreground">{spec.note}</span>
        </div>
        <ResBox>
          <Res name="xh" label="x-height used" value={`${fmtTrim(xh, 2)}mm`} />
          <Res name="nib" label="Nib ratio" value={Boolean(spec.nibWidths) ? `${spec.nibWidths} × nib` : "pointed — not nib based" } />
          <Res name="slant" label="Slant offset" value={`${fmtTrim(slantOffset, 2)}mm per x-height`} />
        </ResBox>
      </Panel>

      <Panel className="print:hidden">
        <PanelTitle>Proportions</PanelTitle>
        <RefTable cols={["Measure", "Value", "Derivation"]} rows={specs} minWidth={560} />
      </Panel>

      <style dangerouslySetInnerHTML={{ __html: `@media print {
        body:has([data-calligraphy-tool]) > :not(:has([data-calligraphy-tool])) { display: none !important; }
        body:has([data-calligraphy-tool]) :is(header, footer, nav, [data-related-tools], [data-seo-content]) { display: none !important; }
        body:has([data-calligraphy-tool]) main *:has(> [data-calligraphy-tool]) { border: 0 !important; padding: 0 !important; }
        body:has([data-calligraphy-tool]) .racira-page-container:has(h1):not(:has([data-calligraphy-tool])) { display: none !important; }
      }` }} />
      <div data-testid="calligraphy-sheet" className="rounded-xl border border-border bg-white p-3 text-neutral-600 print:border-0 print:p-0">
        {Array.from({ length: n }, (_, index) => (
          <div key={index} className="relative overflow-hidden break-inside-avoid" style={{ height: `${row}mm` }}>
            <div className="absolute inset-x-0 border-t border-neutral-500" style={{ bottom: `${descender + 2}mm` }} />
            <div className="absolute inset-x-0 border-t border-dashed border-sky-500" style={{ top: `${ascender + 2}mm` }} />
            <div className="absolute inset-x-0 top-[2mm] border-t border-dashed border-rose-500" />
            <div className="absolute inset-x-0 bottom-[2mm] border-t border-dashed border-emerald-500" />
            {sl > 0 && (
              <div className="absolute left-[8mm] border-l border-dashed border-violet-500"
                style={{ height: `${xh}mm`, bottom: `${descender + 2}mm`, transform: `skewX(-${sl}deg)`, transformOrigin: "bottom" }} />
            )}
            <span className="absolute inset-x-5 truncate font-mono text-neutral-500" style={{ bottom: `${descender + 2}mm`, fontSize: `${xh * 0.55}mm`, lineHeight: 1 }}>
              {copy}
            </span>
          </div>
        ))}
        <p className="mt-2 text-xs">
          Baseline solid · x-height, ascender and descender dashed · x-height {fmtTrim(xh, 2)}mm · row {fmtTrim(row, 2)}mm
        </p>
      </div>
    </div>
  );
}
