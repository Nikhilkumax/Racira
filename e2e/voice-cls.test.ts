import { test, expect } from "@playwright/test";

// Voice studio layout-shift guard.
//
// /voice reserves the studio's height while the capability check runs, and the
// studio reserves the rows that only appear once a run is in flight or done.
// Two things break that promise silently: a reserved height that has drifted
// from what the studio really renders, and a row that appears without space
// kept for it. This suite pins both.
//
// It measures layout only — no engine, formatter or copy behaviour is probed
// here beyond the flow a visitor runs to reach the result state.

/** A layout-shift entry, as the browser reports it. */
type ShiftEntry = {
  value: number;
  startTime: number;
  hadRecentInput: boolean;
};

// Recorded from document start (the init script runs before any page script),
// so a shift during hydration is not missed. buffered:true also covers entries
// the observer would otherwise have missed between parse and its installation.
const recordLayoutShifts = () => {
  const sink: ShiftEntry[] = [];
  (window as unknown as { __clsShifts?: ShiftEntry[] }).__clsShifts = sink;
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType !== "layout-shift") continue;
        const shift = entry as PerformanceEntry & {
          value?: number;
          hadRecentInput?: boolean;
        };
        sink.push({
          value: shift.value ?? 0,
          startTime: entry.startTime,
          hadRecentInput: shift.hadRecentInput ?? false,
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {
    // A browser without the API records nothing; the assertions then read an
    // empty list rather than failing on the observer itself.
  }
};

// The widths the reserved heights are documented against. Below 640 the panels
// stack, sm to lg they stack with a one-row player, and lg and up is the
// two-column layout — so each of the three reserved values is covered, plus
// both ends of the range.
const HEIGHT_WIDTHS = [360, 390, 430, 768, 1024, 1366] as const;

// The gate's placeholder has to match the studio within this much. The layout
// is identical by design, so a real drift is hundreds of pixels, never a few.
const HEIGHT_TOLERANCE = 8;

// What a visitor on a phone and a visitor on a laptop may accumulate across a
// whole run, non-input shifts only. Core Web Vitals calls 0.1 "needs
// improvement" and below 0.05 is a clean pass.
const CLS_TOTAL_BUDGET = 0.05;
const CLS_SINGLE_BUDGET = 0.02;

const CLS_VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
] as const;

test.describe("Voice studio layout shift", () => {
  test.setTimeout(300000);

  for (const width of HEIGHT_WIDTHS) {
    test(`reserves the studio's height in the loading skeleton at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });

      // The skeleton only exists in the server-rendered markup: as soon as the
      // capability check resolves, the studio or the notice replaces it. Block
      // the scripts so nothing hydrates and the reserved placeholder stays on
      // screen to be measured. Stylesheets still load, so this is the height a
      // first paint really has.
      let blockScripts = true;
      await page.route("**/*", (route) =>
        blockScripts && route.request().resourceType() === "script"
          ? route.abort()
          : route.continue(),
      );

      await page.goto("/voice", { waitUntil: "load" });

      const skeleton = await page.evaluate(() => {
        const wrapper = document.querySelector("#studio");
        const child = document.querySelector("#studio > *");
        if (!wrapper) return null;
        return {
          height: Math.round(wrapper.getBoundingClientRect().height),
          reservedPx:
            /min-h-\[(\d+)px\]/.exec(String(child?.className ?? ""))?.[1] ?? null,
        };
      });

      expect(
        skeleton,
        `at ${width}px the /voice markup carried no #studio element, so the reserved height could not be measured`,
      ).not.toBeNull();
      expect(
        skeleton!.reservedPx,
        `at ${width}px #studio rendered something other than the sized loading skeleton — the guard measures the placeholder, so it has to be the server-rendered one`,
      ).not.toBeNull();

      // Now let the page hydrate and resolve for real.
      blockScripts = false;
      await page.goto("/voice");
      await expect(page.locator('[data-testid="language-select"]')).toBeVisible({
        timeout: 60000,
      });
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      await page.waitForTimeout(300);

      const studioHeight = await page.evaluate(() => {
        const wrapper = document.querySelector("#studio");
        return wrapper ? Math.round(wrapper.getBoundingClientRect().height) : null;
      });

      expect(studioHeight, `at ${width}px the resolved studio had no #studio element`).not.toBeNull();

      const drift = Math.abs(studioHeight! - skeleton!.height);
      expect(
        drift,
        `at ${width}px the loading skeleton reserves ${skeleton!.height}px but the studio renders ${studioHeight}px (tolerance ${HEIGHT_TOLERANCE}px) — update the gate skeleton's reserved min-heights in src/domains/voice/components/VoiceSupportGate.tsx`,
      ).toBeLessThanOrEqual(HEIGHT_TOLERANCE);
    });
  }

  for (const { width, height } of CLS_VIEWPORTS) {
    test(`holds layout shift under ${CLS_TOTAL_BUDGET} through generation at ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(recordLayoutShifts);
      await page.goto("/voice");

      await expect(page.locator('[data-testid="language-select"]')).toBeVisible({
        timeout: 60000,
      });

      // The lightest real voice, so the first-run model fetch stays bounded.
      await page.locator('[data-testid="voice-select"]').click();
      await page.getByRole("option", { name: /^Amy \(Female\) — Basic$/ }).first().click();

      await page.locator("textarea").fill("Hello from the layout shift guard.");

      const generate = page.getByRole("button", { name: /generate audio/i });
      await expect(generate).toBeEnabled({ timeout: 10000 });
      await generate.click();

      // The result state: the player and its download link exist.
      await page
        .locator('[data-testid="tts-download"]')
        .waitFor({ state: "attached", timeout: 240000 });

      // The stored-voice row is the last thing to change; waiting for it puts
      // its arrival inside the measured window instead of after it.
      await expect(page.locator('[data-testid="tts-stored-voices"]')).toContainText(
        /saved on this device/i,
        { timeout: 30000 },
      );

      // Let any late shift land before the reading is taken.
      await page.waitForTimeout(1000);

      const cls = await page.evaluate(() => {
        const entries =
          (window as unknown as { __clsShifts?: ShiftEntry[] }).__clsShifts ?? [];
        const counted = entries.filter((entry) => !entry.hadRecentInput);
        return {
          total: counted.reduce((sum, entry) => sum + entry.value, 0),
          largest: counted.reduce((max, entry) => Math.max(max, entry.value), 0),
          count: counted.length,
        };
      });

      expect(
        cls.total,
        `at ${width}x${height} the layout shifted ${cls.total.toFixed(4)} in total across ${cls.count} non-input shift(s) — the budget is ${CLS_TOTAL_BUDGET}`,
      ).toBeLessThanOrEqual(CLS_TOTAL_BUDGET);
      expect(
        cls.largest,
        `at ${width}x${height} one layout shift scored ${cls.largest.toFixed(4)} — no single shift may exceed ${CLS_SINGLE_BUDGET}`,
      ).toBeLessThanOrEqual(CLS_SINGLE_BUDGET);
    });
  }
});
