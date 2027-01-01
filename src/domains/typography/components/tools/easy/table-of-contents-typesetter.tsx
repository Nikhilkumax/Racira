"use client";

import { useState } from "react";
import { CalcLayout, CodeOut, Panel, PanelTitle, RefTable, Row, InputMessage, Sel, SliderNum, TextArea, TextInput, fmtTrim } from "../ui";

const DEFAULT_ENTRIES = `1 · Openings|9
2 · Scales|31
3 · Rhythm|57
4 · Colour of type|83
Appendix A · Conversions|111
Index|127`;

export interface Entry {
  title: string;
  page: string;
  level: number;
}

export function parseContents(raw: string) {
  const entries: Entry[] = [];
  const errors: number[] = [];
  for (const [index, line] of raw.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const separator = line.lastIndexOf("|");
    const title = (separator < 0 ? line : line.slice(0, separator)).trim();
    const page = separator < 0 ? "" : line.slice(separator + 1).trim();
    if (!title || !page || page.length > 24 || /\s/.test(page)) {
      errors.push(index + 1);
      continue;
    }
    entries.push({ title, page, level: /^\s/.test(line) ? 1 : 0 });
  }
  return { entries, errors };
}

const escapeMarkup = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default function TableOfContentsTypesetter() {
  const [raw, setRaw] = useState(DEFAULT_ENTRIES);
  const [title, setTitle] = useState("Contents");
  const [leader, setLeader] = useState("dots");
  const [gap, setGap] = useState("6");
  const [dotSize, setDotSize] = useState("2");
  const [indent, setIndent] = useState("1.25");
  const [numbers, setNumbers] = useState("right");
  const [showSubs, setShowSubs] = useState("no");

  const parsed = parseContents(raw);
  const entries = showSubs === "yes" ? parsed.entries : parsed.entries.filter((entry) => entry.level === 0);
  const issue = parsed.errors.length ? "Add a title and a page label of up to 24 characters on lines " + parsed.errors.join(", ") + "." :
    parsed.entries.length > 100 ? "Use up to 100 entries at a time." :
    !entries.length ? "Enter a contents row or turn on sub-entries." : "";

  const g = Number(gap);
  const ds = Number(dotSize);
  const ind = Number(indent);

  const rows = entries.map((e) => [
    e.title,
    e.page,
    e.level === 0 ? "top level" : "sub-entry",
    numbers === "right" ? "aligned right with leaders" : numbers === "left" ? "before the title" : "no page numbers",
  ]);

  const css = `.toc { font-size: 0.875rem; line-height: 1.45; }
.toc h3 { margin-block: 0 1rem; font-size: 1.125rem; font-weight: 600; }
.toc ul { list-style: none; padding: 0; margin: 0; }
.toc li {
  display: flex;
  align-items: baseline;
  gap: ${fmtTrim(g, 1)}px;
  margin-block: 0.5em;
  font-variant-numeric: tabular-nums;
}
.toc .title { min-width: 0; overflow-wrap: anywhere; }
.toc .leader { flex: 1 1 0; min-width: 0; }
${leader === "dots" ? `.toc .leader {
  border-bottom: ${fmtTrim(ds, 1)}px dotted currentColor;
  transform: translateY(-0.3em);
}` : leader === "gradient" ? `.toc .leader {
  height: 0.75em;
  background-image: radial-gradient(circle, currentColor ${fmtTrim(ds / 2, 2)}px, transparent ${fmtTrim(ds / 2 + 0.5, 2)}px);
  background-size: ${fmtTrim(g + ds, 1)}px 100%;
  background-position: 0 60%;
  background-repeat: repeat-x;
}` : ""}
.toc .page { min-width: 0; overflow-wrap: anywhere; }
.toc .sub { padding-inline-start: ${fmtTrim(ind, 2)}rem; }`;

  const html = [
    '<section class="toc">',
    ...(title.trim() ? ['  <h3>' + escapeMarkup(title) + '</h3>'] : []),
    '  <ul>',
    ...entries.map((entry) => {
      const page = '<span class="page">' + escapeMarkup(entry.page) + '</span>';
      const name = '<span class="title">' + escapeMarkup(entry.title) + '</span>';
      const right = '<span class="leader" aria-hidden="true"></span>' + page;
      return '    <li' + (entry.level ? ' class="sub"' : '') + '>' +
        (numbers === "left" ? page : '') + name + (numbers === "right" ? right : '') + '</li>';
    }),
    '  </ul>',
    '</section>',
  ].join("\n");

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Entries</PanelTitle>
        <div className="space-y-3">
          <TextInput name="title" label="Heading" value={title} onChange={setTitle} />
          <TextArea
            name="entries"
            label="Entries (Title | Page, one per line)"
            value={raw}
            onChange={setRaw}
            rows={8}
            limit={12_000}
            placeholder={"1 · Openings|9"}
          />
          <Sel
            name="leader"
            label="Leader style"
            value={leader}
            onChange={setLeader}
            options={[
              { value: "dots", label: "Dotted border (uniform)" },
              { value: "gradient", label: "Gradient dots (controllable spacing)" },
              { value: "none", label: "No leaders" },
            ]}
          />
          <Sel
            name="numbers"
            label="Page numbers"
            value={numbers}
            onChange={setNumbers}
            options={[
              { value: "right", label: "Right-aligned with leaders" },
              { value: "left", label: "Before the title" },
              { value: "none", label: "Omitted" },
            ]}
          />
          <Sel
            name="subs"
            label="Sub-entries"
            value={showSubs}
            onChange={setShowSubs}
            options={[
              { value: "no", label: "Top level only" },
              { value: "yes", label: "Indent sub-entries" },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <SliderNum name="gap" label="Leader gap" unit="px" value={gap} onChange={setGap} min={2} max={16} step={0.5} />
            <SliderNum name="dot" label="Dot size" unit="px" value={dotSize} onChange={setDotSize} disabled={numbers !== "right" || leader === "none"} min={1} max={4} step={0.5} />
            <SliderNum name="indent" label="Sub indent" unit="rem" value={indent} onChange={setIndent} disabled={showSubs !== "yes"} min={0} max={4} step={0.25} />
          </div>
        </div>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Typeset contents</PanelTitle>
          {issue ? <InputMessage>{issue}</InputMessage> : (
            <>
              <style>{css}</style>
              <section className="toc rounded-lg border border-border bg-white p-3 text-sm text-neutral-900 sm:p-6">
                {title.trim() && <h3>{title}</h3>}
                <ul>
                  {entries.map((entry, index) => (
                    <li key={index} className={entry.level ? "sub" : undefined}>
                      {numbers === "left" && <span className="page">{entry.page}</span>}
                      <span className="title">{entry.title}</span>
                      {numbers === "right" && <>
                        <span className="leader" aria-hidden="true" />
                        <span className="page">{entry.page}</span>
                      </>}
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </Panel>

        <Panel>
          <PanelTitle>Entry table</PanelTitle>
          <RefTable cols={["Title", "Page", "Level", "Numbering"]} rows={issue ? [] : rows} minWidth={520} />
          <Row label="Entries" className="mt-3">
            <span className="font-mono text-xs text-muted-foreground">{entries.length} entries</span>
          </Row>
        </Panel>
        {!issue && <><CodeOut code={css} testid="toc-css" /><CodeOut code={html} title="HTML" testid="toc-html" /></>}
      </div>
    </CalcLayout>
  );
}
