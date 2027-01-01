"use client";

import { useState } from "react";
import { fluidSize, scaleSize, numberInRange } from "../calculations";
import { InputMessage, CalcLayout, CodeOut, FormGrid, Num, Panel, PanelTitle, RefTable, Res, ResBox, fmtTrim } from "../ui";

/**
 * Fluid Type Scale Builder — turns a min/max design pair into clamp() CSS.
 *
 *   slope      = (maxSize − minSize) / (maxVw − minVw)      [px per px]
 *   intercept  = minSize − slope × minVw                    [px]
 *   preferred  = intercept + slope × 100vw
 *   clamp      = clamp(minSize, preferred, maxSize)
 *
 * The whole scale is derived by multiplying the body min/max by the ratio, so
 * every step shares one viewport range.
 */
const STEPS = [
  { key: "h1", label: "h1", step: 3 },
  { key: "h2", label: "h2", step: 2 },
  { key: "h3", label: "h3", step: 1 },
  { key: "body", label: "body", step: 0 },
  { key: "small", label: "small", step: -1 },
];

export default function FluidTypeScaleBuilder() {
  const [minVw, setMinVw] = useState("360");
  const [maxVw, setMaxVw] = useState("1440");
  const [minSize, setMinSize] = useState("15");
  const [maxSize, setMaxSize] = useState("18");
  const [root, setRoot] = useState("16");
  const [ratio, setRatio] = useState("1.25");

  const vMin = numberInRange(minVw, 1, 10000);
  const vMax = numberInRange(maxVw, 1, 10000);
  const sMin = numberInRange(minSize, 1, 512);
  const sMax = numberInRange(maxSize, 1, 512);
  const r = numberInRange(root, 1, 128);
  const q = numberInRange(ratio, 1, 2);
  const body = fluidSize(sMin, sMax, vMin, vMax, r);
  const valid = body !== null && Number.isFinite(q);
  const slopePx = body?.slope ?? NaN;
  const interceptPx = body?.intercept ?? NaN;
  const preferredVw = slopePx * 100;
  const clampFor = (sizeMin: number, sizeMax: number) => fluidSize(sizeMin, sizeMax, vMin, vMax, r)?.rem ?? "";

  const rows = STEPS.map(({ label, step }) => {
    const lo = valid ? scaleSize(sMin, q, step) : NaN;
    const hi = valid ? scaleSize(sMax, q, step) : NaN;
    return [
      label,
      valid ? `${fmtTrim(lo, 2)} – ${fmtTrim(hi, 2)}px` : "—",
      valid ? `${step >= 0 ? "+" : ""}${step}` : "—",
      valid ? clampFor(lo, hi) : "—",
    ];
  });

  const css = valid
    ? [
        ":root {",
        ...STEPS.map(({ key, step }) => {
          const lo = scaleSize(sMin, q, step);
          const hi = scaleSize(sMax, q, step);
          return `  --font-size-${key}: ${clampFor(lo, hi)};`;
        }),
        "}",
        "",
        "/* Preview pair: " + `${vMin}px → ${vMax}px viewport, ${sMin}px → ${sMax}px body` + " */",
      ].join("\n")
    : "";

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Design pair</PanelTitle>
        <FormGrid>
          <Num name="minVw" label="Min viewport" unit="px" value={minVw} onChange={setMinVw} />
          <Num name="maxVw" label="Max viewport" unit="px" value={maxVw} onChange={setMaxVw} />
          <Num name="minSize" label="Min body size" unit="px" value={minSize} onChange={setMinSize} step={0.5} />
          <Num name="maxSize" label="Max body size" unit="px" value={maxSize} onChange={setMaxSize} step={0.5} />
          <Num name="root" label="Root size" unit="px" value={root} onChange={setRoot} />
          <Num name="ratio" label="Scale ratio" value={ratio} onChange={setRatio} step={0.001} />
        </FormGrid>
        {!valid && <InputMessage>Use sizes from 1 to 512px in ascending order, viewport widths from 1 to 10,000px at least 1px apart, a root from 1 to 128px, and a ratio from 1 to 2.</InputMessage>}
        <ResBox>
          <Res name="slope" label="Slope" value={valid ? `${fmtTrim(preferredVw, 4)}vw coefficient (${fmtTrim(slopePx, 5)} px/px)` : "—"} />
          <Res name="intercept" label="Intercept" value={valid ? `${fmtTrim(interceptPx, 4)}px` : "—"} />
          <Res name="pref" label="Preferred term" value={valid ? body.preferred : "—"} />
        </ResBox>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          The preferred term is the straight line through your two design points: below the min viewport the font pins to the
          min size, above the max viewport it pins to the max size.
        </p>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Fluid scale</PanelTitle>
          <RefTable
            cols={["Role", "Size range", "Step", "clamp()"]}
            rows={rows}
            minWidth={560}
            note="Every step is the body pair multiplied by ratio^step — each role has its own slope over the same viewport range."
          />
        </Panel>
        {valid && <CodeOut code={css} title="CSS variables" testid="fluid-scale-css" />}
      </div>
    </CalcLayout>
  );
}
