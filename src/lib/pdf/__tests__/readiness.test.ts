import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, PDFName, PDFRef } from "pdf-lib";
import { prepareSvg, decodeSvg, renderSvgPng, svgToPdf, type ImagePlatform } from "../svg";
import { loadValidatedPdf } from "../validation";
import { processFiles } from "../pdf-tools";
import { pdfPreviewUrl, safeDownloadName, savePdfResult } from "../download";
import { PDFJS_ASSET_ROOT, PDFJS_DOCUMENT_OPTIONS, configurePdfjs } from "../pdfjs-runtime";

const require = createRequire(import.meta.url);
const nativeCanvas = require("@napi-rs/canvas");
Object.assign(globalThis, { DOMMatrix: nativeCanvas.DOMMatrix, Path2D: nativeCanvas.Path2D, ImageData: nativeCanvas.ImageData });
const svg = (attrs: string, body = '<rect width="100%" height="100%" fill="red"/>') => `<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`;
for (const [attrs, width, height] of [['width="100" height="50"', 100, 50], ['viewBox="0 0 100 50"', 100, 50], ['width="200" viewBox="0 0 100 50"', 200, 100], ['height="25" viewBox="0 0 100 50"', 50, 25], ['width="100%" height="100%" viewBox="0 0 100 50"', 100, 50], ['width="1in" height="72pt"', 96, 96]] as const) {
  test(`SVG dimensions: ${attrs}`, () => { const p = prepareSvg(svg(attrs)); assert.equal(p.width, width); assert.equal(p.height, height); assert(p.svg.includes(`width="${width}"`)); });
}
for (const attrs of ['', 'width="100"', 'width="0" height="50"', 'width="-1" height="50"', 'viewBox="0 0 100 0"', 'width="100%" height="100%"', 'width="10000" height="100"', 'width="5000" height="5000"']) test(`SVG rejects ambiguous/unsafe allocation: ${attrs}`, () => assert.throws(() => prepareSvg(svg(attrs)), /width|height|pixels|dimensions|viewBox|size/i));
for (const body of ['<image href="https://example.invalid/p.png"/>', '<image href="relative.png"/>', '<use href="file.svg#x"/>', '<style>@import "font.css";</style>', '<style>text{font-family:test}@font-face{src:url(font.woff)}</style>', '<path style="fill:url(https://example.invalid/p)"/>', '<script>alert(1)</script>', '<foreignObject/>', '<rect onload="alert(1)"/>']) test(`SVG rejects external/active resource ${body.slice(0, 35)}`, () => assert.throws(() => prepareSvg(svg('width="10" height="10"', body)), /external|scripts|event|styles|resource/i));
test("SVG accepts internal references and Unicode text without fetching resources", () => {
  const p = prepareSvg(svg('viewBox="0 0 100 50"', '<defs><linearGradient id="g"/></defs><rect fill="url(#g)"/><text>Привет 你好 &amp; café C:\\notes</text>'));
  assert(p.svg.includes("Привет 你好")); assert(p.svg.includes("url(#g)")); assert(p.svg.includes("&amp; café"));
});
test("SVG paint, filter and cursor attributes cannot bypass external-resource rejection", () => {
  for (const css of ['@IMPORT "https://example.invalid/style.css";', '@FONT-FACE { font-family:test; src:local(test); }'])
    assert.throws(() => prepareSvg(svg('width="10" height="10"', `<style>${css}</style>`)), /External SVG/);
  for (const attribute of ["fill", "stroke", "filter", "clip-path", "cursor"])
    assert.throws(() => prepareSvg(svg('width="10" height="10"', `<rect ${attribute}="url(https://example.invalid/art#p)"/>`)), /External SVG/);
  assert.doesNotThrow(() => prepareSvg(svg('width="10" height="10"', '<rect fill="url(#local)"/>')));
});
test("SVG Unicode decoding follows UTF-8, UTF-16 BOMs and declared source encoding", () => {
  const text = svg('width="100" height="50"', '<text>Привет café</text>');
  assert(decodeSvg(new TextEncoder().encode(text)).includes("Привет café"));
  assert(decodeSvg(Buffer.concat([Buffer.from([255, 254]), Buffer.from(text, "utf16le")])).includes("Привет café"));
  const legacy = '<?xml version="1.0" encoding="ISO-8859-1"?>' + svg('width="100" height="50"', '<text>café</text>');
  const prepared = prepareSvg(decodeSvg(Buffer.from(legacy, "latin1"))); assert(prepared.svg.includes("café")); assert(!prepared.svg.includes("ISO-8859-1"));
  assert.throws(() => decodeSvg(new Uint8Array([255, 100])), /text encoding/);
});
test("UTF-16 SVG reaches the rendering boundary through the public dispatcher", async () => {
  const bytes = Buffer.concat([Buffer.from([255, 254]), Buffer.from(svg('width="100" height="50"', '<text>Привет</text>'), "utf16le")]);
  // Node has no browser Image constructor. Reaching that boundary demonstrates
  // that the public preflight used the same decoder instead of File.text().
  await assert.rejects(() => processFiles("svg-to-pdf", [new File([bytes], "unicode.svg", { type: "image/svg+xml" })]), e => e instanceof ReferenceError && /Image/.test(e.message));
});
test("SVG malformed XML, declarations, and oversized text are rejected before image loading", () => {
  assert.throws(() => prepareSvg("<svg/>"), /width and height|viewBox/);
  assert.throws(() => prepareSvg('<svg width="10" height="10">'), /well-formed/);
  assert.throws(() => prepareSvg('<!DOCTYPE svg><svg width="10" height="10"/>'), /document types/);
  assert.throws(() => prepareSvg(svg('width="10" height="10"', 'x'.repeat(5 * 1024 * 1024))), /5 MiB/);
});

function platform(mode: "load" | "error" | "timeout" | "null-blob") {
  const events: string[] = []; let timeout: (() => void) | undefined;
  const image: any = { naturalWidth: 100, naturalHeight: 50, onload: null, onerror: null, set src(value: string) { if (value) queueMicrotask(() => mode === "error" ? this.onerror?.() : mode === "timeout" ? timeout?.() : this.onload?.()); } };
  const canvas: any = { width: 0, height: 0, getContext: () => ({ drawImage: () => events.push("draw") }), toBlob: (fn: (v: Blob | null) => void) => fn(mode === "null-blob" ? null : new Blob([new Uint8Array([1, 2, 3])])) };
  const io: ImagePlatform = { createURL: () => { events.push("create"); return "blob:test"; }, revokeURL: url => events.push(`revoke:${url}`), image: () => image, canvas: () => canvas, schedule: fn => { timeout = fn; return 42 as any; }, cancel: () => events.push("cancel") };
  return { io, events, canvas, image };
}
for (const mode of ["load", "error", "timeout", "null-blob"] as const) test(`SVG image lifecycle: ${mode} always clears handlers, canvas and object URL`, async () => {
  const p = platform(mode), prepared = prepareSvg(svg('width="100" height="50"'));
  if (mode === "load") assert.deepEqual(await renderSvgPng(prepared, p.io), new Uint8Array([1, 2, 3]));
  else await assert.rejects(() => renderSvgPng(prepared, p.io), /decoded|timed out|encoded/);
  assert.equal(p.events.filter(x => x === "revoke:blob:test").length, 1); assert(p.events.includes("cancel")); assert.equal(p.image.onload, null); assert.equal(p.image.onerror, null); assert.equal(p.canvas.width, 0); assert.equal(p.canvas.height, 0);
});
test("SVG conversion's real size/preparation/PDF path with a native Node SVG renderer", async () => {
  const canvas = require("@napi-rs/canvas");
  const bytes = await svgToPdf(new File([svg('viewBox="0 0 100 50"')], "art.svg", { type: "image/svg+xml" }), async p => {
    const image = await canvas.loadImage(Buffer.from(p.svg)); const out = canvas.createCanvas(p.width, p.height); out.getContext("2d").drawImage(image, 0, 0); const pixel = out.getContext("2d").getImageData(5, 5, 1, 1).data; assert.deepEqual(Array.from(pixel), [255, 0, 0, 255]); return out.toBuffer("image/png");
  });
  const doc = await loadValidatedPdf(bytes); assert.deepEqual(doc.getPage(0).getSize(), { width: 100, height: 50 });
});

test("normal PDFs allow trailing bytes and harmless optional null references", async () => {
  const d = await PDFDocument.create(); d.addPage().drawText("KEEP"); d.catalog.set(PDFName.of("UnusedOptionalEntry"), PDFRef.of(9999));
  const bytes = await d.save(); const suffix = new TextEncoder().encode("\0TRAILING_BYTES".repeat(200));
  const combined = new Uint8Array(bytes.length + suffix.length); combined.set(bytes); combined.set(suffix, bytes.length);
  const loaded = await loadValidatedPdf(combined); assert.equal(loaded.getPageCount(), 1); assert.equal((await loadValidatedPdf(await loaded.save())).getPageCount(), 1);
});
test("incremental saves select the current trailer and new document information", async () => {
  const d = await PDFDocument.create(); d.addPage().drawText("UNCHANGED PAGE"); const bytes = await d.save({ useObjectStreams: false });
  const text = new TextDecoder().decode(bytes); const previous = Number(text.match(/startxref\s+(\d+)/)![1]); const root = d.context.trailerInfo.Root;
  const object = '\n1000 0 obj\n<< /Title (Incremental title) >>\nendobj\n';
  const offset = bytes.length + 1, xref = bytes.length + new TextEncoder().encode(object).length;
  const tail = `xref\n1000 1\n${String(offset).padStart(10, '0')} 00000 n \ntrailer\n<< /Size 1001 /Root ${root} /Info 1000 0 R /Prev ${previous} >>\nstartxref\n${xref}\n%%EOF\n`;
  const append = new TextEncoder().encode(object + tail), combined = new Uint8Array(bytes.length + append.length); combined.set(bytes); combined.set(append, bytes.length);
  const loaded = await loadValidatedPdf(combined); assert.equal(loaded.getPageCount(), 1); assert.equal(loaded.getTitle(), "Incremental title");
});
test("required broken page-tree references still reject", async () => {
  const d = await PDFDocument.create(); d.addPage(); d.catalog.Pages().set(PDFName.of("Kids"), d.context.obj([PDFRef.of(9000)]));
  const bytes = await d.save({ addDefaultPage: false });
  await assert.rejects(() => loadValidatedPdf(bytes), /damaged|invalid|no pages/);
});

test("download names, save failures and preview ownership", () => {
  assert.equal(safeDownloadName("../nested\\report.pdf"), "report.pdf"); assert.equal(safeDownloadName("\0.pdf"), "_.pdf");
  let filename = ""; savePdfResult({ data: new Uint8Array([1]), type: "application/pdf", filename: "correct.pdf" }, "fallback.pdf", (_b, name) => { filename = name; }); assert.equal(filename, "correct.pdf");
  assert.throws(() => savePdfResult({ type: "application/pdf" }, "fallback.pdf", () => {}), /no completed file/);
  assert.throws(() => savePdfResult({ type: "application/pdf", data: new Uint8Array([1]) }, "a.pdf", () => { throw Error("denied"); }), /could not start the download/);
  const calls: string[] = []; const p = pdfPreviewUrl(new Uint8Array([1]), { createObjectURL: () => "blob:owned", revokeObjectURL: (s: string) => calls.push(s) } as any); assert.equal(p.url, "blob:owned"); p.dispose(); p.dispose(); assert.deepEqual(calls, ["blob:owned"]);
});
test("same-origin PDF.js worker/fonts/cMaps match the installed version and are readable", async () => {
  const installed = path.dirname(require.resolve("pdfjs-dist/package.json")); const own = path.join("public", PDFJS_ASSET_ROOT);
  assert.equal(require("pdfjs-dist/package.json").version, "4.10.38");
  for (const file of ["pdf.worker.min.mjs", "standard_fonts/LiberationSans-Regular.ttf", "cmaps/UniJIS-UTF16-H.bcmap"]) assert(fs.readFileSync(path.join(own, file)).length > 100);
  const pdfjs = await import("pdfjs-dist"); const workerModule = "pdfjs-dist/build/pdf.worker.mjs"; (globalThis as any).pdfjsWorker = await import(workerModule);
  const runtime = configurePdfjs(pdfjs); assert.equal(pdfjs.GlobalWorkerOptions.workerSrc, `${PDFJS_ASSET_ROOT}/pdf.worker.min.mjs`); assert(PDFJS_DOCUMENT_OPTIONS.cMapPacked);
  const d = await PDFDocument.create(); d.addPage().drawText("SELF HOSTED FONT");
  const loaded = await runtime.getDocument({ data: await d.save(), standardFontDataUrl: path.resolve(own, "standard_fonts") + path.sep, cMapUrl: path.resolve(own, "cmaps") + path.sep }).promise;
  assert((await (await loaded.getPage(1)).getTextContent()).items.some((v: any) => v.str === "SELF HOSTED FONT")); await loaded.destroy();
  assert(fs.existsSync(path.join(installed, "cmaps/UniJIS-UTF16-H.bcmap")));
});
test("in-tool processing errors carry the no-ads marker; preview URLs are not created during render", () => {
  const source = fs.readFileSync("src/domains/pdf/components/tool/ToolWorkArea.tsx", "utf8");
  assert.match(source, /\{error && \(\s*<div[^>]+data-no-ads="true"/); assert(!source.includes("src={URL.createObjectURL"));
});
