import test, { before } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PDFDocument, StandardFonts, PDFName, PDFString, degrees, rgb } from "pdf-lib";
import JSZip from "jszip";
import { PDF_LIVE_SLUGS } from "@/domains/pdf/allowlist";
import { pdfFileSelectionError } from "@/domains/pdf/file-selection";
import PdfFeatureWarning from "@/domains/pdf/components/tool/PdfFeatureWarning";
import ResizePagesOptions from "@/domains/pdf/components/tool-options/ResizePagesOptions";
import { processFiles, validateProcessResult, type ToolOptions } from "../pdf-tools";
import { loadValidatedPdf, EMPTY_FILE_MESSAGE, EMPTY_PDF_MESSAGE, ENCRYPTED_PDF_MESSAGE, INVALID_PDF_MESSAGE, FONT_LIMIT_MESSAGE } from "../validation";

// Node-only execution of the real PDF engines. No browser, HTTP or CDN access.
const require = createRequire(import.meta.url);
const canvas: typeof import("@napi-rs/canvas") = require("@napi-rs/canvas");
let pdfjs: typeof import("pdfjs-dist");
let mixed: Uint8Array, secondary: Uint8Array, empty: Uint8Array, encrypted: Uint8Array, png: Uint8Array, jpeg: Uint8Array;
const asFile = (bytes: Uint8Array, name = "fixture.pdf", type = "application/pdf") => new File([bytes as BlobPart], name, { type });
const buffer = (bytes: Uint8Array) => bytes.slice().buffer;
const approx = (actual: number, expected: number, epsilon = 0.02) => assert(Math.abs(actual - expected) < epsilon, `${actual} != ${expected}`);

before(async () => {
  Object.assign(globalThis, { React, DOMMatrix: canvas.DOMMatrix, Path2D: canvas.Path2D, ImageData: canvas.ImageData });
  const workerModule = "pdfjs-dist/build/pdf.worker.mjs";
  (globalThis as any).pdfjsWorker = await import(workerModule);
  pdfjs = await import("pdfjs-dist");
  (globalThis as any).document = { createElement(tag: string) {
    assert.equal(tag, "canvas");
    const c: any = canvas.createCanvas(1, 1);
    c.toBlob = (callback: (blob: Blob) => void, mime: string) => callback(new Blob([c.toBuffer(mime || "image/png")]));
    return c;
  } };
  globalThis.fetch = async () => { throw new Error("Network is disabled in PDF engine tests"); };
  const color = canvas.createCanvas(20, 30); color.getContext("2d").fillStyle = "#ff0000"; color.getContext("2d").fillRect(0, 0, 20, 30);
  png = color.toBuffer("image/png");
  const color2 = canvas.createCanvas(40, 10); color2.getContext("2d").fillStyle = "#0000ff"; color2.getContext("2d").fillRect(0, 0, 40, 10);
  jpeg = color2.toBuffer("image/jpeg");
  const doc = await PDFDocument.create();
  for (let i = 0; i < 5; i++) {
    const p = doc.addPage(i % 2 ? [400, 600] : [612, 792]);
    p.drawText(`PAGE_${i + 1} <tag> & sample`, { x: 40, y: 80, size: 12 });
    p.drawRectangle({ x: 20, y: 30, width: 10, height: 20, color: rgb(0, 0, 0) });
    if (i === 2) p.setRotation(degrees(90));
  }
  const field = doc.getForm().createTextField("name"); field.setText("KNOWN_VALUE"); field.addToPage(doc.getPage(0), { x: 50, y: 150, width: 150, height: 24 });
  const note = doc.context.register(doc.context.obj({ Type: "Annot", Subtype: "Text", Rect: [10, 10, 20, 20], Contents: PDFString.of("KEEP_NOTE"), P: doc.getPage(0).ref }));
  doc.getPage(0).node.addAnnot(note);
  doc.setTitle("Original title"); doc.setAuthor("Original author"); doc.setSubject("Original subject"); doc.setKeywords(["one", "two"]); doc.setCreator("Original creator"); doc.setProducer("Original producer");
  doc.setCreationDate(new Date("2020-01-02T03:04:05Z")); doc.setModificationDate(new Date("2020-02-03T04:05:06Z"));
  mixed = await doc.save();
  const second = await PDFDocument.create(); second.addPage([300, 500]).drawText("SOURCE_1"); second.addPage([500, 300]).drawText("SOURCE_2"); secondary = await second.save();
  empty = await (await PDFDocument.create()).save({ addDefaultPage: false });
  const mu = require("muhammara"); const stream = new mu.PDFWStreamForBuffer();
  const writer = mu.createWriter(stream, { userPassword: "fixture-password", ownerPassword: "fixture-owner" }); writer.writePage(writer.createPage(0, 0, 300, 400)); writer.end(); encrypted = new Uint8Array(stream.buffer);
});

async function parsed(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const pdf = await pdfjs.getDocument({ data: bytes.slice(), standardFontDataUrl: require("node:path").dirname(require.resolve("pdfjs-dist/package.json")) + "/standard_fonts/" }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i), text = await page.getTextContent();
    pages.push({ items: text.items.filter((item): item is import("pdfjs-dist/types/src/display/api").TextItem => "str" in item), text: text.items.filter((item: any) => "str" in item).map((item: any) => item.str).join(" "), viewport: page.getViewport({ scale: 1 }) });
  }
  await pdf.destroy();
  return { doc, pages };
}
async function run(slug: string, options: ToolOptions = {}, bytes = mixed) {
  const r = await processFiles(slug, [asFile(bytes)], options);
  assert(r.data?.length);
  return r;
}
async function pdf(slug: string, options: ToolOptions = {}, bytes = mixed) { return parsed((await run(slug, options, bytes)).data!); }
const labels = (pages: { text: string }[]) => pages.map(p => p.text.match(/PAGE_\d|SOURCE_\d/g) ?? []);

for (const slug of PDF_LIVE_SLUGS) {
  test(`${slug}: rejects missing, empty, zero-page, encrypted and corrupt input clearly`, async () => {
    await assert.rejects(() => processFiles(slug, []), /No file selected/);
    const image = slug === "image-to-pdf" || slug === "svg-to-pdf";
    for (const [bytes, message] of [[new Uint8Array(), EMPTY_FILE_MESSAGE], [empty, EMPTY_PDF_MESSAGE], [encrypted, ENCRYPTED_PDF_MESSAGE], [new TextEncoder().encode("%PDF-1.7\ncorrupt"), INVALID_PDF_MESSAGE]] as const) {
      await assert.rejects(() => processFiles(slug, [asFile(bytes)]), error => error instanceof Error && error.message === message, `${slug}: ${message}`);
    }
    if (slug !== "image-to-pdf") await assert.rejects(() => processFiles(slug, [asFile(mixed), asFile(mixed)]), /one main file/);
    if (image) await assert.rejects(() => processFiles(slug, [asFile(new TextEncoder().encode("not an image"), "bad.png", "image/png")]), /valid .*image/);
  });
}

test("output boundary refuses empty, corrupt, encrypted and zero-page PDFs and bad PDF ZIP members", async () => {
  for (const bytes of [new Uint8Array(), empty, encrypted, new TextEncoder().encode("%PDF-1.7\nbroken")]) await assert.rejects(() => validateProcessResult({ type: "application/pdf", data: bytes }));
  const zip = new JSZip(); zip.file("bad.pdf", encrypted);
  const bytes = await zip.generateAsync({ type: "uint8array" });
  await assert.rejects(() => validateProcessResult({ type: "application/zip", data: bytes }));
});

for (const slug of ["insert-pdf-at", "replace-page"]) test(`${slug}: secondary PDF has the same validation`, async () => {
  for (const bytes of [new Uint8Array(), empty, encrypted, new TextEncoder().encode("%PDF-1.7\nbad")]) await assert.rejects(() => run(slug, { [slug === "insert-pdf-at" ? "insertPdf" : "sourcePdf"]: buffer(bytes) }), /empty|no pages|Encrypted|damaged/);
});

test("extract-pages: exact order, deduplication, sizes and existing rotation", async () => {
  const p = await pdf("extract-pages", { pagesToKeep: "5, 2-3, 2" });
  assert.deepEqual(labels(p.pages), [["PAGE_2"], ["PAGE_3"], ["PAGE_5"]]);
  assert.deepEqual(p.doc.getPages().map(p => [p.getWidth(), p.getHeight(), p.getRotation().angle]), [[400, 600, 0], [612, 792, 90], [612, 792, 0]]);
  await assert.rejects(() => run("extract-pages", { pagesToKeep: "0,6" }), /valid page range/);
});
for (const n of [1, 2, 5, 8]) test(`split-every-n: ${n} page parts contain the exact expected sequence`, async () => {
  const zip = await JSZip.loadAsync((await run("split-every-n", { n })).data!);
  const out = []; for (const member of Object.values(zip.files)) out.push(await parsed(await member.async("uint8array")));
  assert.deepEqual(out.map(x => x.pages.length), n === 1 ? [1, 1, 1, 1, 1] : n === 2 ? [2, 2, 1] : [5]);
  assert.deepEqual(out.flatMap(x => labels(x.pages)), [1, 2, 3, 4, 5].map(i => [`PAGE_${i}`]));
});
test("split-odd-even: exact members and odd/even page contents", async () => {
  const zip = await JSZip.loadAsync((await run("split-odd-even")).data!);
  assert.deepEqual(Object.keys(zip.files), ["odd.pdf", "even.pdf"]);
  assert.deepEqual(labels((await parsed(await zip.file("odd.pdf")!.async("uint8array"))).pages), [["PAGE_1"], ["PAGE_3"], ["PAGE_5"]]);
  assert.deepEqual(labels((await parsed(await zip.file("even.pdf")!.async("uint8array"))).pages), [["PAGE_2"], ["PAGE_4"]]);
});
for (const atPage of [1, 3, 6]) test(`insert-pdf-at: insertion at ${atPage} preserves exact sequence`, async () => {
  const p = await pdf("insert-pdf-at", { insertPdf: buffer(secondary), atPage });
  const expected = [1, 2, 3, 4, 5].map(i => [`PAGE_${i}`]); expected.splice(atPage - 1, 0, ["SOURCE_1"], ["SOURCE_2"]);
  assert.deepEqual(labels(p.pages), expected);
});
test("replace-page: selected source and target pages", async () => { const p = await pdf("replace-page", { sourcePdf: buffer(secondary), targetPage: 2, sourcePage: 2 }); assert.deepEqual(labels(p.pages), [["PAGE_1"], ["SOURCE_2"], ["PAGE_3"], ["PAGE_4"], ["PAGE_5"]]); });
for (const position of [0, 2, 5]) test(`insert-blank-pages: ${position}, two blank pages with inherited geometry`, async () => {
  const p = await pdf("insert-blank-pages", { blankPosition: position, blankCount: 2 });
  const expected = [1, 2, 3, 4, 5].map(i => [`PAGE_${i}`]); expected.splice(position, 0, [], []); assert.deepEqual(labels(p.pages), expected);
  const source = (await PDFDocument.load(mixed)).getPage(Math.max(0, position - 1));
  assert.deepEqual(p.doc.getPage(position).getSize(), source.getSize()); assert.equal(p.doc.getPage(position).getRotation().angle, source.getRotation().angle);
});

for (const margin of [0, 15, 0.5]) test(`add-margin: ${margin} points changes dimensions and content coordinates exactly`, async () => {
  const p = await pdf("add-margin", { margin }); const item = p.pages[0].items.find(i => i.str.includes("PAGE_1"))!;
  approx(p.doc.getPage(0).getWidth(), 612 + 2 * margin); approx(p.doc.getPage(0).getHeight(), 792 + 2 * margin);
  approx(item.transform[4], 40 + margin); approx(item.transform[5], 80 + margin); assert.equal(p.doc.getForm().getTextField("name").getText(), "KNOWN_VALUE");
});
for (const bad of [-1, NaN, Infinity, "0"] as const) test(`add-margin: rejects ${String(bad)}`, async () => { await assert.rejects(() => run("add-margin", { margin: bad as number }), /must be a number/); });
test("crop-pages: offsets the existing crop, not the media origin, and keeps content", async () => {
  const d = await PDFDocument.load(mixed); d.getPage(0).setCropBox(10, 20, 500, 600);
  const p = await pdf("crop-pages", { cropMargins: { left: 30, right: 40, top: 10, bottom: 20 } }, await d.save());
  assert.deepEqual(p.doc.getPage(0).getCropBox(), { x: 40, y: 40, width: 430, height: 570 }); assert(p.pages[0].text.includes("PAGE_1")); assert.equal(p.doc.getForm().getFields().length, 1);
});
for (const cropMargins of [{ left: 612, right: 0, top: 0, bottom: 0 }, { left: 200, right: 201, top: 0, bottom: 0 }, { left: 0, right: 0, top: 800, bottom: 0 }, { left: -1, right: 0, top: 0, bottom: 0 }, { left: NaN, right: 0, top: 0, bottom: 0 }]) test(`crop-pages: rejects invalid crop ${JSON.stringify(cropMargins)}`, async () => { await assert.rejects(() => run("crop-pages", { cropMargins }), /margin|positive page area/); });

test("background-color: rotation, crop, fields, widgets, notes, metadata and text survive", async () => {
  const before = await PDFDocument.load(mixed); const p = await pdf("background-color", { backgroundColor: "#00ff00" });
  assert.deepEqual(labels(p.pages), [1, 2, 3, 4, 5].map(i => [`PAGE_${i}`]));
  assert.deepEqual(p.doc.getPages().map(p => [p.getSize(), p.getRotation().angle, p.getCropBox()]), before.getPages().map(p => [p.getSize(), p.getRotation().angle, p.getCropBox()]));
  assert.equal(p.doc.getForm().getTextField("name").getText(), "KNOWN_VALUE"); assert.equal(p.doc.getPage(0).node.Annots()!.size(), 2); assert.equal(p.doc.getTitle(), "Original title");
  const note = p.doc.context.lookup(p.doc.getPage(0).node.Annots()!.get(1)) as import("pdf-lib").PDFDict; assert.equal((note.get(PDFName.of("Contents")) as PDFString).decodeText(), "KEEP_NOTE");
  const rendered = await raster((await run("background-color", { backgroundColor: "#00ff00" })).data!);
  assert.deepEqual(Array.from(rendered.getContext("2d").getImageData(5, 5, 1, 1).data), [0, 255, 0, 255]);
  const pixel = rendered.getContext("2d").getImageData(25, 792 - 40, 1, 1).data; assert(pixel[0] < 10 && pixel[1] < 10 && pixel[2] < 10, "original black rectangle remains above background");
});
async function raster(bytes: Uint8Array, pageNumber = 1) {
  const p = await pdfjs.getDocument({ data: bytes.slice() }).promise; const page = await p.getPage(pageNumber); const viewport = page.getViewport({ scale: 1 }); const c = canvas.createCanvas(viewport.width, viewport.height);
  await page.render({ canvasContext: c.getContext("2d") as any, viewport }).promise; await p.destroy(); return c;
}

for (const slug of ["add-text", "add-watermark", "add-stamps", "add-initials", "headers-footers"]) test(`${slug}: unsupported text gives a plain font-limit message`, async () => {
  for (const text of ["Привет", "你好", "😀", "Ελληνικά"]) await assert.rejects(() => run(slug, { addTextContent: text, watermarkText: text, initials: text, headerText: text }), e => e instanceof Error && e.message === FONT_LIMIT_MESSAGE);
  const p = await pdf(slug, { addTextContent: "Café", watermarkText: "Café", initials: "AB", headerText: "Café" }); assert(p.pages.some(p => p.text.includes(slug === "add-stamps" ? "CAFÉ" : slug === "add-initials" ? "AB" : "Café")));
});
test("add-text: explicit zero coordinates and font size reach the first page", async () => {
  const p = await pdf("add-text", { addTextContent: "PLACED", addTextX: 0, addTextY: 0, addTextSize: 20, addTextColor: "#ff0000" });
  const item = p.pages[0].items.find(i => i.str === "PLACED")!; approx(item.transform[4], 0); approx(item.transform[5], 0); approx(item.height, 20); assert(!p.pages[1].text.includes("PLACED"));
});
test("add-initials: selected page and explicit zero coordinates", async () => { const p = await pdf("add-initials", { initials: "ZX", initialsPage: 2, initialsX: 0, initialsY: 0 }); assert(!p.pages[0].text.includes("ZX")); const item = p.pages[1].items.find(i => i.str === "ZX")!; approx(item.transform[4], 0); approx(item.transform[5], 0); });
test("headers-footers: both values appear on every page at expected y positions", async () => { const p = await pdf("headers-footers", { headerText: "HEADER", footerText: "FOOTER" }); for (const [i, page] of p.pages.entries()) { approx(page.items.find(x => x.str === "HEADER")!.transform[5], p.doc.getPage(i).getHeight() - 28); approx(page.items.find(x => x.str === "FOOTER")!.transform[5], 18); } });
test("add-stamps: uppercase stamp on first page only", async () => { const p = await pdf("add-stamps", { addTextContent: "reviewed" }); assert(p.pages[0].text.includes("REVIEWED")); assert(p.pages.slice(1).every(p => !p.text.includes("REVIEWED"))); });

for (const position of ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"] as const) test(`add-page-numbers: ${position} has known coordinates and sequence`, async () => {
  const p = await pdf("add-page-numbers", { pageNumberPosition: position, pageNumberStart: 7 });
  const font = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica); const tw = font.widthOfTextAtSize("7", 11); const item = p.pages[0].items.find(i => i.str === "7")!;
  approx(item.transform[4], position.endsWith("left") ? 30 : position.endsWith("right") ? 612 - 30 - tw : (612 - tw) / 2); approx(item.transform[5], position.startsWith("top") ? 751 : 30); assert(p.pages[4].items.some(i => i.str === "11"));
});
for (const [format, expected] of [["roman", "vii"], ["alpha", "g"], ["decimal", "7"]] as const) test(`add-page-numbers: ${format}`, async () => { assert((await pdf("add-page-numbers", { pageNumberStart: 7, pageNumberFormat: format })).pages[0].items.some(i => i.str === expected)); });

for (const scale of [10, 50, 100, 200]) test(`scale-content: ${scale}% retains page size and centres exact coordinates`, async () => {
  const d = await PDFDocument.create(); d.addPage([612, 792]).drawText("CENTRED", { x: 280, y: 380, size: 12 });
  const p = await pdf("scale-content", { scale }, await d.save()); const item = p.pages[0].items.find(i => i.str === "CENTRED")!, factor = scale / 100;
  assert.deepEqual(p.doc.getPage(0).getSize(), { width: 612, height: 792 }); approx(item.transform[4], 306 + (280 - 306) * factor); approx(item.transform[5], 396 + (380 - 396) * factor); approx(item.transform[0], 12 * factor);
});
for (const [pageSize, width, height] of [["letter", 612, 792], ["a4", 595.28, 841.89], ["legal", 612, 1008], ["a3", 841.89, 1190.55], ["a5", 419.53, 595.28]] as const) test(`uniform-page-size: ${pageSize} centres without scaling and honours existing rotation`, async () => {
  const d = await PDFDocument.create(); for (let i = 0; i < 3; i++) { const page = d.addPage([612, 792]); page.drawText("CENTRED", { x: 280, y: 380, size: 12 }); if (i === 2) page.setRotation(degrees(90)); }
  const p = await pdf("uniform-page-size", { pageSize }, await d.save()); const item = p.pages[0].items.find(i => i.str === "CENTRED")!;
  approx(p.doc.getPage(0).getWidth(), width); approx(p.doc.getPage(0).getHeight(), height); approx(item.transform[4], 280 + (width - 612) / 2); approx(item.transform[5], 380 + (height - 792) / 2); approx(item.transform[0], 12); assert.equal(p.doc.getPage(2).getRotation().angle, 90); approx(p.doc.getPage(2).getWidth(), height);
});

for (const nup of [2, 4, 6, 9, 16]) test(`n-up-layout: ${nup} exact cell placement, rotation and sequence`, async () => {
  const p = await pdf("n-up-layout", { nup }); assert.equal(p.pages.length, Math.ceil(5 / nup)); assert.deepEqual(labels(p.pages).flat(), [1, 2, 3, 4, 5].map(i => `PAGE_${i}`));
  const [cols, rows] = ({ 2: [2, 1], 4: [2, 2], 6: [2, 3], 9: [3, 3], 16: [4, 4] } as Record<number, number[]>)[nup];
  for (let i = 0; i < 5; i++) { const item = p.pages[Math.floor(i / nup)].items.find(x => x.str.includes(`PAGE_${i + 1}`))!; const col = (i % nup) % cols, row = Math.floor((i % nup) / cols); assert(item.transform[4] >= col * 595.28 / cols && item.transform[4] <= (col + 1) * 595.28 / cols); assert(item.transform[5] >= 841.89 - (row + 1) * 841.89 / rows && item.transform[5] <= 841.89 - row * 841.89 / rows); if (i === 2) assert(item.transform[1] < 0, "90-degree clockwise input stays clockwise in the cell"); }
});
test("create-booklet: exact padded spreads, slot placement and rotated-page orientation", async () => {
  const p = await pdf("create-booklet"); assert.deepEqual(labels(p.pages), [["PAGE_1"], ["PAGE_2"], ["PAGE_3"], ["PAGE_4", "PAGE_5"]]);
  assert.deepEqual(p.doc.getPage(0).getSize(), { width: 1224, height: 792 }); assert(p.pages[0].items.find(i => i.str.includes("PAGE_1"))!.transform[4] > 612); assert(p.pages[1].items.find(i => i.str.includes("PAGE_2"))!.transform[4] < 612); assert(p.pages[2].items.find(i => i.str.includes("PAGE_3"))!.transform[1] < 0);
});
for (const angle of [-90, 0, 90, 180, 270]) test(`rotate-custom: quarter turn ${angle} and selective range`, async () => { const p = await pdf("rotate-custom", { rotateCustomAngle: angle, rotateCustomRange: "2,4" }); assert.deepEqual(p.doc.getPages().map(p => p.getRotation().angle), [0, angle, 90, angle, 0]); assert.deepEqual(labels(p.pages), [1, 2, 3, 4, 5].map(i => [`PAGE_${i}`])); });
for (const angle of [-45, 45, 135]) test(`rotate-custom: arbitrary ${angle} has correct bounds and clockwise orientation`, async () => {
  const p = await pdf("rotate-custom", { rotateCustomAngle: angle, rotateCustomRange: "1" }); const rad = angle * Math.PI / 180;
  approx(p.doc.getPage(0).getWidth(), Math.abs(612 * Math.cos(rad)) + Math.abs(792 * Math.sin(rad))); approx(p.doc.getPage(0).getHeight(), Math.abs(612 * Math.sin(rad)) + Math.abs(792 * Math.cos(rad)));
  const item = p.pages[0].items.find(i => i.str.includes("PAGE_1"))!; approx(Math.atan2(item.transform[1], item.transform[0]), -rad); assert.equal(p.doc.getPage(2).getRotation().angle, 90);
});

test("metadata-editor: all six fields and blank-preserves-current behavior", async () => {
  const options = { metaTitle: "New title", metaAuthor: "New author", metaSubject: "New subject", metaKeywords: "three, four", metaCreator: "New creator", metaProducer: "New producer" };
  const p = await pdf("metadata-editor", options); assert.deepEqual([p.doc.getTitle(), p.doc.getAuthor(), p.doc.getSubject(), p.doc.getKeywords(), p.doc.getCreator(), p.doc.getProducer()], Object.values(options));
  const blank = await pdf("metadata-editor", { metaTitle: "", metaAuthor: "  " }); assert.equal(blank.doc.getTitle(), "Original title"); assert.equal(blank.doc.getAuthor(), "Original author"); assert.equal(blank.doc.getForm().getTextField("name").getText(), "KNOWN_VALUE");
});
test("view-metadata: exact fields, dates and all page sizes", async () => { const info = JSON.parse(new TextDecoder().decode((await run("view-metadata")).data)); assert.equal(info.title, "Original title"); assert.equal(info.author, "Original author"); assert.equal(info.subject, "Original subject"); assert.equal(info.keywords, "one two"); assert.equal(info.creator, "Original creator"); assert.equal(info.producer, "Original producer"); assert.equal(info.creationDate, "D:20200102030405Z"); assert.equal(info.modificationDate, "D:20200203040506Z"); assert.equal(info.pageCount, 5); assert.equal(info.sizes.length, 5); });
test("remove-metadata: removes info and catalog/page XMP, retains text, fields and annotations", async () => {
  const d = await PDFDocument.load(mixed); const xmp = d.context.register(d.context.stream("<xmp>PRIVATE</xmp>", { Type: "Metadata", Subtype: "XML" })); d.catalog.set(PDFName.of("Metadata"), xmp); d.getPage(0).node.set(PDFName.of("Metadata"), xmp);
  const p = await pdf("remove-metadata", {}, await d.save()); assert(!p.doc.context.trailerInfo.Info); assert(!p.doc.catalog.has(PDFName.of("Metadata"))); assert(!p.doc.getPage(0).node.has(PDFName.of("Metadata"))); assert.equal(p.doc.getForm().getTextField("name").getText(), "KNOWN_VALUE"); assert.equal(p.doc.getPage(0).node.Annots()!.size(), 2); assert(p.pages[0].text.includes("PAGE_1"));
});
test("flatten-forms: text, checkbox, dropdown and radio values become visible content", async () => {
  const d = await PDFDocument.create(); const page = d.addPage(); const form = d.getForm(); const text = form.createTextField("text"); text.setText("FLATTEN_VALUE"); text.addToPage(page, { x: 20, y: 500, width: 200, height: 30 }); const check = form.createCheckBox("check"); check.addToPage(page, { x: 20, y: 400 }); check.check(); const drop = form.createDropdown("drop"); drop.addOptions(["CHOICE_A", "CHOICE_B"]); drop.select("CHOICE_B"); drop.addToPage(page, { x: 20, y: 300, width: 150, height: 30 }); const radio = form.createRadioGroup("radio"); radio.addOptionToPage("YES", page, { x: 20, y: 200 }); radio.select("YES");
  const p = await pdf("flatten-forms", {}, await d.save()); assert.equal(p.doc.getForm().getFields().length, 0); assert(p.pages[0].text.includes("FLATTEN_VALUE")); assert(p.pages[0].text.includes("CHOICE_B")); assert(!p.doc.getPage(0).node.Annots()?.size());
});
test("pdf-statistics: independently known text/font/image/annotation/field counts", async () => {
  const d = await PDFDocument.create(), page = d.addPage([400, 500]); const a = await d.embedFont(StandardFonts.Helvetica), b = await d.embedFont(StandardFonts.Courier); page.drawText("ABC", { font: a }); page.drawText("12345", { font: b, y: 50 }); const image = await d.embedPng(png); page.drawImage(image, { x: 10, y: 100, width: 20, height: 30 }); page.drawImage(image, { x: 50, y: 100, width: 20, height: 30 }); const f = d.getForm().createTextField("count"); f.addToPage(page, { x: 10, y: 200, width: 100, height: 20 }); const bytes = await d.save();
  const data = JSON.parse(new TextDecoder().decode((await run("pdf-statistics", {}, bytes)).data)); assert.equal(data.pageCount, 1); assert.equal(data.textCharacterCount, 8); assert.equal(data.fontCount, 2); assert.equal(data.imageCount, 2); assert.equal(data.formFieldCount, 1); assert.equal(data.annotationCount, 1); assert.equal(data.fileSizeBytes, bytes.length); assert.deepEqual(data.pageSize, { width: 400, height: 500 });
});

for (const slug of ["pdf-to-text", "pdf-to-markdown", "pdf-to-html"]) test(`${slug}: extracts exact markers and escapes HTML`, async () => { const text = new TextDecoder().decode((await run(slug)).data); for (let i = 1; i <= 5; i++) assert(text.includes(`PAGE_${i}`)); assert(text.includes(slug === "pdf-to-html" ? "&lt;tag&gt; &amp; sample" : "<tag> & sample")); });
test("image-to-pdf: JPG/PNG order, dimensions and decoded colors", async () => { const r = await processFiles("image-to-pdf", [asFile(png, "red.png", "image/png"), asFile(jpeg, "blue.jpg", "image/jpeg")]); const p = await parsed(r.data!); assert.deepEqual(p.doc.getPages().map(p => p.getSize()), [{ width: 20, height: 30 }, { width: 40, height: 10 }]); const red = (await raster(r.data!, 1)).getContext("2d").getImageData(5, 5, 1, 1).data; assert(red[0] > 240 && red[2] < 15); const blue = (await raster(r.data!, 2)).getContext("2d").getImageData(5, 5, 1, 1).data; assert(blue[2] > 240 && blue[0] < 15); });
test("pdf-to-png: every PNG opens, dimensions honour mixed sizes/rotation, content is painted", async () => { const zip = await JSZip.loadAsync((await run("pdf-to-png")).data!); assert.equal(Object.keys(zip.files).length, 5); const expected = [[1224, 1584], [800, 1200], [1584, 1224], [800, 1200], [1224, 1584]]; for (const [i, entry] of Object.values(zip.files).entries()) { const image = await canvas.loadImage(await entry.async("nodebuffer")); assert.deepEqual([image.width, image.height], expected[i]); const c = canvas.createCanvas(image.width, image.height); c.getContext("2d").drawImage(image, 0, 0); const bytes = c.getContext("2d").getImageData(0, 0, image.width, image.height).data; assert(bytes.some((v, j) => j % 4 !== 3 && v < 100), "non-white page content"); } });
test("svg-to-pdf: browser Image/canvas decode remains NOT VERIFIED", { skip: "Requires browser SVG image decoding; browser tests are prohibited" }, () => {});

test("Unicode source text survives extraction and ordinary transforms", async t => {
  const fontPath = ["C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"].find(existsSync); if (!fontPath) return t.skip("No local Unicode font fixture available");
  const fontkit = require("@pdf-lib/fontkit"), d = await PDFDocument.create(); d.registerFontkit(fontkit); const font = await d.embedFont(readFileSync(fontPath)); d.addPage().drawText("Привет мир", { font, x: 40, y: 300 }); const bytes = await d.save();
  for (const slug of ["pdf-to-text", "pdf-to-markdown", "pdf-to-html"]) assert(new TextDecoder().decode((await run(slug, {}, bytes)).data).includes("Привет"));
  for (const slug of ["add-margin", "uniform-page-size", "scale-content", "background-color", "remove-metadata", "flatten-forms"]) assert((await pdf(slug, {}, bytes)).pages[0].text.includes("Привет"));
});
test("public numeric boundaries reject zero where invalid, fractions and non-finite values", async () => {
  for (const [slug, options] of [["split-every-n", { n: 0 }], ["split-every-n", { n: 1.5 }], ["replace-page", { targetPage: 0, sourcePdf: buffer(secondary) }], ["replace-page", { sourcePage: 0, sourcePdf: buffer(secondary) }], ["insert-blank-pages", { blankCount: 0 }], ["insert-pdf-at", { atPage: 0, insertPdf: buffer(secondary) }], ["add-initials", { initialsPage: 0 }], ["add-text", { addTextSize: 0 }], ["scale-content", { scale: NaN }], ["rotate-custom", { rotateCustomAngle: Infinity }], ["add-page-numbers", { pageNumberStart: 0 }], ["n-up-layout", { nup: 0 }], ["n-up-layout", { nup: 3 }]] as [string, ToolOptions][]) await assert.rejects(() => run(slug, options));
});
test("single-file selection is rejected visibly as a whole; image batches remain allowed", () => {
  assert.match(pdfFileSelectionError(0, 2, false)!, /no new files were added/); assert.match(pdfFileSelectionError(1, 1, false)!, /one main file/); assert.equal(pdfFileSelectionError(0, 1, false), null); assert.equal(pdfFileSelectionError(1, 2, true), null);
});
test("every page-rebuilding tool has a rendered form-loss warning; preserving tools do not", () => {
  for (const slug of ["extract-pages", "split-every-n", "split-odd-even", "insert-pdf-at", "replace-page", "insert-blank-pages", "rotate-custom", "n-up-layout", "create-booklet"]) assert.match(renderToStaticMarkup(React.createElement(PdfFeatureWarning, { slug })), /does not retain interactive form fields/);
  for (const slug of ["background-color", "metadata-editor", "crop-pages"]) assert.equal(renderToStaticMarkup(React.createElement(PdfFeatureWarning, { slug })), "");
});

test("uniform-page-size panel describes resizing and centring without content scaling", () => {
  const html = renderToStaticMarkup(React.createElement(ResizePagesOptions, { onChange() {}, onProcess() {}, onReset() {}, processing: false }));
  assert.match(html, /centre the existing content without scaling it/); assert.match(html, /clipped on smaller pages/); assert(!html.includes("Scale all pages"));
});
test("cropped pages: numbers, headers, footers and watermark are placed inside the visible crop", async () => {
  const d = await PDFDocument.create(); d.addPage([612, 792]).setCropBox(50, 60, 300, 400); const bytes = await d.save();
  const numbered = await pdf("add-page-numbers", { pageNumberPosition: "bottom-left" }, bytes); const item = numbered.pages[0].items.find(i => i.str === "1")!; approx(item.transform[4], 80); approx(item.transform[5], 90);
  const header = await pdf("headers-footers", { headerText: "H", footerText: "F" }, bytes); approx(header.pages[0].items.find(i => i.str === "H")!.transform[5], 432); approx(header.pages[0].items.find(i => i.str === "F")!.transform[5], 78);
  const watermark = await pdf("add-watermark", { watermarkText: "MARK", watermarkAngle: 0 }, bytes); const mark = watermark.pages[0].items.find(i => i.str === "MARK")!; approx(mark.transform[4] + mark.width / 2, 200); approx(mark.transform[5], 260);
});
for (const opacity of [0, 0.5, 1]) test(`add-watermark: opacity ${opacity} is retained, including zero`, async () => {
  const p = await pdf("add-watermark", { watermarkText: "MARK", watermarkAngle: 30, watermarkOpacity: opacity }); const item = p.pages[0].items.find(i => i.str === "MARK")!; approx(Math.atan2(item.transform[1], item.transform[0]), Math.PI / 6);
  const states = p.doc.getPage(0).node.normalizedEntries().ExtGState;
  assert(states.values().some(v => { const state = p.doc.context.lookup(v) as import("pdf-lib").PDFDict; return String(state.get(PDFName.of("ca"))) === String(opacity); }));
});
test("truncated PDFs are rejected instead of being silently repaired", async () => { await assert.rejects(() => loadValidatedPdf(mixed.slice(0, mixed.length - 10)), e => e instanceof Error && e.message === INVALID_PDF_MESSAGE); });
test("flat form output keeps unrelated annotations and drops radio widget references", async () => {
  const p = await pdf("flatten-forms"); assert.equal(p.doc.getPage(0).node.Annots()?.size(), 1); assert.equal(p.doc.getForm().getFields().length, 0); assert(p.pages[0].text.includes("KNOWN_VALUE"));
});
