"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Btn, CalcLayout, InputMessage, Panel, PanelTitle, Res, ResBox, Sel, SliderNum, TextInput, fmtTrim } from "../ui";
import { FONT_BY_NAME, FONTS, waitForPreviewStylesheet } from "../fonts";

export function glyphGrid(text: string, size: number, columns: number, padding: number) {
  const chars = [...new Set([...text].filter((character) => !/[\s\p{Cc}\p{Cf}]/u.test(character)))];
  const cell = size + padding * 2;
  const width = cell * columns;
  const height = cell * Math.ceil(chars.length / columns);
  return { chars, cell, width, height };
}

export default function FontGlyphPngExporter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fontName, setFontName] = useState("Fraunces");
  const [glyphs, setGlyphs] = useState("Aa Bb Cc 0123 &@#");
  const [size, setSize] = useState("120");
  const [background, setBackground] = useState("#ffffff");
  const [ink, setInk] = useState("#111827");
  const [columns, setColumns] = useState("6");
  const [padding, setPadding] = useState("16");
  const [result, setResult] = useState<{ key: string; blob?: Blob; error?: string; fallback?: boolean }>();

  const font = FONT_BY_NAME.get(fontName) ?? FONTS[1];
  const px = Math.round(Number(size));
  const count = Math.round(Number(columns));
  const pad = Math.round(Number(padding));
  const grid = useMemo(() => glyphGrid(glyphs, px, count, pad), [glyphs, px, count, pad]);
  const { chars, cell, width, height } = grid;
  const issue = !chars.length ? "Enter printable characters to build a glyph sheet." :
    chars.length > 96 || width > 4096 || height > 4096 || width * height > 8_000_000
      ? "Use at most 96 unique characters and reduce size, padding, or rows until the canvas is within 4096px per side and 8 megapixels."
      : "";
  const key = JSON.stringify([fontName, glyphs, px, count, pad, ink, background]);
  const current = result?.key === key ? result : undefined;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || issue) return;
    let cancelled = false;

    async function render(target: HTMLCanvasElement) {
      const fontRule = `${px}px ${font.stack}`;
      let fallback = false;
      try {
        const loaded = await waitForPreviewStylesheet(document);
        if (cancelled) return;
        await document.fonts.ready;
        const faces = await document.fonts.load(fontRule, chars.join(""));
        fallback = !loaded || faces.length === 0;
      } catch {
        fallback = true;
      }
      if (cancelled) return;
      target.width = width;
      target.height = height;
      const context = target.getContext("2d");
      if (!context) throw new Error("Canvas rendering is unavailable.");
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);
      context.fillStyle = ink;
      context.font = fontRule;
      context.textAlign = "center";
      context.textBaseline = "middle";
      chars.forEach((character, index) => {
        const x = (index % count) * cell + cell / 2;
        const y = Math.floor(index / count) * cell + cell / 2;
        context.fillText(character, x, y, cell);
      });
      target.toBlob((blob) => {
        if (!cancelled) setResult({ key, blob: blob ?? undefined, error: blob ? undefined : "PNG encoding returned an empty result.", fallback });
      }, "image/png");
    }

    void render(canvas).catch(() => {
      if (!cancelled) setResult({ key, error: "The glyph sheet could not be rendered. Try a smaller canvas." });
    });
    return () => { cancelled = true; };
  }, [background, cell, chars, count, font, height, ink, issue, key, px, width]);

  function download() {
    if (!current?.blob) return;
    const href = URL.createObjectURL(current.blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "glyph-sheet.png";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return (
    <CalcLayout>
      <Panel>
        <PanelTitle>Export</PanelTitle>
        <Sel name="font" label="Face" value={fontName} onChange={setFontName} options={FONTS.map((face) => ({ value: face.name, label: face.name }))} />
        <div className="mt-3 space-y-3">
          <TextInput name="glyphs" label="Characters to export" value={glyphs} onChange={setGlyphs} />
          <SliderNum name="size" label="Glyph size" unit="px" value={size} onChange={setSize} min={16} max={320} step={4} />
          <SliderNum name="cols" label="Columns" value={columns} onChange={setColumns} min={1} max={12} step={1} />
          <SliderNum name="pad" label="Padding per cell" unit="px" value={padding} onChange={setPadding} min={0} max={80} step={2} />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">Background
              <input type="color" value={background} onChange={(event) => setBackground(event.target.value)} className="block h-9 w-full rounded-lg border border-border" />
            </label>
            <label className="text-sm">Ink
              <input type="color" value={ink} onChange={(event) => setInk(event.target.value)} className="block h-9 w-full rounded-lg border border-border" />
            </label>
          </div>
        </div>
        <div className="mt-4">
          <Btn onClick={download} disabled={!!issue || !current?.blob} testid="download-png">Download PNG</Btn>
        </div>
        <ResBox>
          <Res name="glyphs" label="Unique code points" value={String(chars.length)} />
          <Res name="canvas" label="Canvas size" value={issue ? "—" : `${width} × ${height}px`} />
          <Res name="bytes" label="PNG size" value={current?.blob ? `${fmtTrim(current.blob.size / 1024, 1)} KiB` : "—"} />
        </ResBox>
      </Panel>
      <Panel>
        <PanelTitle>Canvas</PanelTitle>
        {issue || current?.error ? <InputMessage>{issue || current?.error}</InputMessage> : (
          <>
            {!current && <InputMessage>Preparing the glyph sheet…</InputMessage>}
            {current?.fallback && <InputMessage>The selected webfont was unavailable for this sample. The sheet uses your browser’s fallback.</InputMessage>}
            <canvas ref={canvasRef} hidden={!current?.blob} className="h-auto max-w-full" data-testid="glyph-canvas" aria-label="Glyph sheet preview" />
          </>
        )}
      </Panel>
    </CalcLayout>
  );
}
