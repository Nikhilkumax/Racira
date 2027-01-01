import assert from "node:assert/strict";
import { after, test } from "node:test";
import { JSDOM } from "jsdom";
import React, { act } from "react";
import { renderToString } from "react-dom/server";
import { PDFDocument } from "pdf-lib";
import { PNG } from "pngjs";
import { CAD_ALLOWLIST } from "../../src/domains/cad/allowlist.ts";
import { EASY_TOOL_COMPONENTS } from "../../src/domains/cad/components/tools/easy/registry.tsx";
import { MEDIUM_TOOL_COMPONENTS } from "../../src/domains/cad/components/tools/medium/registry.tsx";
import { SketchTool } from "../../src/domains/cad/components/tools/sketch-tool.tsx";
import { exportDxf, exportSvg } from "../../src/domains/cad/lib/sketch-export.ts";
import { buildComparisonSvg, PAPER_SIZES } from "../../src/domains/cad/components/tools/easy/scale-paper-tool.tsx";
import { makeScaleBarPdf, renderBarSvg, renderBarDxf } from "../../src/domains/cad/components/tools/easy/scale-bar-tool.tsx";
import { DEFAULT_PARAMS, computeBar, computeScale } from "../../src/domains/cad/components/tools/easy/scale-bar-tool.logic.ts";
import { withPngPhysPixelsPerMeter } from "../../src/domains/cad/lib/png-phys.ts";
import { cadNumber } from "../../src/domains/cad/components/tools/shared/numbers.ts";
import { convertLength } from "../../src/domains/cad/components/tools/shared/length-units.ts";

const { window } = new JSDOM("<main></main>", { url: "https://cad.test/" });
const main = window.document.querySelector("main");
const errors = [], copies = [], downloads = [];
const createObjectURL = URL.createObjectURL;
const revokeObjectURL = URL.revokeObjectURL;
const consoleError = console.error;
let denied = false;
let root;
let covered = new Set();
Object.assign(globalThis, { window, self: window, document: window.document, React, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(globalThis, "navigator", { configurable: true, value: window.navigator });
Object.defineProperty(navigator, "clipboard", { value: { async writeText(text) {
  if (denied) throw new Error("Clipboard denied");
  copies.push(text);
} } });
console.error = (...values) => errors.push(values.join(" "));
window.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, { get: () => () => {} });
window.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0 });
window.HTMLCanvasElement.prototype.toBlob = function (done) {
  // Emulate the raster encoder, with valid bytes and the dimensions requested by the widget.
  const png = new PNG({ width: this.width, height: this.height });
  done(new Blob([PNG.sync.write(png)], { type: "image/png" }));
};
const localBlobs = new Map();
URL.createObjectURL = (blob) => {
  const url = createObjectURL(blob);
  localBlobs.set(url, blob);
  return url;
};
URL.revokeObjectURL = (url) => { localBlobs.delete(url); revokeObjectURL(url); };
window.HTMLAnchorElement.prototype.click = function () {
  assert.ok(localBlobs.has(this.href), "download must use a local blob");
  downloads.push({ filename: this.download, blob: localBlobs.get(this.href) });
};
globalThis.Image = class {
  set src(url) {
    queueMicrotask(() => localBlobs.has(url) ? this.onload() : this.onerror());
  }
};
const { hydrateRoot } = await import("react-dom/client");
const components = { ...EASY_TOOL_COMPONENTS, ...MEDIUM_TOOL_COMPONENTS, "2d-cad-sketch-tool": SketchTool };

const id = (id) => main.querySelector(`[data-testid="${id}"]`);
const field = (name) => id("in-" + name);
const button = (name) => [...main.querySelectorAll("button")].find((node) => node.textContent.trim() === name);
function output(name, expected) {
  assert.equal(id("res-" + name)?.textContent.trim(), expected, name);
}
async function value(input, next) {
  assert.ok(input);
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, next);
    input.dispatchEvent(new window.Event(input.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  });
}
const enter = (name, next) => value(field(name), next);

async function click(control) {
  assert.ok(control && !control.disabled);
  await act(async () => control.click());
}
async function download(label, filename) {
  const count = downloads.length;
  await click(button(label));
  assert.equal(downloads.length, count + 1, filename);
  const file = downloads.at(-1);
  assert.equal(file.filename, filename);
  return file.blob;
}

async function pngDimensions(blob) {
  const bytes = Buffer.from(await blob.arrayBuffer());
  const { width, height } = PNG.sync.read(bytes);
  const physical = bytes.toString("ascii", 37, 41) === "pHYs" ? bytes.readUInt32BE(41) : null;
  return { width, height, physical };
}

function svg(text) {
  return new window.DOMParser().parseFromString(text, "image/svg+xml").documentElement;
}
function near(actual, expected, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} should be ${expected}`);
}
function scenario(slug, action) {
  test(slug, async () => {
    try {
      const tree = React.createElement(components[slug]);
      main.innerHTML = renderToString(tree);
      await act(async () => { root = hydrateRoot(main, tree, { onRecoverableError: (error) => errors.push(error.message) }); });
      await action();
      covered.add(slug);
    } finally {
      if (root) await act(() => root.unmount());
      root = undefined;
      assert.deepEqual(errors.splice(0), [], slug + " hydration and console");
    }
  });
}

scenario("distance-calculator-2d", async () => {
  output("dist", "50.000 mm"); output("angle", "53.130°");
  await enter("x2", "-30"); output("dx", "-30.000 mm"); output("angle", "126.870°");
  await enter("x2", "0"); await enter("y2", "0"); output("angle", "Undefined");
  await enter("x1", ""); output("dist", "—");
});
scenario("arc-length-calculator", async () => {
  output("arc", "52.360 mm"); output("chord", "50.000 mm"); output("sag", "6.699 mm"); output("sector", "1308.997 mm²");
  await enter("deg", "360"); output("chord", "0.000 mm"); output("sag", "100.000 mm");
  await enter("deg", "361"); output("arc", "—");
  await enter("deg", "90"); await enter("r", "-1"); output("sector", "—");
});
scenario("cad-unit-converter", async () => {
  // NIST SI Units – Length and NIST Handbook 44 Appendix C, international foot.
  output("value", "25.4 mm");
  await enter("from", "ft"); output("value", "304.8 mm");
  await enter("value", "-2"); output("value", "-609.6 mm");
  await enter("value", "0"); output("value", "0 mm");
  await enter("value", "1e60"); output("value", "—");
  await enter("value", "1"); await enter("from", "µm"); await enter("to", "m"); output("value", "0.000001 m");
  assert.equal(convertLength(1, "in", "mm"), 25.4);
  assert.equal(convertLength(1, "ft", "mm"), 304.8);
  assert.equal(convertLength(1, "m", "mm"), 1000);
  assert.equal(convertLength(1, "cm", "mm"), 10);
  await enter("from", "mm"); await enter("to", "µm"); output("value", "1000 µm");
});
scenario("scale-factor-calculator", async () => {
  // ISO 5455 paper:real notation. Hand calculation 50 / 2500 = 0.02.
  output("factor", "0.02"); output("ratio", "1:50"); output("percent", "2%");
  await enter("real", "25"); output("ratio", "2:1"); output("percent", "200%");
  await enter("drawn", "0"); output("factor", "—");
});
scenario("cad-grid-planner", async () => {
  // ISO 216 A4: 210 × 297 mm. One line at zero, then floor(span / step).
  output("minor", "2.5 mm"); output("cols", "30"); output("rows", "22");
  output("points", "660"); output("cells", "29 × 21"); output("minor-lines", "119 × 85");
  await enter("height", "0.3"); await enter("width", "0.3"); await enter("spacing", "0.1");
  output("rows", "4"); output("cols", "4");
  await enter("div", "10"); output("minor", "0.01 mm");
  await enter("spacing", "1e-20"); output("rows", "—");
});
scenario("coordinate-input-tool", async () => {
  output("r", "50.000 mm"); output("theta", "53.130°"); output("quadrant", "I");
  await enter("x", "0"); output("quadrant", "Y axis");
  await enter("y", "0"); output("quadrant", "Origin"); output("theta", "Undefined");
  await enter("mode", "polar"); await enter("theta", "-90");
  output("x", "0.000 mm"); output("y", "-50.000 mm");
  await enter("r", "-1"); output("x", "—");
});
scenario("area-calculator-polygon", async () => {
  output("area", "600.000 mm²"); output("perim", "120.000 mm"); output("orient", "CCW");
  await click(id("add-vertex")); output("area", "—");
  await enter("px2", "30"); await enter("py2", "40"); await enter("py3", "40");
  output("area", "1200.000 mm²"); output("perim", "140.000 mm");
  await enter("py1", "40"); await enter("py2", "0"); output("area", "—");
  await click(id("rm-vertex")); output("area", "600.000 mm²"); output("orient", "CW");
});
scenario("tolerance-stack-up-analyzer", async () => {
  output("nom", "85.000"); output("wc-min", "84.400"); output("wc-max", "85.600");
  output("rss-min", "84.626"); output("rss-max", "85.374");
  await click(id("add-dim")); output("nom", "95.000");
  await enter("nom3", "-5"); output("nom", "80.000");
  await enter("tol3", "-0.1"); output("nom", "—");
  await click(id("rm-row-3")); output("nom", "85.000");
});
scenario("true-position-calculator", async () => {
  output("tp", "Ø 0.447 mm"); output("radial", "0.224 mm"); output("status", "PASS ✓");
  await enter("tol", "0.447"); output("status", "FAIL ✗");
  await enter("dx", "0.25"); await enter("dy", "0"); await enter("tol", "0.5"); output("status", "PASS ✓");
  await enter("tol", ""); output("status", "—");
});
scenario("hole-and-slot-dimensioner", async () => {
  output("callout", "1× Ø10 × 20 DEEP"); output("area", "78.540 mm²");
  await click(field("blind")); output("callout", "1× Ø10 THRU");
  await enter("kind", "slot"); output("callout", "1× 10 × 30 SLOT"); output("area", "278.54 mm²");
  await enter("slotl", "9"); output("callout", "—");
  await enter("slotl", "10"); output("area", "78.54 mm²");
  await enter("count", "1.5"); output("callout", "—");
});
scenario("chip-load-calculator", async () => {
  // Sandvik Coromant Milling Formulas and Definitions, fz = vf / (n × zc).
  output("fz", "0.0375 mm/tooth"); output("mrr", "10800 mm³/min");
  await enter("min", "0.03"); await enter("max", "0.05"); output("check", "Within entered range");
  await enter("max", "0.035"); output("check", "Above entered range");
  await enter("ae", "7"); output("mrr", "—"); output("fz", "0.0375 mm/tooth");
  await enter("ae", "0"); output("mrr", "0 mm³/min");
  await enter("flutes", "2.5"); output("fz", "—");
});
scenario("parts-list-bom-builder", async () => {
  output("total", "18 pcs"); output("lines", "3");
  await click(id("add-row")); output("lines", "3");
  await enter("part3", 'Plate, "right"'); await enter("unit3", "m"); await enter("qty3", "3");
  await enter("notes3", "=1+1"); output("total", "18 pcs, 3 m");
  await click(id("copy-csv")); assert.match(copies.at(-1), /4,"Plate, ""right""",,3,m,'=1\+1/);
  denied = true;
  await click(id("copy-csv")); assert.match(id("res-status").textContent, /blocked/i);
  denied = false;
  await enter("qty3", "-1"); assert.ok(id("copy-csv").disabled);
  await click(id("rm-row-3")); output("lines", "3");
});
scenario("drawing-title-block-generator", async () => {
  assert.match(id("tb-text").textContent, /Drawing number: DWG-001\n/);
  await enter("sheet", "2"); assert.ok(id("copy-tb").disabled);
  await enter("sheets", "5"); await enter("scale", "2:1");
  await enter("date", "2026-02-29"); assert.ok(id("copy-tb").disabled);
  await enter("date", "2028-02-29"); await click(id("copy-tb"));
  assert.match(copies.at(-1), /Scale: 2:1\nSheet: 2 of 5\nUnits: mm/);
  denied = true;
  await click(id("copy-tb")); assert.match(id("res-status").textContent, /blocked/i);
  denied = false;
});
test("standard paper dimensions match the reference tables in millimetres", () => {
  // ISO 216 / ISO 269: University of Cambridge, International standard paper sizes
  // https://www.cl.cam.ac.uk/~mgk25/iso-paper.html\n  // Small C envelopes: Printleaf C-envelope table, https://blog.printleaf.com/paper-sizes/c-envelope
  // JIS P 0138: JEITA Printer Catalog Glossary, cut sheet size table
  // https://home.jeita.or.jp/upload_file/20130515131010_MOqKv3PwmE.pdf#page=47
  const series = [
    ["A", [[841, 1189], [594, 841], [420, 594], [297, 420], [210, 297], [148, 210], [105, 148],
      [74, 105], [52, 74], [37, 52], [26, 37]]],
    ["B", [[1000, 1414], [707, 1000], [500, 707], [353, 500], [250, 353], [176, 250], [125, 176],
      [88, 125], [62, 88], [44, 62], [31, 44]]],
    ["C", [[917, 1297], [648, 917], [458, 648], [324, 458], [229, 324], [162, 229], [114, 162],
      [81, 114], [57, 81], [40, 57], [28, 40]]],
    ["JIS-B", [[1030, 1456], [728, 1030], [515, 728], [364, 515], [257, 364], [182, 257], [128, 182],
      [91, 128], [64, 91], [45, 64], [32, 45]]],
  ];
  const papers = new Map(PAPER_SIZES.map((paper) => [paper.id, paper]));
  assert.equal(papers.size, PAPER_SIZES.length, "every preset has a distinct ID");
  function check(id, expected) {
    const { wMm, hMm } = papers.get(id);
    assert.deepEqual([wMm, hMm], expected, id);
  }
  for (const [prefix, sizes] of series) sizes.forEach((size, i) => check(prefix + i, size));
  // ANSI/ASME Y14.1 and ARCH: HP DesignJet Standard Paper Size Descriptions
  // https://support.hp.com/us-en/document/bpp01676
  for (const [id, dimensions] of Object.entries({
    "ANSI-A": [215.9, 279.4], "ANSI-B": [279.4, 431.8], "ANSI-C": [431.8, 558.8],
    "ANSI-D": [558.8, 863.6], "ANSI-E": [863.6, 1117.6],
    "ARCH-A": [228.6, 304.8], "ARCH-B": [304.8, 457.2], "ARCH-C": [457.2, 609.6],
    "ARCH-D": [609.6, 914.4], "ARCH-E": [914.4, 1219.2],
  })) check(id, dimensions);
});

scenario("scale-paper-tool", async () => {
  const papers = new Map(PAPER_SIZES.map((p) => [p.id, p]));
  output("area-pct", "-50%  ·  0.5×"); output("diag-pct", "-29.3%  ·  0.707×");
  const illustration = svg(buildComparisonSvg(papers.get("A3"), papers.get("A4"), false, "mm"));
  assert.equal(illustration.getAttribute("viewBox"), "0 0 320 220");
  assert.equal(illustration.getAttribute("width"), "320");
  const png = await pngDimensions(await download("↓ PNG", "paper-comparison.png"));
  assert.deepEqual(png, { width: 960, height: 660, physical: null });
  assert.equal(svg(await (await download("↓ SVG", "paper-comparison.svg")).text()).getAttribute("height"), "220");
  const [base, comp] = [...illustration.querySelectorAll("rect")].slice(1);
  near(Number(comp.getAttribute("width")) / Number(base.getAttribute("width")), 210 / 297);
  near(Number(comp.getAttribute("height")) / Number(base.getAttribute("height")), 297 / 420);
  await click(button("▭ Landscape")); await enter("unit", "in");
  await click(field("comp")); await enter("comp", "Custom");
  await click(main.querySelector('[data-option-id="custom"]'));
  await enter("comp-w", "0"); assert.equal(id("res-area-pct"), null);
  await enter("comp-w", "8"); assert.ok(id("res-area-pct"));
  await click(button("↺ Reset fields")); output("area-pct", "-50%  ·  0.5×");
});
scenario("scale-bar-tool", async () => {
  // NIST international inch/foot and Adobe PostScript point (1/72 in).
  assert.equal(computeScale({ ...DEFAULT_PARAMS, mode: "inch-to-foot" }), 48);
  assert.equal(computeScale({ ...DEFAULT_PARAMS, mode: "inch-to-foot", footReal: "-1" }), null);
  output("total", "100 mm"); output("real", "20 m"); output("seg", "5 mm"); output("steps", "5");
  const png = await pngDimensions(await download("↓ PNG", "scale-bar.png"));
  assert.equal(png.physical, 16000);
  near(png.width * 1000 / png.physical, 104);
  near(png.height * 1000 / png.physical, 17 + 25.4 / 6, 1 / 16);
  const params = { ...DEFAULT_PARAMS, barStyle: "line" };
  const bar = computeBar(params);
  assert.deepEqual(bar.steps, [6.25, 6.25, 12.5, 25, 50]);
  const file = svg(renderBarSvg(bar, params));
  assert.equal(file.getAttribute("width"), "104mm");
  near(Number(file.querySelector("line").getAttribute("x2")) - Number(file.querySelector("line").getAttribute("x1")), 100);
  near(bar.barHeightMm, 25.4 / 6);
  assert.match(renderBarDxf(bar, params), /\$INSUNITS\n70\n4\n/);
  assert.match(renderBarDxf(bar, params), /10\n2\n20\n.*\n30\n0\n11\n102\n/);
  const manual = { ...DEFAULT_PARAMS, stepMode: "manual", stepRows: [{ value: "100", label: true }] };
  const outOfRange = computeBar(manual);
  assert.equal(outOfRange.manualFits, false);
  const wide = svg(renderBarSvg(outOfRange, manual));
  const pdf = await PDFDocument.load(await (await makeScaleBarPdf(wide)).arrayBuffer());
  near(pdf.getPage(0).getWidth() * 25.4 / 72, 504, 1e-5);
  near(pdf.getPage(0).getHeight() * 25.4 / 72, 17 + 25.4 / 6, 1e-5);
  await click(id("radio-stepMode-manual"));
  await enter("stepValue-0", "100"); assert.ok(id("step-invalid-0"));
  assert.ok(id("manual-width-advisory"));
  assert.equal(button("↓ SVG").disabled, false);
  assert.equal(svg(await (await download("↓ SVG", "scale-bar.svg")).text()).getAttribute("width"), "504mm");
  assert.match(await (await download("↓ DXF (CAD)", "scale-bar.dxf")).text(), /\$INSUNITS\n70\n4\n/);
  await click(id("reset-results")); output("total", "100 mm");
});
scenario("2d-cad-sketch-tool", async () => {
  const canvas = main.querySelector("canvas");
  async function pointer(type, x, y) {
    await act(async () => {
      const event = new window.MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
      Object.defineProperties(event, { isPrimary: { value: true }, pointerId: { value: 1 } });
      canvas.dispatchEvent(event);
    });
  }
  const count = (n) => assert.match(main.textContent, new RegExp(`${n} object`));
  await pointer("pointerdown", 0, 0); await pointer("pointerup", 0, 0); count(0);
  await pointer("pointerdown", 0, 0); await pointer("pointermove", 200, 0);
  assert.match(main.textContent, /100\.0 mm/);
  await pointer("pointerup", 200, 0); count(1);
  const pngExport = await pngDimensions(await download("Export PNG", "racira-cad-sketch.png"));
  assert.deepEqual(pngExport, { width: 832, height: 32, physical: 8000 });
  near(pngExport.width * 1000 / pngExport.physical, 104);
  assert.equal(svg(await (await download("Export SVG", "racira-cad-sketch.svg")).text()).getAttribute("width"), "104mm");
  await click(button("Polyline"));
  await pointer("pointerdown", 0, 20); await pointer("pointerdown", 20, 20);
  await pointer("pointerdown", 40, 40); await click(button("Finish polyline")); count(2);
  await click(button("Select")); await pointer("pointerdown", 100, 0);
  await pointer("pointermove", 100, 60); await pointer("pointerup", 100, 60);
  await click(button("Delete")); count(1); await click(button("Undo")); count(2);
  await click(button("Clear all")); count(0);
  const shapes = [
    { id: "l", type: "line", a: { x: 0, y: 0 }, b: { x: 200, y: 0 } },
    { id: "c", type: "circle", c: { x: 10, y: 10 }, r: 20 },
  ];
  const exported = svg(exportSvg(shapes));
  assert.equal(exported.getAttribute("width"), "109mm");
  assert.equal(exported.getAttribute("height"), "24mm");
  assert.match(exported.querySelector("path").getAttribute("d"), /M 0 0 (?:L )?100 0/);
  const dxf = exportDxf(shapes, 0);
  assert.match(dxf, /\$INSUNITS\s+70\s+4\s/);
  assert.match(dxf, /11\s+100\s+21\s+0\s/);
  assert.match(dxf, /40\s+10\s/);
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aGZsAAAAASUVORK5CYII=", "base64");
  const tagged = Buffer.from(await (await withPngPhysPixelsPerMeter(new Blob([png]), 8000)).arrayBuffer());
  assert.equal(tagged.toString("ascii", 37, 41), "pHYs");
  assert.equal(tagged.readUInt32BE(41), 8000); assert.equal(tagged.readUInt32BE(45), 8000);
  assert.equal(tagged[49], 1);
  const retagged = Buffer.from(await (await withPngPhysPixelsPerMeter(new Blob([tagged]), 16000)).arrayBuffer());
  assert.equal(retagged.length, tagged.length);
  assert.equal(retagged.readUInt32BE(41), 16000);
});
test("CAD decimal parser rejects prefixes, infinities and underflow while accepting signed offsets", () => {
  for (const value of ["", "abc", "10mm", "NaN", "Infinity", "1e40", "1e-400", "0x10"]) assert.ok(Number.isNaN(cadNumber(value)), value);
  assert.equal(cadNumber("-3.5"), -3.5); assert.equal(cadNumber("0"), 0);
});
after(() => {
  console.error = consoleError;
  window.close();
  assert.deepEqual([...covered].sort(), [...CAD_ALLOWLIST].sort());
});
