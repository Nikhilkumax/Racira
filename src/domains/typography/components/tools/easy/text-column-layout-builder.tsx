"use client";

import { useState } from "react";
import { CalcLayout, CodeOut, Panel, PanelTitle, Res, ResBox, Sel, SliderNum, InputMessage, TextArea, fmtTrim } from "../ui";
import { FONTS } from "../fonts";
import { columnMeasure } from "../calculations";

const SAMPLE =
  "Columns divide a wide measure into readable slices. The rules that keep a multi-column block readable are steady: keep the column width between 40 and 75 characters, keep the gutter proportional to the type size, and avoid a column that ends with a single stranded word. In CSS this is a width-driven layout: declare column-width and the browser fits as many columns as the container allows, or declare column-count and give up control of the width.";

/**
 * Text Column Layout Builder — emits a CSS multi-column block from either a
 * column count or a target column width (the two mutually exclusive modes), with
 * gutter, rule and balance controls. The readout estimates column width in
 * characters so the 40–75ch band can be checked against the container.
 */
export default function TextColumnLayoutBuilder() {
  const [fontName, setFontName] = useState("Source Serif 4");
  const [text, setText] = useState(SAMPLE);
  const [mode, setMode] = useState("width");
  const [columns, setColumns] = useState("2");
  const [colWidth, setColWidth] = useState("26");
  const [gutter, setGutter] = useState("2");
  const [rule, setRule] = useState("none");
  const [fill, setFill] = useState("balance");
  const [container, setContainer] = useState("900");

  const font = FONTS.find((f) => f.name === fontName) ?? FONTS[0];
  const n = Math.round(Number(columns));
  const cw = Number(colWidth);
  const gap = Number(gutter);
  const c = Number(container);
  const result = columnMeasure(c, gap * 16, mode, n, cw * 16);
  const chars = Math.round(result.width / 8);
  const styles = {
    fontFamily: font.stack,
    fontSize: "1rem",
    lineHeight: 1.6,
    columnCount: mode === "count" ? n : undefined,
    columnWidth: mode === "width" ? `${cw}rem` : undefined,
    columnGap: `${gap}rem`,
    columnRule: rule === "none" ? undefined : `1px ${rule} currentColor`,
    columnFill: fill as "balance" | "auto",
    blockSize: fill === "auto" ? "24rem" : undefined,
    overflow: fill === "auto" ? "auto" : undefined,
    overflowWrap: "anywhere" as const,
    hyphens: "auto" as const,
  };
  const css = `.columns {
  font-family: ${styles.fontFamily};
  font-size: ${styles.fontSize};
  line-height: ${styles.lineHeight};
  columns: ${styles.columnCount ?? styles.columnWidth};
  column-gap: ${styles.columnGap};
  ${styles.columnRule ? "column-rule: " + styles.columnRule + ";\n  " : ""}column-fill: ${fill};
  ${styles.blockSize ? "block-size: " + styles.blockSize + ";\n  overflow: auto;\n  " : ""}overflow-wrap: anywhere;
  hyphens: auto;
  white-space: pre-line;
}`;

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Column model</PanelTitle>
        <div className="space-y-3">
          <Sel
            name="mode"
            label="Sizing mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "width", label: "column-width (browser fits columns)" },
              { value: "count", label: "column-count (fixed number)" },
            ]}
          />
          {mode === "count" ? (
            <SliderNum name="cols" label="Column count" value={columns} onChange={setColumns} min={1} max={6} step={1} />
          ) : (
            <SliderNum name="cw" label="Column width" unit="rem" value={colWidth} onChange={setColWidth} min={10} max={60} step={1} />
          )}
          <SliderNum name="gutter" label="Column gap" unit="rem" value={gutter} onChange={setGutter} min={0} max={8} step={0.25} />
          <Sel
            name="rule"
            label="Column rule"
            value={rule}
            onChange={setRule}
            options={[
              { value: "none", label: "none" },
              { value: "solid", label: "1px solid" },
              { value: "dashed", label: "1px dashed" },
              { value: "dotted", label: "1px dotted" },
            ]}
          />
          <Sel
            name="fill"
            label="column-fill"
            value={fill}
            onChange={setFill}
            options={[
              { value: "balance", label: "balance (equal heights)" },
              { value: "auto", label: "auto (fills in order)" },
            ]}
          />
          <SliderNum name="container" label="Container width" unit="px" value={container} onChange={setContainer} min={240} max={1400} step={20} />
          <Sel name="font" label="Text face" value={fontName} onChange={setFontName} options={FONTS.map((f) => ({ value: f.name, label: f.name }))} />
          <TextArea name="text" label="Text" value={text} onChange={setText} rows={4} />
        </div>
        <ResBox>
          <Res name="cols" label="Estimated columns across" value={String(result.count)} />
          <Res name="width" label="Effective column width" value={`${fmtTrim(result.width, 1)}px`} />
          <Res
            name="chars"
            label="≈ characters per column"
            value={`≈ ${chars} (${chars < 40 ? "too narrow" : chars > 75 ? "too wide" : "in the 40–75 band"})`}
          />
        </ResBox>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Preview</PanelTitle>
          <p className="mb-3 text-xs text-muted-foreground">Scroll the preview to inspect the simulated width. Estimates assume a 16px root.</p>
          {!text.trim() && <InputMessage>Enter text to preview the columns.</InputMessage>}
          <div className="overflow-x-auto">
            <div style={{ inlineSize: c }}>
              <div data-testid="columns-preview" style={styles} lang="en" className="whitespace-pre-line text-foreground">
                {text}
              </div>
            </div>
          </div>
        </Panel>
        <CodeOut code={css} testid="columns-css" />
        <Panel>
          <PanelTitle>Multi-column gotchas</PanelTitle>
          <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
            <li>· Column balance is a layout guess: the browser aims for equal heights but the last column can still be slightly different.</li>
            <li>· An element with break-inside: avoid larger than the column creates overflow rather than a split — prefer avoiding tall blocks.</li>
            <li>· Columns cannot be reflowed by the page's grid: the container must be wide enough for the whole set.</li>
            <li>· Print stylesheets should keep column-gap and rule sizes in physical units when the output is fixed-size paper.</li>
          </ul>
        </Panel>
      </div>
    </CalcLayout>
  );
}
