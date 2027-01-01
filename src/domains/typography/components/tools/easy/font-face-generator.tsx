"use client";

import { useState } from "react";
import { CalcLayout, CodeOut, FormGrid, Panel, PanelTitle, Res, ResBox, Sel, TextInput, InputMessage } from "../ui";
import { quoteCss } from "../encoding";

/**
 * @font-face Generator — builds the declaration (local() first, url() second)
 * with the weight/style/display/unicode-range fields that actually matter for
 * performance and correctness.
 */
const FORMATS = [
  { value: "woff2", label: "woff2 (best)" },
  { value: "woff", label: "woff" },
  { value: "truetype", label: "truetype (ttf)" },
  { value: "opentype", label: "opentype (otf)" },
];

export function validUnicodeRange(input: string): boolean {
  return !input.trim() || input.split(",").every((part) => {
    const match = /^u\+([a-f0-9]{1,6})(?:-([a-f0-9]{1,6})|(\?{1,5}))?$|^u\+(\?{1,5})$/i.exec(part.trim());
    if (!match) return false;
    const [, start, end, mask, allWildcards] = match;
    if (allWildcards) return true;
    if (mask && start.length + mask.length > 6) return false;
    const lo = parseInt(start, 16);
    const hi = end ? parseInt(end, 16) : parseInt(start + (mask ?? "").replace(/\?/g, "f"), 16);
    return lo <= hi && hi <= 0x10ffff;
  });
}

function validFontUrl(value: string): boolean {
  const url = value.trim();
  if (!url) return true;
  if (/[\u0000-\u001f\u007f]/.test(url)) return false;
  if (/^data:/i.test(url)) return /^data:(?:font\/(?:woff2?|ttf|otf)|application\/(?:octet-stream|font-woff));base64,[a-z0-9+/]+={0,2}$/i.test(url);
  if (/^(?:https?:|\/\/)/i.test(url)) {
    try {
      return !!new URL(url, "https://example.com").hostname && /^(?:https?:)?\/\/[^/]/i.test(url);
    } catch {
      return false;
    }
  }
  return !/^[a-z][a-z\d+.-]*:/i.test(url);
}

export default function FontFaceGenerator() {
  const [family, setFamily] = useState("Racira Sans");
  const [local, setLocal] = useState("Racira Sans");
  const [url, setUrl] = useState("/fonts/racira-sans.woff2");
  const [format, setFormat] = useState("woff2");
  const [weight, setWeight] = useState("400");
  const [style, setStyle] = useState("normal");
  const [display, setDisplay] = useState("swap");
  const [range, setRange] = useState("U+0000-00FF, U+0131, U+2000-206F");

  const hasUrl = url.trim().length > 0;
  const weights = weight.trim().split(/\s+/).map(Number);
  const validWeight = weights.length <= 2 && weights.every((value) => Number.isFinite(value) && value >= 1 && value <= 1000) &&
    (weights.length === 1 || weights[0] <= weights[1]);
  const validUrl = validFontUrl(url);
  const src = [local.trim() ? `local(${quoteCss(local.trim())})` : null,
    hasUrl ? `url(${quoteCss(url.trim())}) format("${format}")` : null].filter(Boolean).join(",\n       ");
  const error = !family.trim() ? "Enter a CSS family name." :
    !src ? "Enter a local name or a font file URL." :
    !validUrl ? "Use a relative file path, an HTTP(S) URL or a font data URI." :
    !validWeight ? "Enter a weight from 1 to 1000 or an ascending pair of weights." :
    !validUnicodeRange(range) ? "Enter comma-separated Unicode ranges such as U+0020-007E." : "";

  const css = [
    "@font-face {",
    `  font-family: ${quoteCss(family.trim())};`,
    `  src: ${src || "/* add a local name or file URL */"};`,
    `  font-weight: ${weights.join(" ")};`,
    `  font-style: ${style};`,
    `  font-display: ${display};`,
    range.trim() ? `  unicode-range: ${range};` : null,
    "}",
  ]
    .filter(Boolean)
    .join("\n");

  const usage = [
    `font-family: ${quoteCss(family.trim())}, sans-serif;`,
    weight !== "400" || style !== "normal" ? `/* request with the matching weight/style */\nfont-weight: ${weights[0]};\nfont-style: ${style};` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Declare the face</PanelTitle>
        <FormGrid>
          <TextInput name="family" label="font-family" value={family} onChange={setFamily} />
          <TextInput name="local" label="local() name (optional)" value={local} onChange={setLocal} />
          <TextInput name="url" label="Font file URL" value={url} onChange={setUrl} />
          <Sel name="format" label="Format" value={format} onChange={setFormat} options={FORMATS} />
          <TextInput name="weight" label="font-weight" value={weight} onChange={setWeight} placeholder="400 or 100 900" />
          <Sel
            name="style"
            label="font-style"
            value={style}
            onChange={setStyle}
            options={[
              { value: "normal", label: "normal" },
              { value: "italic", label: "italic" },
              { value: "oblique", label: "oblique" },
            ]}
          />
          <Sel
            name="display"
            label="font-display"
            value={display}
            onChange={setDisplay}
            options={[
              { value: "swap", label: "swap — text visible immediately" },
              { value: "fallback", label: "fallback — short block period" },
              { value: "optional", label: "optional — no layout shift" },
              { value: "block", label: "block — invisible until loaded" },
              { value: "auto", label: "auto — browser decides" },
            ]}
          />
          <TextInput name="range" label="unicode-range (optional)" value={range} onChange={setRange} />
        </FormGrid>
        {error && <InputMessage>{error}</InputMessage>}
        <ResBox>
          <Res name="sources" label="src() entries" value={String([local.trim() && 1, hasUrl && 1].filter(Boolean).length)} />
          <Res name="display" label="Loading trade-off" value={display === "swap" ? "FOUT, no blank text" : display === "block" ? "FOIT, blank text" : display === "optional" ? "no shift after first paint" : "browser default"} />
          <Res name="range" label="unicode-range" value={range.trim() ? "scoped subset" : "entire font"} />
        </ResBox>
      </Panel>

      <div className="space-y-4">
        {!error && <CodeOut code={css} title="@font-face" testid="font-face-css" />}
        {!error && <CodeOut code={usage} title="Usage" testid="font-face-usage" />}
        <Panel>
          <PanelTitle>Local system preview</PanelTitle>
          <p className="text-2xl text-foreground" style={{ fontFamily: error ? "sans-serif" : `${quoteCss(family.trim())}, sans-serif`, fontWeight: validWeight ? weights[0] : 400, fontStyle: style as never }}>
            Handgloves — Wmgybridq 0123456789
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            The preview uses the installed family or a generic fallback. This page never opens the supplied font URL.
          </p>
        </Panel>
      </div>
    </CalcLayout>
  );
}
