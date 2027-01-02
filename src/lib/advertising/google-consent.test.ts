import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PrivacyChoices } from "../../components/PrivacyChoices";
import { CadAdvertisement } from "../../domains/cad/components/CadAdvertisement";
import { WritingAdvertisement } from "../../domains/writing/components/writing-advertisement";
import { startGoogleConsent, type ConsentWindow } from "./google-consent";

function fixture(path = "/colors/contrast-checker", manualSlot?: { selector: string; width: number }) {
  const scripts: any[] = [], listeners = new Map<string, Function>();
  let queuedBeforeCmp = 0;
  let forbidden = false, reloads = 0, assigned = "", consent: Function = () => {}, observer: Function = () => {}, removed: unknown;
  const url = new URL(path, "https://racira.test");
  const location = { href: url.href, origin: url.origin, pathname: url.pathname, search: url.search, reload() { reloads++; }, assign(url: string) { assigned = url; } };
  const history = { state: null, pushState() {}, replaceState() {} };
  const originalPush = history.pushState, originalReplace = history.replaceState;
  const win = {
    location, history,
    addEventListener(name: string, fn: Function) { listeners.set(name, fn); },
    removeEventListener(name: string) { listeners.delete(name); },
    __tcfapi(command: string, _version: number, callback: Function, id: number) { if (command === "addEventListener") consent = callback; else removed = id; },
  } as unknown as ConsentWindow;
  const doc = {
    body: {}, head: { appendChild(script: any) {
      if (scripts.length === 0) queuedBeforeCmp = win.dataLayer?.length ?? 0;
      scripts.push(script);
    } },
    querySelector(selector: string) {
      if (selector === "[data-no-ads=\"true\"]") return forbidden ? {} : null;
      return manualSlot && selector === manualSlot.selector ? { clientWidth: manualSlot.width, isConnected: true, dataset: {} } : null;
    },
    createElement() { const script = { dataset: {}, remove() { scripts.splice(scripts.indexOf(script), 1); } }; return script; },
    addEventListener(name: string, fn: Function) { listeners.set(name, fn); },
    removeEventListener(name: string) { listeners.delete(name); },
  } as unknown as Document;
  const previous = globalThis.MutationObserver;
  globalThis.MutationObserver = class { constructor(fn: Function) { observer = fn; } observe() {} disconnect() {} } as any;
  const cleanup = startGoogleConsent(win, doc);
  return {
    win, scripts, listeners, queuedBeforeCmp, ready() { win.googlefc!.callbackQueue[0].CONSENT_API_READY(); },
    consent(data: object, success = true) { consent({ eventStatus: "useractioncomplete", listenerId: 42, ...data }, success); },
    forbid() { forbidden = true; observer(); },
    get reloads() { return reloads; }, get assigned() { return assigned; }, get removed() { return removed; },
    cleanup() { cleanup(); globalThis.MutationObserver = previous; }, originalPush, originalReplace,
  };
}

const consentPurposes = ["ad_storage", "analytics_storage", "ad_user_data", "ad_personalization"];

function consentBootstrap() {
  const f = fixture();
  try {
    const commands = JSON.parse(JSON.stringify(f.win.dataLayer!.map((args) => Array.from(args))));
    return { commands, queuedBeforeCmp: f.queuedBeforeCmp, global: commands[0][2], regional: commands[1][2] };
  } finally { f.cleanup(); }
}

test("Consent Mode v2 queues global and regional defaults before the Google loader", () => {
  const { commands, queuedBeforeCmp, global, regional } = consentBootstrap();
  assert.equal(commands.length, 3);
  assert.deepEqual(commands.slice(0, 2).map((command: unknown[]) => command.slice(0, 2)), [["consent", "default"], ["consent", "default"]]);
  assert.equal(global.region, undefined, "unscoped fallback covers other regions");
  for (const purpose of consentPurposes) {
    assert.equal(global[purpose], "granted", purpose);
    assert.equal(regional[purpose], "denied", purpose);
  }
  assert.deepEqual(commands[2], ["set", "ads_data_redaction", true]);
  assert.equal(queuedBeforeCmp, 3);
  assert.doesNotMatch(readFileSync("src/app/layout.tsx", "utf8"), /racira-consent-default|google-adsense-account/);
});

test("the denied region override covers exactly the EEA, UK and Switzerland", () => {
  const { regional } = consentBootstrap();
  const eu = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];
  const expected = [...eu, "IS", "LI", "NO", "GB", "CH"].sort();
  assert.equal(regional.region.length, 32);
  assert.equal(new Set(regional.region).size, 32, "no duplicate country codes");
  assert.deepEqual([...regional.region].sort(), expected);
});

test("regions outside the denied override retain granted defaults for all four signals", () => {
  const { global, regional } = consentBootstrap();
  // Check the emitted configuration; Google resolves visitor geography and
  // applies the more specific regional command over the unscoped fallback.
  for (const country of ["US", "CA", "IN", "AU", "BR", "JP", "NZ"]) {
    assert.equal(regional.region.includes(country), false, country);
    for (const purpose of consentPurposes) assert.equal(global[purpose], "granted", `${country}: ${purpose}`);
  }
});

test("CMP readiness, unknown/denied consent, grant, revocation and disposal", () => {
  const f = fixture();
  try {
    assert.equal(f.scripts.length, 1); assert.match(f.scripts[0].src, /fundingchoicesmessages/);
    f.ready();
    f.consent({}); f.consent({ gdprApplies: true }); f.consent({ gdprApplies: false }, false);
    assert.equal(f.scripts.length, 1);
    f.consent({ gdprApplies: true, purpose: { consents: { 1: true } }, vendor: { consents: { 755: true } } });
    assert.equal(f.scripts.length, 2); assert.match(f.scripts[1].src, /adsbygoogle/);
    f.consent({ gdprApplies: false }); assert.equal(f.scripts.length, 2);
    f.consent({ gdprApplies: true }); assert.equal(f.reloads, 1);
  } finally { f.cleanup(); }
  assert.equal(f.removed, 42); assert.equal(f.scripts.length, 0);
  f.consent({ gdprApplies: false }); assert.equal(f.scripts.length, 0);
  assert.equal(f.win.history.pushState, f.originalPush); assert.equal(f.win.history.replaceState, f.originalReplace);
});

test("programmatic navigation, back and error markers require a fresh document", () => {
  const f = fixture();
  try {
    f.win.history.pushState(null, "", "/privacy-policy"); assert.equal(f.assigned, "https://racira.test/privacy-policy");
    f.win.history.replaceState(null, "", "/colors/hidden"); assert.equal(f.assigned, "https://racira.test/colors/hidden");
    f.listeners.get("popstate")!(); assert.equal(f.reloads, 1);
    f.forbid(); assert.equal(f.reloads, 2);
    f.ready(); f.consent({ gdprApplies: false }); assert.equal(f.scripts.length, 1);
  } finally { f.cleanup(); }
});

for (const [domain, path] of [
  ["writing", "/writing"],
  ["writing", "/writing/word-count-tool"],
  ["cad", "/cad/scale-bar-tool"],
  ["calculator", "/calculator/pmi-calculator"],
]) {
  test(`${path} requests its visible manual slot after consent and script load`, () => {
    const selector = `ins[data-${domain}-ad-slot]`;
    const scenarios = [
      { slot: undefined, adExpected: false },
      { slot: { selector: "ins[data-other-ad-slot]", width: 300 }, adExpected: false },
      { slot: { selector, width: 299 }, adExpected: false },
      { slot: { selector, width: 300 }, adExpected: true },
    ];
    for (const { slot, adExpected } of scenarios) {
      const f = fixture(path, slot);
      try {
        assert.equal(f.scripts.length, 1);
        assert.match(f.scripts[0].src, /fundingchoicesmessages/);
        f.ready();
        f.consent({ gdprApplies: true, purpose: { consents: { 1: true } } });
        assert.equal(f.scripts.length, 1, "partial consent must not load the ad script");
        f.consent({ gdprApplies: true, purpose: { consents: { 1: true } }, vendor: { consents: { 755: true } } });
        assert.equal(f.scripts.length, adExpected ? 2 : 1);
        if (adExpected) {
          assert.match(f.scripts[1].src, /adsbygoogle/);
          assert.equal(f.win.adsbygoogle, undefined);
          f.scripts[1].onload();
          assert.deepEqual(f.win.adsbygoogle, [{}]);
        }
      } finally { f.cleanup(); }
    }
  });
}

test("CAD placement is omitted without a valid configured unit and consent settings", () => {
  const keys = ["NEXT_PUBLIC_ADSENSE_VERIFY", "NEXT_PUBLIC_GOOGLE_CMP_ENABLED", "NEXT_PUBLIC_CAD_AD_SLOT"] as const;
  const original = keys.map((key) => process.env[key]);
  const previousReact = (globalThis as any).React;
  (globalThis as any).React = React;
  try {
    process.env.NEXT_PUBLIC_ADSENSE_VERIFY = "snippet";
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "true";
    process.env.NEXT_PUBLIC_CAD_AD_SLOT = "unconfigured";
    assert.equal(renderToStaticMarkup(React.createElement(CadAdvertisement)), "");
    process.env.NEXT_PUBLIC_CAD_AD_SLOT = "1234567890";
    assert.match(renderToStaticMarkup(React.createElement(CadAdvertisement)), /data-cad-ad-slot="true"/);
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "false";
    assert.equal(renderToStaticMarkup(React.createElement(CadAdvertisement)), "");
  } finally {
    keys.forEach((key, index) => {
      if (original[index] === undefined) delete process.env[key];
      else process.env[key] = original[index];
    });
    (globalThis as any).React = previousReact;
  }
});

test("Privacy choices uses Google's supported callback queue and legal-page fallback", () => {
  const control = readFileSync("src/components/PrivacyChoices.tsx", "utf8");
  assert.match(control, /callbackQueue\.push\(\{ CONSENT_API_READY:/);
  assert.match(control, /showRevocationMessage/);
  assert.match(control, /href="\/\?privacy-choices=1"/);
  assert.match(readFileSync("src/app/layout.tsx", "utf8"), /<PrivacyChoices/);
  const f = fixture("/?privacy-choices=1");
  try {
    let opened = 0;
    f.win.googlefc!.showRevocationMessage = () => opened++;
    f.ready(); f.win.googlefc!.callbackQueue[1].CONSENT_API_READY();
    assert.equal(opened, 1);
    f.consent({ gdprApplies: false });
    assert.equal(f.scripts.length, 1);
  } finally { f.cleanup(); }
});

test("Privacy choices is server-rendered only with the published-CMP configuration gate", () => {
  const mode = process.env.NEXT_PUBLIC_ADSENSE_VERIFY, enabled = process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED;
  // tsx preserves this repo's JSX setting as the classic transform; Next uses
  // the automatic JSX runtime. Supply React for this server-render unit fixture.
  const previousReact = (globalThis as any).React;
  (globalThis as any).React = React;
  try {
    process.env.NEXT_PUBLIC_ADSENSE_VERIFY = "snippet";
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "true";
    assert.match(renderToStaticMarkup(PrivacyChoices()), />Privacy and cookie settings<\/a>/);
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "false";
    assert.equal(renderToStaticMarkup(PrivacyChoices()), "");
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "true";
    process.env.NEXT_PUBLIC_ADSENSE_VERIFY = "meta";
    assert.equal(renderToStaticMarkup(PrivacyChoices()), "");
  } finally {
    if (previousReact === undefined) delete (globalThis as any).React; else (globalThis as any).React = previousReact;
    if (mode === undefined) delete process.env.NEXT_PUBLIC_ADSENSE_VERIFY; else process.env.NEXT_PUBLIC_ADSENSE_VERIFY = mode;
    if (enabled === undefined) delete process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED; else process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = enabled;
  }
});

test("a Writing placement reserves a fixed size only for a configured manual ad unit", () => {
  const saved = ["NEXT_PUBLIC_ADSENSE_VERIFY", "NEXT_PUBLIC_GOOGLE_CMP_ENABLED", "NEXT_PUBLIC_WRITING_AD_SLOT"]
    .map((key) => [key, process.env[key]] as const);
  const previousReact = (globalThis as any).React;
  (globalThis as any).React = React;
  try {
    process.env.NEXT_PUBLIC_ADSENSE_VERIFY = "snippet";
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "true";
    delete process.env.NEXT_PUBLIC_WRITING_AD_SLOT;
    assert.equal(renderToStaticMarkup(WritingAdvertisement()), "");
    process.env.NEXT_PUBLIC_WRITING_AD_SLOT = "1234567890";
    const markup = renderToStaticMarkup(WritingAdvertisement());
    assert.match(markup, /min-\[348px\]:block/);
    assert.match(markup, /width:300px;height:250px/);
    assert.match(markup, /data-ad-slot="1234567890"/);
    process.env.NEXT_PUBLIC_GOOGLE_CMP_ENABLED = "false";
    assert.equal(renderToStaticMarkup(WritingAdvertisement()), "");
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    if (previousReact === undefined) delete (globalThis as any).React;
    else (globalThis as any).React = previousReact;
  }
});
