"use client";

import { useState } from "react";
import { CalcLayout, CopyBtn, Panel, PanelTitle, RefTable, Res, ResBox, TextArea, InputMessage } from "../ui";
import { describeCharacter } from "../encoding";

/**
 * Character Code Converter — every encoding a character has, side by side:
 * Unicode code point (dec/hex), HTML entities, CSS escape, JS escape, UTF-8
 * bytes, UTF-16 code units, percent-encoding and binary.
 *
 * Iterates by code point (Array.from), so astral characters (emoji, rare CJK)
 * report the correct U+1F600-style value instead of a broken surrogate half.
 */
export default function CharacterCodeConverter() {
  const [text, setText] = useState("Aé→😀");

  const all = Array.from(text);
  const malformed = all.some((ch) => /^[\uD800-\uDFFF]$/.test(ch));
  const chars = malformed ? [] : all.slice(0, 200);
  const rows = chars.map((ch) => {
    const d = describeCharacter(ch)!;
    return [
      <span key="c" className="text-base text-foreground">{ch}</span>,
      `U+${d.hex}`,
      String(d.point),
      d.html,
      d.css,
      d.utf8,
      d.utf16,
      d.binary,
      d.percent,
    ];
  });

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Input</PanelTitle>
        <TextArea name="text" label="Text or single character" value={text} onChange={setText} rows={5} />
        <ResBox>
          <Res name="chars" label="Code points" value={text ? String(all.length) : "0"} />
          <Res name="bytes" label="UTF-8 bytes" value={malformed ? "—" : String(new TextEncoder().encode(text).length)} />
          <Res name="codeunits" label="UTF-16 code units" value={String(text.length)} />
        </ResBox>
        {malformed ? <InputMessage>The sample contains an unpaired UTF-16 surrogate. Remove the damaged character to convert it.</InputMessage> : !text ? <InputMessage>Enter a character or paste some text.</InputMessage> : all.length > 200 && <InputMessage>Showing the first 200 code points. The totals cover all accepted text.</InputMessage>}
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Emoji and rare CJK live above U+FFFF: they take two UTF-16 code units but one code point, which is why the two
          counts differ whenever the text contains them.
        </p>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Encodings</PanelTitle>
          <RefTable
            cols={["Char", "Code point", "Decimal", "HTML entity", "CSS escape", "UTF-8 bytes", "UTF-16 units", "Binary", "%"]}
            rows={rows}
            minWidth={860}
            note="HTML entity shown in hex form — decimal entities work everywhere too."
          />
        </Panel>
        <Panel>
          <PanelTitle>Copy-ready values</PanelTitle>
          <div className="space-y-2">
            {chars.slice(0, 6).map((ch, i) => {
              const d = describeCharacter(ch)!;
              return (
                <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card/40 px-3 py-2">
                  <span className="w-6 text-center font-mono text-sm text-foreground">{ch}</span>
                  <code className="font-mono text-xs text-muted-foreground">U+{d.hex}</code>
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{d.css}</code>
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{d.js}</code>
                  <span className="ml-auto">
                    <CopyBtn text={d.css} label={`Copy ${ch}`} />
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </CalcLayout>
  );
}
