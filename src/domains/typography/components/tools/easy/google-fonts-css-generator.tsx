"use client";

import { useState } from "react";
import { CalcLayout, CodeOut, Panel, PanelTitle, Res, ResBox, Sel, InputMessage } from "../ui";
import { FONT_BY_NAME } from "../fonts";

/**
 * Google Fonts CSS Generator — turns a family/weight selection into a valid
 * CSS2 API URL, the <link> tags that use it, and the CSS that applies it.
 *
 * Encoding rules implemented here: spaces → "+", weights sorted ascending and
 * separated by semicolons, italics expressed as ital,wght tuples (0,wght / 1,wght),
 * tuples sorted by ital then wght — the exact ordering the API requires.
 */
const FAMILY_PRESETS = [
  "Inter",
  "Fraunces",
  "Playfair Display",
  "Lora",
  "Source Serif 4",
  "Merriweather",
  "Space Grotesk",
  "DM Sans",
  "Manrope",
  "Poppins",
  "JetBrains Mono",
];

const WEIGHTS = [300, 400, 500, 600, 700];

const WITHOUT_ITALICS = new Set(["Space Grotesk", "Manrope"]);

export function googleFontsUrl(families: string[], weights: number[], italic: boolean, display: string) {
  const validDisplay = ["swap", "fallback", "optional", "block", "auto"];
  if (!families.length || !weights.length || !validDisplay.includes(display) ||
    families.some((family) => !FAMILY_PRESETS.includes(family) || (italic && WITHOUT_ITALICS.has(family))) ||
    weights.some((weight) => !WEIGHTS.includes(weight) || (weight === 300 && families.includes("Playfair Display")))) return "";
  const sorted = [...new Set(weights)].sort((a, b) => a - b);
  const tuples = italic
    ? [...sorted.map((w) => '0,' + w), ...sorted.map((w) => '1,' + w)]
    : sorted.map(String);
  const axis = italic ? "ital,wght" : "wght";
  const params = [...new Set(families)].map((family) => "family=" + family.replace(/ /g, "+") + ":" + axis + "@" + tuples.join(";"));
  return "https://fonts.googleapis.com/css2?" + params.join("&") + "&display=" + display;
}

export default function GoogleFontsCssGenerator() {
  const [families, setFamilies] = useState<string[]>(["Inter", "Fraunces"]);
  const [weights, setWeights] = useState<number[]>([400, 700]);
  const [italic, setItalic] = useState(false);
  const [display, setDisplay] = useState("swap");

  const href = googleFontsUrl(families, weights, italic, display);
  const links = [
    '<link rel="preconnect" href="https://fonts.googleapis.com" />',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
    '<link href="' + href.replace(/&/g, "&amp;") + '" rel="stylesheet" />',
  ].join("\n");
  const usage = families.map((family) => {
    const key = family.toLowerCase().replace(/ /g, "-");
    return "." + key + " {\n  font-family: " + FONT_BY_NAME.get(family)?.stack + ";\n}";
  }).join("\n\n");
  const error = !families.length || !weights.length ? "Select at least one family and one weight." :
    italic && families.some((family) => WITHOUT_ITALICS.has(family)) ? "Space Grotesk and Manrope are offered here in upright styles. Deselect those families or turn off italics." :
    !href ? "Playfair Display starts at 400. Deselect 300 or remove Playfair Display." : "";

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Families & weights</PanelTitle>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-2 text-xs font-semibold">Font families</legend>
          {FAMILY_PRESETS.map((family) => (
            <label key={family} className="flex items-center gap-2 rounded border border-border px-2 py-1 text-sm">
              <input type="checkbox" checked={families.includes(family)}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setFamilies((current) => checked ? [...current, family] : current.filter((name) => name !== family));
                }}
              />
              {family}
            </label>
          ))}
        </fieldset>
        <div className="mt-3">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Weights</div>
          <div className="flex flex-wrap gap-2">
            {WEIGHTS.map((w) => (
              <button
                key={w}
                type="button"
                aria-pressed={weights.includes(w)}
                onClick={() => setWeights((ws) => (ws.includes(w) ? ws.filter((x) => x !== w) : [...ws, w]))}
                className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                  weights.includes(w) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-accent"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={italic} onChange={(e) => setItalic(e.target.checked)} className="accent-primary" />
            Include italic styles
          </label>
          <Sel
            name="display"
            label="display"
            value={display}
            onChange={setDisplay}
            options={["swap", "fallback", "optional", "block", "auto"].map((v) => ({ value: v, label: v }))}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">The generator displays a link as text. A site that uses the generated link requests styles from Google Fonts.</p>
        {error && <InputMessage>{error}</InputMessage>}
        <ResBox>
          <Res name="families" label="Families requested" value={String(families.length)} />
          <Res name="weights" label="Weight tuples" value={href ? String(weights.length * (italic ? 2 : 1)) : "?"} />
          <Res name="url" label="URL length" value={href ? `${href.length} characters` : "—"} />
        </ResBox>
      </Panel>

      <div className="space-y-4">
        {href && <CodeOut code={links} title="<link> tags" language="html" testid="gf-links" />}
        {href && <CodeOut code={usage} title="CSS rules" testid="gf-usage" />}
        <Panel>
          <PanelTitle>URL</PanelTitle>
          <p className="break-all font-mono text-xs text-muted-foreground">{href || "—"}</p>
        </Panel>
      </div>
    </CalcLayout>
  );
}
