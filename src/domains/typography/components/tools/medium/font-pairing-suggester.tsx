"use client";

import { useMemo, useState } from "react";
import { CalcLayout, CodeOut, Panel, PanelTitle, RefTable, Res, ResBox, Sel, TextInput, InputMessage } from "../ui";
import { FONT_BY_NAME, FONTS } from "../fonts";

export type Brief = "editorial" | "product" | "brand" | "technical" | "warm";

const KIND_SCORE: Record<Brief, (kind: string) => number> = {
  editorial: (k) => (k === "serif" ? 3 : k === "sans" ? 1 : 0),
  product: (k) => (k === "sans" ? 3 : k === "mono" ? 2 : 0),
  brand: (k) => (k === "display" ? 3 : k === "serif" ? 2 : k === "sans" ? 1 : 0),
  technical: (k) => (k === "mono" ? 3 : k === "sans" ? 2 : 0),
  warm: (k) => (k === "serif" ? 2 : k === "sans" ? 2 : k === "display" ? 1 : 0),
};

interface Suggestion {
  heading: string;
  body: string;
  why: string;
  score: number;
}

/**
 * Font Pairing Suggester — a rule-based scorer over the preview catalog. It
 * scores candidate pairs on three rules that hold up in practice: the two faces
 * must differ in classification (so the roles are distinguishable), the heading
 * face must be the more expressive of the two, and a technical brief needs a
 * monospace partner. The rules are shown, so the suggestions can be argued with.
 */
export function rankPairs(brief: Brief): Suggestion[] {
    const out: Suggestion[] = [];
    for (const h of FONTS) {
      for (const b of FONTS) {
        if (h.name === b.name) continue;
        let score = 0;
        const reasons: string[] = [];
        if (h.kind !== b.kind) {
          score += 3;
          reasons.push("different classifications, so the roles read apart");
        }
        score += KIND_SCORE[brief](h.kind);
        if (KIND_SCORE[brief](h.kind) >= 2) reasons.push(`${h.kind} heading suits a ${brief} brief`);
        if (h.kind === "mono" && brief !== "technical") score -= 2;
        if (b.kind === "display" || (b.kind === "mono" && brief !== "technical")) score -= 2;
        if (brief === "technical" && b.kind === "mono") {
          score += 3;
          reasons.push("monospace partner for technical material");
        }
        out.push({
          heading: h.name,
          body: b.name,
          why: reasons.join(" · ") || "same classification — differentiate by weight instead",
          score,
        });
      }
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 8);
}


export default function FontPairingSuggester() {
  const [brief, setBrief] = useState<Brief>("editorial");
  const [heading, setHeading] = useState("Choose a pairing in minutes");
  const [body, setBody] = useState(
    "The suggestion engine ranks every heading/body combination in the preview catalog by three rules and shows its reasoning, so a shortlist can be tested instead of guessed.",
  );

  const [selected, setSelected] = useState<Suggestion>();
  const suggestions = useMemo(() => rankPairs(brief), [brief]);
  const previews = selected ? [selected] : suggestions.slice(0, 3);

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Brief</PanelTitle>
        <Sel
          name="brief"
          label="What the page is for"
          value={brief}
          onChange={(v) => { setBrief(v as Brief); setSelected(undefined); }}
          options={[
            { value: "editorial", label: "Editorial / long-form reading" },
            { value: "product", label: "Product UI / dashboard" },
            { value: "brand", label: "Brand / marketing" },
            { value: "technical", label: "Technical / documentation" },
            { value: "warm", label: "Warm / humanist" },
          ]}
        />
        <div className="mt-3 space-y-3">
          <TextInput name="heading" label="Heading sample" value={heading} onChange={setHeading} />
          <TextInput name="body" label="Body sample" value={body} onChange={setBody} />
        </div>
        <ResBox>
          <Res name="candidates" label="Combinations scored" value={String(FONTS.length * (FONTS.length - 1))} />
          <Res name="rules" label="Rules applied" value="classification difference · brief fit · mono only where useful" />
          <Res name="top" label="Top suggestion" value={`${suggestions[0]?.heading} + ${suggestions[0]?.body}`} />
        </ResBox>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          A suggester is a shortlist machine, not an oracle: it removes the combinations that fail structurally and leaves
          the choice to the preview.
        </p>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Ranked shortlist</PanelTitle>
          <RefTable
            cols={["Heading face", "Body face", "Score", "Why it ranked"]}
            rows={suggestions.map((s) => {
              const h = FONTS.find((f) => f.name === s.heading);
              return [
                <button
                  key="h"
                  type="button"
                  aria-pressed={selected?.heading === s.heading && selected?.body === s.body}
                  onClick={() => setSelected(s)}
                  className="underline decoration-dotted underline-offset-2 hover:text-primary"
                  style={{ fontFamily: h?.stack }}
                >
                  {s.heading}
                </button>,
                s.body,
                String(s.score),
                s.why,
              ];
            })}
            minWidth={620}
            note="Select a heading face to preview that row with your current sample text."
          />
        </Panel>

        <Panel>
          <PanelTitle>{selected ? "Selected pair" : "Preview top three"}</PanelTitle>
          {selected && <button type="button" className="mb-3 text-sm underline" onClick={() => setSelected(undefined)}>Show top three</button>}
          {(!heading.trim() || !body.trim()) && <InputMessage>Enter heading and body samples for a complete comparison.</InputMessage>}
          <div className="space-y-5" data-testid="suggester-preview">
            {previews.map((s) => {
              const h = FONT_BY_NAME.get(s.heading)!;
              const b = FONT_BY_NAME.get(s.body)!;
              return (
                <div key={`${s.heading}-${s.body}`} className="border-b border-border/40 pb-4 last:border-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                    {s.heading} + {s.body} · score {s.score}
                  </span>
                  <h4 className="mt-1 text-2xl leading-tight text-foreground" style={{ fontFamily: h.stack, fontWeight: 700 }}>
                    {heading}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/85" style={{ fontFamily: b.stack }}>
                    {body}
                  </p>
                </div>
              );
            })}
          </div>
        </Panel>

        <CodeOut
          title="How the score is built"
          language="ts"
          testid="suggester-rules"
          code={`// each candidate pair is scored, then sorted descending
score = 0
if (heading.kind !== body.kind) score += 3      // roles must read apart
score += briefFit(heading.kind)                 // serif for editorial, sans for product…
if (heading.kind === "mono" && brief !== "technical") score -= 2
if (body.kind === "display" || (body.kind === "mono" && brief !== "technical")) score -= 2
if (brief === "technical" && body.kind === "mono") score += 3`}
        />
      </div>
    </CalcLayout>
  );
}
