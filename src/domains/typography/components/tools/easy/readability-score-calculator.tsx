"use client";

import { useState } from "react";
import { InputMessage, CalcLayout, Panel, PanelTitle, RefTable, Res, ResBox, TextArea, fmtTrim } from "../ui";
import { MIN_SMOG_SENTENCES, readabilityInputStatus, readabilityScores } from "@/domains/writing/lib/text/readability";

const DEFAULT_TEXT =
  "Typographic quality is not a matter of taste alone. A page becomes readable when its measure, leading, and contrast are tuned to the reader, and those choices can be measured rather than guessed.";

export default function ReadabilityScoreCalculator() {
  const [text, setText] = useState(DEFAULT_TEXT);

  const status = readabilityInputStatus(text);
  const result = status === "scorable" ? readabilityScores(text) : null;
  const w = result?.words ?? 0;
  const valid = result !== null && w > 0;
  const available = (score?: number) => valid && score !== undefined ? fmtTrim(score, 1) : "—";
  const ari = valid ? 4.71 * ((text.match(/[\p{L}\p{N}]/gu) ?? []).length / w) + 0.5 * result.averageSentenceLength - 21.43 : undefined;

  const scores: [string, string, string][] = [
    ["Flesch Reading Ease", available(result?.fleschReadingEase), "Higher is easier: 60–70 = plain English, 30–50 = college."],
    ["Flesch–Kincaid Grade", available(result?.fleschKincaidGrade), "US school grade level."],
    ["Gunning Fog", available(result?.gunningFog), "Estimated grade level using complex words."],
    ["SMOG Index", (result?.sentences ?? 0) >= MIN_SMOG_SENTENCES ? available(result?.smog) : "—", "Requires at least 30 sentences."],
    ["Automated Readability Index", available(ari), "Grade level from characters per word."],
    ["Coleman–Liau", available(result?.colemanLiau), "Grade level from letters per 100 words."],
  ];

  const structured = [
    ["Words", String(w)],
    ["Sentences", String(result?.sentences ?? 0)],
    ["Syllables", String(result?.syllables ?? 0)],
    ["Words with 3+ syllables", String(result?.polySyllables ?? 0)],
    ["Words per sentence", valid ? fmtTrim(result.averageSentenceLength, 1) : "—"],
    ["Syllables per word", valid ? fmtTrim(result.averageSyllablesPerWord, 3) : "—"],
    ["Reading time (200 wpm)", valid ? `${fmtTrim(Math.max(1, Math.ceil(w / 200)), 0)} min` : "—"],
  ];

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Text sample</PanelTitle>
        <TextArea name="text" label="Paste or type text" value={text} onChange={setText} rows={12} limit={50_000} />
        {status === "empty" && <InputMessage>Paste English prose with words to score.</InputMessage>}
        {status === "unsupported-script" && <InputMessage>These formulas are designed for English prose written in the Latin alphabet.</InputMessage>}
        {result?.shortSample && <InputMessage>Short sample. Use at least 100 words across several sentences for a steadier estimate.</InputMessage>}
        <ResBox>
          {structured.map(([label, value]) => (
            <Res key={label} label={label} value={value} />
          ))}
        </ResBox>
      </Panel>

      <div className="space-y-4">
        <Panel>
          <PanelTitle>Scores</PanelTitle>
          <RefTable
            cols={["Formula", "Score", "Reading"]}
            rows={scores.map(([f, v, r]) => [f, v, r])}
            minWidth={460}
            note="Scores are rounded to one decimal place. Syllable and sentence counts are estimated."
          />
        </Panel>
        <Panel>
          <PanelTitle>Interpretation</PanelTitle>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Use the counts to identify long sentences and clusters of multisyllable words. The scores estimate reading difficulty from text patterns. Review the wording, instructions and context with readers.
          </p>
        </Panel>
      </div>
    </CalcLayout>
  );
}
