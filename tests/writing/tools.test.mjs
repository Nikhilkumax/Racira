import assert from "node:assert/strict";
import { register } from "node:module";
import { after, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { JSDOM, ResourceLoader, VirtualConsole } from "jsdom";
import React from "react";
import { WRITING_ALLOWLIST } from "../../src/domains/writing/allowlist.ts";
import { examples } from "./examples.mjs";

register("./dictionary-loader.mjs", import.meta.url);

const requests = [];
class NoNetwork extends ResourceLoader {
  fetch(url) {
    requests.push(url);
    return null;
  }
}

const domErrors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (error) => domErrors.push(error));
const dom = new JSDOM("<main></main>", {
  url: "https://racira.test/writing/",
  pretendToBeVisual: true,
  resources: new NoNetwork(),
  virtualConsole,
});
const { window } = dom;
const { document } = window;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: window.navigator });
Object.assign(globalThis, {
  window,
  self: window,
  document,
  localStorage: window.localStorage,
  HTMLElement: window.HTMLElement,
  HTMLIFrameElement: window.HTMLIFrameElement,
  IS_REACT_ACT_ENVIRONMENT: true,
  React,
  confirm: () => true,
});
const previousFetch = globalThis.fetch;
window.fetch = globalThis.fetch = async (request) => {
  requests.push(String(request));
  throw new Error("Unexpected tool request");
};

const clipboard = [];
const downloads = [];
const { click: nativeClick } = window.HTMLAnchorElement.prototype;
Object.defineProperty(window.navigator, "clipboard", {
  configurable: true,
  value: { writeText: async (text) => clipboard.push(text) },
});
window.HTMLAnchorElement.prototype.click = function () {
  assert.ok(this.href.startsWith("blob:"), `unexpected download URL: ${this.href}`);
  downloads.push({ filename: this.download, href: this.href });
};

const { createRoot } = await import("react-dom/client");
const { act } = React;
const container = document.querySelector("main");
let root;

async function mount(slug, Wrapper = React.Fragment) {
  if (root) await act(() => root.unmount());
  const file = slug === "distraction-free-writing-editor" ? "DistractionFreeEditor" : slug;
  const imported = await import(`../../src/domains/writing/components/tools/${file}.tsx`);
  const Component = imported.default.default ?? imported.default;
  root = createRoot(container);
  await act(() => root.render(React.createElement(Wrapper, null, React.createElement(Component))));
}

const byId = (name) => container.querySelector(`[data-testid="${name}"]`);
const field = (name) => byId(`in-${name}`) ?? container.querySelector(`[aria-label="${name}"]`);
const button = (label) => [...container.querySelectorAll("button")].find((node) => node.textContent.trim() === label);

async function input(name, next) {
  const element = field(name);
  assert.ok(element, `Missing input ${name}`);
  await act(() => {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), "value").set;
    setter.call(element, next);
    element.dispatchEvent(new window.Event(element.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  });
}

async function click(element) {
  assert.ok(element && !element.disabled, "expected an enabled control");
  await act(async () => element.click());
}

async function settle() {
  await act(() => delay(270));
}

function result(id, expected) {
  const element = id === "body" ? container : byId(id);
  assert.ok(element, `missing result ${id}`);
  const value = element.textContent;
  if (expected instanceof RegExp) assert.match(value, expected, id);
  else assert.equal(value, expected, id);
}

async function exportResults() {
  const buttons = [...container.querySelectorAll("button:not(:disabled)")];
  for (const control of buttons) {
    const id = control.dataset.testid ?? "";
    if (id.startsWith("copy") || /^Copy\b/.test(control.textContent)) {
      const index = clipboard.length;
      await click(control);
      assert.equal(clipboard.length, index + 1, id);
      assert.ok(clipboard[index].length > 0, id);
      assert.equal(control.textContent, "Copied", id);
    } else if (id.startsWith("download") || /^Download\b/.test(control.textContent)) {
      const index = downloads.length;
      await click(control);
      assert.equal(downloads.length, index + 1, id);
      assert.match(downloads[index].filename, /\.(?:txt|html|md|hex|bin|b64)$/i, id);
      await act(async () => {
        assert.ok((await (await previousFetch(downloads[index].href)).blob()).size > 0, id);
      });
    }
  }
}

async function exerciseFields(visited) {
  const textFields = container.querySelectorAll('textarea[data-testid^="in-"], input[data-testid^="in-"]:not([type="checkbox"])');
  for (const element of textFields) {
    const name = element.dataset.testid.slice(3);
    if (visited.has(name)) continue;
    visited.add(name);
    const original = element.value;
    const probe = element.type === "number" ? "3" : element.type === "datetime-local" ? "2025-01-02T08:30" : "Review 12";
    await input(name, probe);
    assert.equal(field(name).value, probe, `edit ${name}`);
    await input(name, original);
  }
}

const scenario = {
  async "character-encoding-converter"() {
    await input("format", "base64");
    result("res-output", "w6k=");
    await input("mode", "decode");
    await input("bytes", "C3 A9");
    await settle();
    result("res-decoded", "é");
    await exportResults();
    await input("input-format", "base64");
    await input("bytes", "!!");
    await settle();
    result("res-error", /base64/i);
    assert.equal(byId("copy-output").disabled, true);
  },
  async "citation-formatter"() {
    await click(byId("btn-example"));
    assert.ok(byId("res-bibliography").textContent.length > 20);
  },
  async "distraction-free-writing-editor"(slug) {
    const viewport = Object.assign(new window.EventTarget(), { height: 720, offsetTop: 0 });
    const originalViewport = Object.getOwnPropertyDescriptor(window, "visualViewport");
    Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
    try {
      await click(button("Focus mode"));
      const dialog = container.querySelector('[role="dialog"]');
      assert.equal(dialog.style.height, "720px");
      viewport.height = 370;
      viewport.offsetTop = 24;
      await act(() => viewport.dispatchEvent(new window.Event("resize")));
      assert.equal(dialog.style.height, "370px");
      assert.equal(dialog.style.top, "24px");
      assert.equal(document.body.style.overflow, "hidden");
      await click(dialog.querySelector("button"));
      assert.equal(document.body.style.overflow, "");
      assert.equal(document.activeElement, button("Focus mode"));
    } finally {
      if (originalViewport) Object.defineProperty(window, "visualViewport", originalViewport);
      else delete window.visualViewport;
    }
    await mount(slug);
    assert.equal(field("Draft").value, examples[slug].inputs.Draft);
    const confirmClear = globalThis.confirm;
    globalThis.confirm = () => false;
    try {
      await click(button("Clear"));
      assert.equal(field("Draft").value, examples[slug].inputs.Draft);
    } finally {
      globalThis.confirm = confirmClear;
    }
    await click(button("Clear"));
    await mount(slug);
    assert.equal(field("Draft").value, "");
  },
  async "footnote-formatter"() {
    await input("notes-format", "html");
    await input("body", "A river rose <em>today</em>.^1");
    await settle();
    await click(byId("copy-combined"));
    const exported = JSDOM.fragment(clipboard.at(-1));
    assert.equal(exported.querySelector("em"), null);
    assert.equal(exported.querySelector("#fnref-1").getAttribute("href"), "#fn-1");
    assert.equal(exported.querySelector("#fn-1 a").getAttribute("href"), "#fnref-1");
    await exportResults();
  },
  async "in-text-citation-builder"() {
    await click(byId("btn-reset"));
    assert.equal(field("title").value, "");
    assert.equal(byId("copy-report").disabled, true);
  },
  async "manuscript-formatter"() {
    await click(field("title-page"));
    await input("title", "Field Study");
    await input("author", "Ari Rao");
    await input("contact", "ari@example.invalid");
    result("res-manuscript", /Field Study.*Ari Rao.*ari@example\.invalid/s);
    await click(field("title-page"));
    assert.doesNotMatch(byId("res-manuscript").textContent, /Field Study/);
  },
  async "markdown-editor"() {
    await input("markdown", "![map](https://example.invalid/private) [link](https://example.invalid/draft)");
    assert.equal(byId("res-preview").querySelector("[href],[src]"), null);
    result("res-preview", /\[Image: map\].*link/);
  },
  async "meeting-summary-formatter"(slug) {
    await mount(slug);
    assert.equal(field("notes").value, examples[slug].inputs.notes);
  },
  async "readability-grade-scorer"() {
    for (const sample of ["यह एक परीक्षण है।", "这是一个测试。", "😀 123"]) {
      await input("text", sample);
      await settle();
      assert.equal(byId("res-grade"), null);
      assert.equal(byId("copy-summary").disabled, true);
      assert.equal(byId("download-summary").disabled, true);
    }
  },
  async "reference-list-generator"(slug) {
    await click(byId("btn-add"));
    await input("title-2", "Second article");
    await mount(slug);
    assert.equal(field("title-2").value, "Second article");
    await click(byId("btn-remove-1"));
    assert.equal(field("title-1").value, "Second article");
    await click(byId("btn-remove-1"));
    await mount(slug);
    assert.equal(field("title-1").value, "");
  },
  async "rich-text-editor"() {
    const editor = field("document");
    await act(() => {
      editor.focus();
      editor.setSelectionRange(0, 5);
      document.dispatchEvent(new window.Event("selectionchange"));
    });
    await click(byId("mark-bold"));
    result("res-html", /<strong>Field<\/strong>/);
    for (const mark of ["italic", "underline", "strike", "code"]) await click(byId(`mark-${mark}`));
    result("res-marks", "5");
    await click(byId("reset-document"));
    result("res-marks", "0");
    await act(() => {
      editor.setSelectionRange(0, 10);
      document.dispatchEvent(new window.Event("selectionchange"));
    });
    const cut = new window.KeyboardEvent("keydown", { key: "x", ctrlKey: true, bubbles: true, cancelable: true });
    await act(() => editor.dispatchEvent(cut));
    assert.equal(cut.defaultPrevented, false);
    const strike = new window.KeyboardEvent("keydown", { key: "X", ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true });
    await act(() => editor.dispatchEvent(strike));
    assert.equal(strike.defaultPrevented, true);
    result("res-marks", "1");
  },
  async "spell-checker"() {
    await input("allow", "mispelled");
    result("res-unknown", "0");
    for (const name of ["acronyms", "numbers", "brands"]) await click(field(name));
    await input("allow", "");
    result("res-unknown", "1");
  },
  async "text-summarizer"() {
    await input("text", "One short sentence. ".repeat(401));
    await settle();
    result("body", /at most 400 sentences/);
    assert.equal(byId("copy-report").disabled, true);
  },
  async "word-count-tool"() {
    const toggle = byId("toggle-stopwords");
    await click(toggle);
    result("res-words", "5");
  },
  async "writing-goal-tracker"(slug) {
    assert.equal(byId("history").querySelector("li > :last-child").textContent, "4");
    await input("draft", "We packed two maps here.");
    await settle();
    result("res-words", "5");
    await input("draft", examples[slug].inputs.draft);
    await settle();
    result("res-words", "4");
    await click(byId("btn-new-session"));
    await mount(slug);
    assert.equal(field("goal").value, "5");
    assert.equal(field("draft").value, "We packed two maps.");
    assert.equal(byId("history").querySelector("li > :last-child").textContent, "5");
  },
  async "writing-sprint-timer"(slug) {
    await click(byId("btn-start"));
    await input("draft", "We packed two maps. Then left.");
    await settle();
    result("res-sprint-words", "2");
    await click(byId("btn-pause"));
    await click(byId("btn-start"));
    await click(byId("btn-reset"));
    result("res-countdown", "01:00");
    await input("minutes", "0.001");
    await click(byId("btn-start"));
    await settle();
    result("body", /Sprint complete/);
    assert.ok(byId("btn-start"));
    const completed = byId("res-sprint-words").textContent;
    await input("draft", "We packed two maps. Then left. New words.");
    await settle();
    result("res-sprint-words", completed);
    await mount(slug);
    assert.equal(field("minutes").value, "0.001");
    assert.equal(field("draft").value, "We packed two maps. Then left. New words.");
  },
};

test("known-answer cases cover exactly the public allow-list", () => {
  assert.equal(WRITING_ALLOWLIST.length, 40);
  assert.deepEqual(Object.keys(examples).sort(), [...WRITING_ALLOWLIST].sort());
  assert.ok(!WRITING_ALLOWLIST.includes("scene-and-chapter-organizer"));
});

const mixedText = "Don't re-edit. 🧑🏽‍💻 1️⃣\nयह एक परीक्षण है।\n中文测试。";
const largeText = `Long passage ${"sample ".repeat(8_600)}\n${mixedText}`;

for (const [slug, fixture] of Object.entries(examples)) {
  test(slug, async (context) => {
    context.after(async () => {
      await act(() => root.unmount());
      root = undefined;
    });
    localStorage.clear();
    await mount(slug);
    const primary = Object.keys(fixture.inputs).find((name) => field(name)?.matches("textarea, input[type=text]"));
    const initialTextField = field(primary);
    if (initialTextField?.matches("textarea, input[type=text]")) {
      for (const text of ["", mixedText, largeText]) {
        await input(primary, text);
        await settle();
        const expected = text.replace(initialTextField.matches("input") ? /\n/g : /\r/g, "");
        assert.ok(field(primary).value === expected, `input ${primary} changed the edge fixture`);
      }
      localStorage.clear();
      await mount(slug);
    }
    for (const [name, value] of Object.entries(fixture.inputs)) await input(name, value);
    await settle();
    for (const [id, expected] of Object.entries(fixture.results)) result(id, expected);
    await exportResults();

    const visitedFields = new Set(Object.keys(fixture.inputs));
    await exerciseFields(visitedFields);
    for (const toggle of container.querySelectorAll('input[type="checkbox"]')) {
      const original = toggle.checked;
      await click(toggle);
      assert.equal(toggle.checked, !original);
      await exerciseFields(visitedFields);
      await click(toggle);
      assert.equal(toggle.checked, original);
    }

    // Exercise every visible selector value. Changing a mode can reveal another selector.
    const pending = [...container.querySelectorAll("select")];
    const visited = new Set();
    while (pending.length) {
      const selector = pending.shift();
      const name = selector.dataset.testid.slice(3);
      if (visited.has(name) || !field(name)) continue;
      visited.add(name);
      const original = field(name).value;
      for (const option of selector.options) {
        await input(name, option.value);
        assert.equal(field(name).value, option.value);
        await exerciseFields(visitedFields);
        for (const extra of container.querySelectorAll("select")) {
          if (!visited.has(extra.dataset.testid.slice(3)) && !pending.includes(extra)) {
            // Exercise branch-specific selectors before the parent changes again.
            const extraName = extra.dataset.testid.slice(3);
            visited.add(extraName);
            const originalExtra = extra.value;
            for (const choice of extra.options) await input(extraName, choice.value);
            await input(extraName, originalExtra);
          }
        }
      }
      await input(name, original);
    }
    await settle();
    await scenario[slug]?.(slug);
    assert.equal(window.location.href, "https://racira.test/writing/");
    assert.deepEqual(requests.splice(0), []);
    assert.deepEqual(domErrors.splice(0), []);
  });
}

after(async () => {
  if (root) await act(() => root.unmount());
  window.HTMLAnchorElement.prototype.click = nativeClick;
  globalThis.fetch = previousFetch;
  window.close();
});

test("clipboard fallback and failed downloads give visible feedback", async () => {
  await mount("word-count-tool");
  const originalCopy = window.navigator.clipboard.writeText;
  const originalCreate = URL.createObjectURL;
  window.navigator.clipboard.writeText = async () => { throw new Error("Clipboard blocked"); };
  try {
    document.execCommand = () => true;
    await click(byId("copy-summary"));
    assert.equal(byId("copy-summary").textContent, "Copied");
    document.execCommand = () => { throw new Error("Fallback blocked"); };
    await click(byId("copy-summary"));
    assert.equal(byId("copy-summary").textContent, "Copy failed");
    assert.equal(document.querySelectorAll("textarea").length, 1);
    URL.createObjectURL = () => { throw new Error("Download blocked"); };
    await click(byId("download-summary"));
    assert.match(byId("download-summary").textContent, /Download failed/);
  } finally {
    delete document.execCommand;
    window.navigator.clipboard.writeText = originalCopy;
    URL.createObjectURL = originalCreate;
  }
});

test("blocked storage leaves drafts editable with a visible warning", async () => {
  const { ThemeProvider } = await import("../../src/components/ThemeProvider.tsx");
  const originalRead = window.Storage.prototype.getItem;
  const originalWrite = window.Storage.prototype.setItem;
  window.Storage.prototype.getItem = () => { throw new Error("Storage blocked"); };
  window.Storage.prototype.setItem = () => { throw new Error("Storage blocked"); };
  try {
    await mount("distraction-free-writing-editor", ThemeProvider);
    await input("Draft", "Keep this draft.");
    assert.equal(field("Draft").value, "Keep this draft.");
    result("body", /Local saving unavailable/);
    await exportResults();
  } finally {
    window.Storage.prototype.getItem = originalRead;
    window.Storage.prototype.setItem = originalWrite;
  }
});

test("Writing search shows only public matches and keeps queries out of the URL", async () => {
  if (root) await act(() => root.unmount());
  const imported = await import("../../src/app/writing/WritingIndexClient.tsx");
  const Index = imported.default.default ?? imported.default;
  root = createRoot(container);
  await act(() => root.render(React.createElement(Index)));
  const toolLinks = () => [...container.querySelectorAll('main a[href^="/writing/"]')]
    .map((anchor) => anchor.getAttribute("href").slice("/writing/".length)).sort();
  assert.deepEqual(toolLinks(), [...WRITING_ALLOWLIST].sort());
  assert.match(field("Search Writing Tools").placeholder, /40 writing tools/);
  await input("Search Writing Tools", "  readability  ");
  assert.deepEqual(toolLinks(), ["readability-grade-scorer"]);
  await input("Search Writing Tools", "Scene and Chapter Organizer");
  assert.deepEqual(toolLinks(), []);
  result("body", /No tools match/);
  await input("Search Writing Tools", "");
  assert.equal(toolLinks().length, 40);
  assert.equal(window.location.search, "");
});
