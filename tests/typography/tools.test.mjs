import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { after, test } from "node:test";
import { JSDOM, ResourceLoader, VirtualConsole } from "jsdom";
import React, { act } from "react";
import { renderToString } from "react-dom/server";
import postcss from "postcss";
import { CategorySearch } from "../../src/components/CategorySearch.tsx";
import { TYPOGRAPHY_ALLOWLIST } from "../../src/domains/typography/allowlist.ts";
import { allToolsWithComponents, SEARCH_REGISTRY } from "../../src/domains/typography/registry.ts";
import { baselineGrid, fluidSize, isLargeText, scaleSize } from "../../src/domains/typography/components/tools/calculations.ts";
import { waitForPreviewStylesheet } from "../../src/domains/typography/components/tools/fonts.ts";
import { contrastRatio, parseHex, ratioVerdict } from "../../src/domains/typography/components/tools/color.ts";
import { describeCharacter, encodeBase64, FONT_FILE_LIMIT } from "../../src/domains/typography/components/tools/encoding.ts";

const requests = [];
const errors = [];
class OfflineResources extends ResourceLoader {
  fetch(url) {
    requests.push(url);
    return null;
  }
}
const consoleForDom = new VirtualConsole();
consoleForDom.on("jsdomError", (error) => errors.push(error.message));
const dom = new JSDOM("<main></main>", {
  url: "https://typography.test/",
  resources: new OfflineResources(),
  virtualConsole: consoleForDom,
});
const { window } = dom;
const { document } = window;
const main = document.querySelector("main");
const nativeFetch = globalThis.fetch;
const nativeError = console.error;
const copies = [];
const downloads = [];
let denyCopy = false;
let rejectFont = false;
let prints = 0;
let root;

Object.assign(globalThis, { window, self: window, document, React, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(globalThis, "navigator", { configurable: true, value: window.navigator });
window.fetch = globalThis.fetch = async (request) => {
  requests.push(String(request));
  throw new Error("A Typography tool attempted a request");
};
console.error = (...values) => errors.push(values.join(" "));
Object.defineProperty(navigator, "clipboard", {
  value: { writeText: async (value) => {
    if (denyCopy) throw new Error("Permission denied");
    copies.push(value);
  } },
});
Object.defineProperty(document, "fonts", {
  value: { ready: Promise.resolve(), load: async () => [{ status: "loaded" }] },
});
globalThis.FontFace = class {
  async load() {
    if (rejectFont) throw new Error("Decoder rejected font");
    return this;
  }
};
const drawn = [];
window.HTMLCanvasElement.prototype.getContext = () => ({
  fillRect() {},
  fillText(character) { drawn.push(character); },
});
window.HTMLCanvasElement.prototype.toBlob = (callback) => {
  callback(new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: "image/png" }));
};
window.HTMLAnchorElement.prototype.click = function () {
  assert.ok(this.href.startsWith("blob:"), "download should use a local object URL");
  downloads.push({ href: this.href, filename: this.download });
};
window.print = () => { prints += 1; };

const { hydrateRoot } = await import("react-dom/client");

const id = (id) => main.querySelector('[data-testid="' + id + '"]');
const field = (name) => id("in-" + name);
const byLabel = (text) => {
  const label = [...main.querySelectorAll("label")].find((label) => label.textContent.trim() === text);
  return label?.control ?? label?.querySelector("input,select,textarea");
};
const button = (text) => [...main.querySelectorAll("button")].find((button) => button.textContent.trim() === text);
function expectText(element, value) {
  assert.ok(element, "expected a rendered element");
  if (value instanceof RegExp) assert.match(element.textContent, value);
  else assert.equal(element.textContent.trim(), value);
}
const output = (name, value) => expectText(id("res-" + name), value);

async function value(element, next) {
  assert.ok(element, "expected a form field");
  async function dispatch() {
    const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value").set;
    set.call(element, next);
    element.dispatchEvent(new window.Event(element.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  }
  await act(dispatch);
}
const enter = (name, next) => value(field(name), next);
async function click(element) {
  assert.ok(element && !element.disabled, "expected an enabled control");
  await act(async () => element.click());
}

async function mount(slug) {
  if (root) await act(() => root.unmount());
  const tool = allToolsWithComponents.find((tool) => tool.slug === slug);
  assert.ok(tool?.component, slug);
  await hydrate(React.createElement(tool.component));
}

async function hydrate(tree) {
  main.innerHTML = renderToString(tree);
  await act(async () => { root = hydrateRoot(main, tree); });
}

async function selectFile(file) {
  const element = id("font-file");
  Object.defineProperty(element, "files", { configurable: true, value: [file] });
  await act(async () => element.dispatchEvent(new window.Event("change", { bubbles: true })));
}
function woffFixture() {
  const bytes = new Uint8Array(120);
  const view = new DataView(bytes.buffer);
  bytes.set(Buffer.from("wOF2"));
  view.setUint32(8, bytes.length);
  view.setUint16(12, 1);
  bytes[119] = 255;
  return bytes;
}

const scenarios = {
  async "font-previewer"() {
    await enter("sample", "Sample specimen");
    await value(main.querySelector("select"), "Lora");
    await click(button("400"));
    await value(main.querySelectorAll('input[type="range"]')[0], "32");
    await value(main.querySelectorAll('input[type="range"]')[1], "1.5");
    await value(main.querySelectorAll('input[type="range"]')[2], "0.5");
    await click(byLabel("Italic"));
    expectText(id("font-preview-css"), /'Lora', serif;[\s\S]*32px;[\s\S]*400;[\s\S]*1.5;[\s\S]*0.5px;[\s\S]*italic;/);
    await enter("sample", "");
    expectText(main, /Enter sample text/);
  },
  async "font-pairing-suggester"() {
    output("top", "Fraunces + Inter");
    await enter("heading", "My title");
    await enter("body", "My paragraph");
    await click(main.querySelectorAll("tbody tr button")[5]);
    expectText(id("suggester-preview"), /My titleMy paragraph/);
    await click(button("Show top three"));
    assert.equal(id("suggester-preview").children.length, 3);
    await enter("brief", "technical");
    expectText(main, /monospace partner for technical material/);
  },
  async "variable-font-sliders"() {
    await enter("text", "Axis specimen");
    await enter("size", "48");
    await enter("axis-wght", "500");
    await enter("axis-opsz", "24");
    expectText(id("variable-css"), /"wght" 500, "opsz" 24/);
    await click(id("radio-mode-standard"));
    assert.ok(field("axis-opsz").disabled);
    expectText(id("variable-css"), /font-optical-sizing: auto;[\s\S]*font-variation-settings: normal/);
    await click(id("radio-mode-variation"));
    await enter("font", "Inter");
    output("count", "1");
    assert.equal(field("axis-opsz"), null);
  },
  async "waterfall-font-preview"() {
    await enter("font", "Lora");
    await enter("text", "An editable specimen");
    await enter("weight", "600");
    await enter("sizes", "12, 16, 24, 48");
    output("count", "4");
    expectText(id("waterfall-css"), /size-4 \{ font-size: 48px;/);
    await enter("sizes", "12px, 600");
    expectText(main, /Enter 1 to 14 sizes/);
    assert.equal(id("waterfall-css"), null);
  },
  async "type-scale-generator"() {
    assert.deepEqual([0, 1, 2, 3].map((step) => scaleSize(16, 1.25, step)), [16, 20, 25, 31.25]);
    await enter("base", "16");
    await enter("ratio", "1.2");
    await enter("ratio", "1.25");
    await value(byLabel("h3"), "3");
    expectText(id("type-scale-css"), /--font-size-h3: 31.25px/);
    await value(byLabel("h3"), "10000");
    expectText(main, /whole-number step/);
  },
  async "fluid-type-scale-builder"() {
    await enter("minVw", "320");
    await enter("maxVw", "1280");
    await enter("minSize", "16");
    await enter("maxSize", "24");
    await enter("root", "16");
    await enter("ratio", "1.25");
    expectText(id("fluid-scale-css"), /--font-size-body: clamp\(1rem, 0\.8333rem \+ 0\.8333vw, 1\.5rem\)/);
    expectText(main, /20 – 30px/);
    await enter("root", "0");
    expectText(main, /Use sizes from 1 to 512px/);
  },
  async "baseline-grid-calculator"() {
    assert.deepEqual(baselineGrid(16, 1.5, 40, 1.3), { unit: 24, headingBox: 52, rows: 3, snappedLh: 1.8 });
    await enter("headingLh", "1.3");
    output("rows", "3 baseline rows");
    output("snapped", "1.8");
    expectText(id("baseline-css"), /--space-4: 96px/);
    await enter("root", "-1");
    expectText(main, /Use font sizes/);
  },
  async "font-base64-encoder"() {
    const bytes = woffFixture();
    assert.deepEqual(Buffer.from(encodeBase64(bytes), "base64"), Buffer.from(bytes));
    const diskBytes = readFileSync(new URL("../../public/pdfjs-viewer/standard_fonts/LiberationSans-Regular.ttf", import.meta.url));
    assert.deepEqual(Buffer.from(encodeBase64(diskBytes), "base64"), diskBytes);
    await selectFile({ name: "sample.ttf", size: diskBytes.length, arrayBuffer: async () => Uint8Array.from(diskBytes).buffer });
    output("mime", "font/ttf");
    await click(id("base64-uri-copy"));
    assert.deepEqual(Buffer.from(copies.at(-1).split(",")[1], "base64"), diskBytes);

    const file = { name: "local-only.woff2", size: bytes.length, arrayBuffer: async () => bytes.buffer };
    await click(id("pick-font"));
    await selectFile(file);
    await enter("family", 'Test "Family"');
    await click(id("base64-uri-copy"));
    const uri = copies.at(-1);
    assert.ok(uri.startsWith("data:font/woff2;base64,"));
    assert.deepEqual(Buffer.from(uri.split(",")[1], "base64"), Buffer.from(bytes));
    await click(id("base64-css-copy"));
    assert.ok(copies.at(-1).includes(uri));
    assert.match(copies.at(-1), /format\("woff2"\)/);
    await click(button("Download CSS"));
    assert.equal(downloads.at(-1).filename, "embedded-font.css");
    assert.equal(await (await nativeFetch(downloads.at(-1).href)).text(), copies.at(-1));
    await enter("mime", "font/otf");
    expectText(main, /MIME type and detected format differ/);
    await selectFile({ ...file, size: FONT_FILE_LIMIT + 1 });
    expectText(main, /up to 1 MiB/);
    await selectFile({ ...file, arrayBuffer: async () => new Uint8Array(120).buffer });
    expectText(main, /Choose a valid WOFF2/);
    rejectFont = true;
    try {
      await selectFile(file);
      expectText(main, /could not be decoded/);
    } finally {
      rejectFont = false;
    }
    await click(button("Clear"));
    assert.equal(id("base64-uri"), null);
  },
  async "font-glyph-png-exporter"() {
    await enter("glyphs", "Aa A!");
    await enter("size", "40");
    await enter("cols", "2");
    await enter("pad", "8");
    await value(byLabel("Ink"), "#123456");
    await value(byLabel("Background"), "#eeeeee");
    await enter("font", "Inter");
    output("canvas", "112 × 112px");
    assert.deepEqual(drawn.slice(-3), ["A", "a", "!"]);
    await click(id("download-png"));
    assert.equal(downloads.at(-1).filename, "glyph-sheet.png");
    assert.equal((await nativeFetch(downloads.at(-1).href)).headers.get("content-type"), "image/png");
    await enter("glyphs", "");
    assert.ok(id("download-png").disabled);
    await enter("glyphs", Array.from({ length: 97 }, (_, index) => String.fromCodePoint(0x4e00 + index)).join(""));
    expectText(main, /at most 96 unique/);
  },
  async "unicode-character-explorer"() {
    await enter("query", "U+2026");
    output("count", "1");
    await enter("inspect", "…");
    output("block", "General Punctuation");
    output("bytes", "E2 80 A6");
    output("entity", "&#x2026;");
    await click(id("copy-inspect"));
    assert.equal(copies.at(-1), "…");
    await enter("query", "no matching range");
    output("count", "0");
  },
  async "special-character-picker"() {
    await enter("query", "en dash");
    await click(main.querySelector('[aria-label="Add En dash"]'));
    await enter("custom", "– ");
    await enter("group", "Legal, math & units");
    await enter("query", "copyright");
    await click(main.querySelector('[aria-label="Add Copyright"]'));
    await click(id("special-copy"));
    assert.equal(copies.at(-1), "– ©");
    await click(button("Clear string"));
    assert.ok(id("special-copy").disabled);
  },
  async "character-code-converter"() {
    const face = describeCharacter("😀");
    assert.equal(face.utf8, "F0 9F 98 80");
    assert.equal(face.utf16, "D83D DE00");
    await enter("text", "😀");
    output("chars", "1");
    output("bytes", "4");
    output("codeunits", "2");
    expectText(main, /D83D DE00/);
    await enter("text", "\uD800");
    expectText(main, /unpaired UTF-16 surrogate/);
    await enter("text", "A".repeat(201));
    assert.equal(main.querySelectorAll("tbody tr").length, 200);
    output("chars", "201");
  },
  async "drop-cap-generator"() {
    await enter("method", "float");
    await enter("text", "A new opening paragraph");
    await enter("font", "Playfair Display");
    await enter("lines", "3");
    await enter("size", "16");
    await enter("leading", "1.6");
    await value(byLabel("Cap colour"), "#001133");
    expectText(id("dropcap-css"), /font-size: 6.8571em/);
    assert.equal(main.querySelector("style").textContent, id("dropcap-css").textContent);
    await enter("method", "initial-letter");
    expectText(id("dropcap-css"), /initial-letter: 3/);
  },
  async "text-column-layout-builder"() {
    output("width", "434px");
    output("cols", "2");
    await enter("mode", "count");
    await enter("cols", "3");
    await enter("gutter", "0");
    await enter("rule", "dashed");
    await enter("fill", "auto");
    await enter("container", "600");
    await enter("font", "Lora");
    await enter("text", "The contents flow in this grid.");
    output("width", "200px");
    expectText(id("columns-css"), /columns: 3;[\s\S]*column-gap: 0rem;[\s\S]*column-rule: 1px dashed currentColor;[\s\S]*block-size: 24rem/);
  },
  async "readability-score-calculator"() {
    await enter("text", "We can read. We can write.");
    expectText(main, /119\.2/);
    expectText(main, /Short sample/);
    await enter("text", "We can read. ".repeat(30));
    assert.match(main.querySelectorAll("tbody tr")[3].textContent, /3\.1/);
    await enter("text", "مرحبا");
    expectText(main, /English prose written in the Latin alphabet/);
    await enter("text", "A".repeat(50001));
    expectText(main, /50,000 characters/);
  },
  async "contrast-text-checker"() {
    const white = parseHex("#FFF");
    assert.equal(contrastRatio(parseHex("#000"), white), 21);
    assert.equal(ratioVerdict(contrastRatio(parseHex("#777777"), white), false)[0].pass, false);
    await enter("fg", "#000");
    await enter("bg", "#FFF");
    output("ratio", /21(?:\.00)? : 1/);
    await enter("fg", "#777777");
    expectText(main, /AA \(4.5:1\)FAIL/);
    await enter("size", "24");
    expectText(main, /AA \(3:1\)PASS/);
    await enter("fg", "#xyz");
    expectText(main, /hexadecimal colors/);
  },
  async "wcag-font-size-checker"() {
    assert.equal(isLargeText(24, 400), true);
    assert.equal(isLargeText(23.99, 400), false);
    assert.equal(isLargeText(18.66, 700), true);
    assert.equal(isLargeText(18.65, 700), false);
    await enter("size", "18.66");
    await enter("weight", "700");
    await enter("ratio", "3");
    await enter("zoom", "250");
    output("aa", "3:1");
    output("fail", "1");
    expectText(main, /200% and at your chosen 250%/);
    await enter("ratio", "22");
    output("fail", "—");
  },
  async "css-clamp-calculator"() {
    assert.equal(fluidSize(16, 24, 320, 1280, 16).rem, "clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem)");
    await enter("minSize", "16");
    await enter("maxSize", "24");
    await enter("minVw", "320");
    await enter("maxVw", "1280");
    expectText(id("clamp-css"), /clamp\(1rem, 0\.8333rem \+ 0\.8333vw, 1\.5rem\)/);
    expectText(id("clamp-px"), /clamp\(16px, 13\.3333px \+ 0\.8333vw, 24px\)/);
    await enter("root", "");
    assert.equal(id("clamp-css"), null);
  },
  async "font-face-generator"() {
    await enter("family", "Atlas Text");
    await enter("local", "");
    await enter("url", "/fonts/atlas-text.woff2");
    await enter("format", "woff2");
    await enter("weight", "100 900");
    await enter("range", "U+0020-007E");
    expectText(id("font-face-css"), /font-family: "Atlas Text";[\s\S]*url\("\/fonts\/atlas-text.woff2"\) format\("woff2"\);[\s\S]*font-weight: 100 900/);
    await enter("range", "U+FFFFFF");
    expectText(main, /comma-separated Unicode ranges/);
    assert.equal(id("font-face-css"), null);
  },
  async "google-fonts-css-generator"() {
    await click(byLabel("Fraunces"));
    await click(byLabel("Include italic styles"));
    expectText(id("gf-links"), /Inter:ital,wght@0,400;0,700;1,400;1,700&amp;display=swap/);
    await enter("display", "optional");
    expectText(id("gf-links"), /display=optional/);
    await click(byLabel("Manrope"));
    expectText(main, /Manrope are offered here in upright styles/);
    await click(byLabel("Include italic styles"));
    await click(button("400"));
    await click(button("700"));
    assert.equal(id("gf-links"), null);
  },
  async "system-font-stack-generator"() {
    await enter("preset", "mono");
    await enter("sample", "A new terminal sample");
    output("faces", "7");
    output("terminal", "monospace");
    expectText(id("system-stack-css"), /ui-monospace, SFMono-Regular/);
    expectText(main, /A new terminal sample/);
  },
  async "text-shadow-builder"() {
    expectText(id("text-shadow-css"), /0px 2px 4px #0f172a,[\s\S]*0px 6px 18px #0f172a55/);
    await click(button("Remove"));
    await click(id("add-layer"));
    await value(main.querySelector('[aria-label="Layer 3 color value"]'), "#0008");
    expectText(id("text-shadow-css"), /#0008/);
    await value(main.querySelector('[aria-label="Layer 3 color value"]'), "#xx");
    assert.equal(id("text-shadow-css"), null);
    await click(button("Remove"));
    await click(button("Remove"));
    expectText(id("text-shadow-css"), /text-shadow: none/);
  },
  async "text-gradient-maker"() {
    await value(byLabel("From"), "#000000");
    await value(byLabel("To"), "#333333");
    await enter("angle", "90");
    await enter("size", "56");
    output("gradient", "linear-gradient(90deg in srgb, #000000, #333333)");
    output("worst", /12\.63:1/);
    await enter("mode", "three");
    await value(byLabel("Via"), "#ffffff");
    output("worst", /1(?:\.00)?:1/);
    expectText(id("gradient-css"), /@supports/);
    assert.equal(main.querySelector("style").textContent, id("gradient-css").textContent);
  },
  async "table-of-contents-typesetter"() {
    await enter("entries", "Introduction | vii\nChapter One | 12\n  Methods | 14");
    await enter("subs", "yes");
    await enter("indent", "1.25");
    await enter("dot", "2");
    expectText(id("toc-html"), /class="sub".*Methods/);
    expectText(id("toc-css"), /border-bottom: 2px dotted/);
    await enter("leader", "gradient");
    expectText(id("toc-css"), /radial-gradient/);
    await enter("numbers", "left");
    assert.doesNotMatch(id("toc-html").textContent, /class="leader"/);
    await enter("numbers", "none");
    assert.doesNotMatch(id("toc-html").textContent, /class="page"/);
    await enter("subs", "no");
    assert.doesNotMatch(id("toc-html").textContent, /Methods/);
    await enter("entries", "Only a title");
    expectText(main, /lines 1/);
  },
  async "calligraphy-guideline-generator"() {
    output("xh", "10mm");
    output("slant", "1.41mm per x-height");
    await enter("script", "copperplate");
    assert.ok(field("nib").disabled);
    await enter("xh", "8");
    await enter("slant", "0");
    await enter("lines", "4");
    await enter("copy", "");
    output("xh", "8mm");
    output("slant", "0mm per x-height");
    assert.equal(id("calligraphy-sheet").children.length, 5);
    await click(button("Print guidelines"));
    assert.equal(prints, 1);
  },
};

test("the search index contains exactly the published Typography tools", () => {
  assert.equal(TYPOGRAPHY_ALLOWLIST.length, 25);
  assert.deepEqual([...SEARCH_REGISTRY.map(({ slug }) => slug)].sort(), [...TYPOGRAPHY_ALLOWLIST].sort());
});
test("Typography search keeps queries local and excludes hidden matches", async () => {
  if (root) await act(() => root.unmount());
  const pageSource = readFileSync(new URL("../../src/app/typography/page.tsx", import.meta.url), "utf8");
  assert.match(pageSource, /<CategorySearch[^>]*trackQuery=\{false\}/);
  await hydrate(React.createElement(CategorySearch, {
    categorySlug: "typography", registry: SEARCH_REGISTRY, placeholder: "Search 25 font tools...", trackQuery: false,
  }));
  const input = main.querySelector("input");
  const previousLog = console.log;
  const logged = [];
  console.log = (...items) => logged.push(items.join(" "));
  try {
    await value(input, "  fOnT pReViEwEr ");
    assert.ok(main.querySelector('a[href="/typography/font-previewer"]'));
    await value(input, "font license inspector");
    expectText(main, /No tools found/);
    await act(() => delay(550));
    assert.deepEqual(logged, []);
    await value(input, "");
    assert.doesNotMatch(main.textContent, /No tools found/);
  } finally {
    console.log = previousLog;
  }
});

for (const slug of TYPOGRAPHY_ALLOWLIST) {
  test(slug + " known answer, interactions and hydration", async () => {
    await mount(slug);
    await scenarios[slug]();
  });
}

test("default controls accept edits and return to their starting values", async () => {
  let exercises = 0;
  for (const slug of TYPOGRAPHY_ALLOWLIST) {
    await mount(slug);
    const controls = [...main.querySelectorAll("input:not(:disabled), select:not(:disabled), textarea")];
    for (const control of controls) {
      if (!main.contains(control) || control.disabled || control.type === "file") continue;
      const original = control.value;
      if (control.type === "checkbox" || control.type === "radio") {
        const checked = control.checked;
        if (control.type === "checkbox" || !checked) {
          await click(control);
          assert.notEqual(control.checked, checked, slug);
          if (control.type === "checkbox") await click(control);
        }
      } else {
        let probe = control.tagName === "SELECT" ? [...control.options].find((option) => option.value !== original)?.value : "Probe";
        if (control.type === "number") probe = "";
        if (control.type === "range") probe = original === control.min ? control.max : control.min;
        if (control.type === "color") probe = original === "#123456" ? "#654321" : "#123456";
        if (probe === undefined) continue;
        await value(control, probe);
        if (main.contains(control)) {
          assert.equal(control.value, probe, slug + " " + (control.dataset.testid || control.type));
          await value(control, original);
        }
      }
      exercises += 1;
    }
  }
  assert.ok(exercises > 140, exercises + " form controls exercised");
});

test("font stylesheet failure is shared without retrying a request", async () => {
  const link = document.createElement("link");
  link.setAttribute("data-typography-fonts", "");
  document.head.append(link);
  try {
    const first = waitForPreviewStylesheet(document);
    assert.equal(waitForPreviewStylesheet(document), first);
    link.dispatchEvent(new window.Event("error"));
    assert.equal(await first, false);
  } finally {
    link.remove();
  }
});

test("clearing a pending upload prevents stale results", async () => {
  await mount("font-base64-encoder");
  const bytes = woffFixture();
  let complete;
  const reading = new Promise((resolve) => { complete = resolve; });
  await selectFile({ name: "pending.woff2", size: bytes.length, arrayBuffer: () => reading });
  await click(button("Clear"));
  await act(() => complete(bytes.buffer));
  assert.equal(id("base64-uri"), null);
  assert.doesNotMatch(main.textContent, /pending\.woff2/);
});

test("copy reports clipboard failure and succeeds on retry", async () => {
  await mount("font-previewer");
  denyCopy = true;
  await click(id("font-preview-css-copy"));
  expectText(main, /Clipboard blocked/);
  denyCopy = false;
  await click(id("font-preview-css-copy"));
  expectText(id("font-preview-css-copy"), "Copied");
});

test("default tool exports parse and all enabled copy controls transfer output", async () => {
  for (const slug of TYPOGRAPHY_ALLOWLIST) {
    await mount(slug);
    const copyButtons = [...main.querySelectorAll("button:not(:disabled)")].filter((node) => /^Copy\b/.test(node.textContent.trim()));
    for (const control of copyButtons) {
      const index = copies.length;
      await click(control);
      assert.equal(copies.length, index + 1, slug);
      assert.ok(copies[index].length > 0, slug);
      if (control.dataset.testid?.endsWith("-css-copy")) postcss.parse(copies[index], { from: slug });
    }
  }
});

after(async () => {
  try {
    if (root) await act(() => root.unmount());
    assert.deepEqual(requests, []);
    assert.deepEqual(errors, []);
    assert.equal(window.location.href, "https://typography.test/");
  } finally {
    globalThis.fetch = nativeFetch;
    console.error = nativeError;
    window.close();
  }
});
