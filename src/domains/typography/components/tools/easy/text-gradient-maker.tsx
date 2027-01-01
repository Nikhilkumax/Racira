"use client";
import { formatContrastRatio } from "@/lib/color-contrast";

import { useState } from "react";
import { CalcLayout, CodeOut, Panel, PanelTitle, Res, ResBox, Sel, SliderNum, TextInput, InputMessage } from "../ui";
import { isLargeText } from "../calculations";
import { contrastRatio, parseHex } from "../color";

/**
 * Text Gradient Maker — gradient text is `background-image` + `background-clip:
 * text` + a transparent fill, and it fails in three predictable ways: no
 * background-clip support, a selection highlight that becomes invisible, and
 * contrast that varies along the ramp. The tool emits the declaration with a
 * `@supports` fallback colour and reports the worst-case contrast of the ramp
 * against a chosen background.
 */
export function gradientValue(angle: string, stops: string[], explicitSrgb = true) {
  return "linear-gradient(" + angle + "deg" + (explicitSrgb ? " in srgb" : "") + ", " + stops.join(", ") + ")";
}

export default function TextGradientMaker() {
  const [text, setText] = useState("Gradient headline");
  const [from, setFrom] = useState("#6366f1");
  const [via, setVia] = useState("#ec4899");
  const [to, setTo] = useState("#f59e0b");
  const [angle, setAngle] = useState("90");
  const [size, setSize] = useState("56");
  const weight = 700;
  const [mode, setMode] = useState("linear");
  const [fallback, setFallback] = useState("#6366f1");

  const stops = mode === "three" ? [from, via, to] : [from, to];
  const gradient = gradientValue(angle, stops);
  const legacy = gradientValue(angle, stops, false);
  const worst = Math.min(...stops.map((color) => contrastRatio(parseHex(color)!, { r: 255, g: 255, b: 255 })));
  const threshold = isLargeText(Number(size), weight) ? 3 : 4.5;
  const css = `.gradient-text {
  color: ${fallback};
  font-size: ${size}px;
  font-weight: ${weight};
  line-height: 1.1;
  overflow-wrap: anywhere;
}
@supports (background-clip: text) or (-webkit-background-clip: text) {
  .gradient-text {
    background-image: ${legacy};
    background-image: ${gradient};
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
  }
}
.gradient-text::selection { background: #111; color: #fff; }`;

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Gradient</PanelTitle>
        <div className="space-y-3">
          <TextInput name="text" label="Text" value={text} onChange={setText} />
          <Sel
            name="mode"
            label="Stop count"
            value={mode}
            onChange={setMode}
            options={[
              { value: "linear", label: "Two stops" },
              { value: "three", label: "Three stops (with midpoint)" },
            ]}
          />
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "From", value: from, set: setFrom },
              { label: "Via", value: via, set: setVia, disabled: mode !== "three" },
              { label: "To", value: to, set: setTo },
            ].map((c) => (
              <label key={c.label} className={`block ${c.disabled ? "opacity-40" : ""}`}>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {c.label}
                </span>
                <input
                  type="color"
                  value={c.value}
                  disabled={c.disabled}
                  onChange={(e) => c.set(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background"
                />
              </label>
            ))}
          </div>
          <SliderNum name="angle" label="Angle" unit="deg" value={angle} onChange={setAngle} min={0} max={360} step={5} />
          <SliderNum name="size" label="Size" unit="px" value={size} onChange={setSize} min={18} max={140} step={1} />
          <label className="block text-sm">Fallback colour
            <input
              type="color"
              value={fallback}
              onChange={(e) => setFallback(e.target.value)}
              className="h-9 w-full rounded-lg border border-border bg-background"
            />
          </label>
        </div>
        <ResBox>
          <Res name="gradient" label="Gradient" value={gradient} />
          <Res name="worst" label="Worst stop contrast on white" value={`${formatContrastRatio(worst)}:1`} />
          <Res
            name="aa"
            label={`AA stop check (${threshold}:1)`}
            value={worst >= threshold ? "passes at every stop" : "fails at the lightest stop"}
          />
        </ResBox>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Preview on white</PanelTitle>
          {!text.trim() && <InputMessage>Enter text to preview the gradient.</InputMessage>}
          <style>{css}</style>
          <div className="bg-white p-3">
            <p data-testid="gradient-preview" className="gradient-text">{text}</p>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Contrast is calculated against white. Apply the gradient over a matching background and check how it reads in your destination.
          </p>
        </Panel>
        <CodeOut code={css} testid="gradient-css" />
      </div>
    </CalcLayout>
  );
}
