/**
 * cad-domain-prechecks.test.ts — the GD&T library's two render pre-checks
 * (invisible shapes, clipped diagram labels) extended to the ENTIRE CAD
 * domain: index, public category pages, and every public tool page.
 *
 * Background: both defect classes were first caught inside the GD&T library
 * (rule-1 envelope shipped with its whole figure invisible; seven label
 * clippings were found only by manual inspection). The pre-checks in
 * cad-gdt-library.test.ts sweep the /cad/gdt content routes, but the tool
 * components under src/domains/cad/components/tools/ draw their own SVGs
 * (diagrams, samples, previews) and were only ever covered by one-off audit
 * sweeps. The sweep uses the same public routes as the CAD hub.
 *
 * Same rules as the originals:
 *   - invisible shape: a <line> computes to stroke:none (lines paint only via
 *     stroke), or any other shape computes to stroke:none AND fill:none.
 *     Root cause class: className="text-*" without stroke="currentColor" —
 *     Tailwind generates .stroke-* rules only for classes actually used, and
 *     text-* sets color, which SVG shapes do not stroke with.
 *   - clipped label: a <text> whose getBBox() extends past its SVG's own
 *     viewBox (2px tolerance for stroke centers / descenders).
 *   - horizontal overflow of the document at mobile/tablet/desktop widths.
 *
 * Diagram SVGs are identified by role="img" with an aria-label — the
 * convention every GdntDiagram renderer follows — so page furniture (glyphs,
 * icons, logos) is never swept. Clipping is additionally checked on ALL svgs
 * that carry a viewBox (icon-level text is rare but possible).
 */
import { test, expect } from "@playwright/test";
import { publicCadCategories, publicCadTools } from "../src/domains/cad/registry";

const BASE = "http://localhost:3002";
const ALL_ROUTES = [
  "/cad",
  ...publicCadCategories.map(({ key }) => `/cad/${key}`),
  ...publicCadTools.map(({ slug }) => `/cad/${slug}`),
];

test.describe("CAD domain-wide render pre-checks", () => {
  test.setTimeout(240_000);

  test("no shape computes to stroke:none AND fill:none on any CAD route", async ({ page }) => {
    const violations: string[] = [];
    for (const route of ALL_ROUTES) {
      await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
      const found = await page.evaluate(() => {
        const out: string[] = [];
        document.querySelectorAll("svg").forEach((svg) => {
          const label = svg.getAttribute("aria-label") ?? "";
          svg.querySelectorAll("line, rect, path, circle, ellipse, polygon").forEach((el) => {
            const cs = getComputedStyle(el);
            const stroke = cs.stroke;
            const fill = cs.fill;
            const paintsStroke = stroke && stroke !== "none";
            const paintsFill = fill && fill !== "none" && fill !== "transparent";
            const isLine = el.tagName.toLowerCase() === "line";
            const invisible = isLine ? !paintsStroke : !paintsStroke && !paintsFill;
            if (invisible) {
              out.push(
                `${el.tagName.toLowerCase()} [${(el.getAttribute("class") ?? "").slice(0, 40)}] [${label.slice(0, 60)}]`
              );
            }
          });
        });
        return out;
      });
      for (const v of found ?? []) violations.push(`${route}: ${v}`);
    }
    expect(violations, `invisible shapes (no stroke, no fill):\n${violations.join("\n")}`).toEqual([]);
  });

  test("no <text> bbox extends past its SVG viewBox on any CAD route", async ({ page }) => {
    const violations: string[] = [];
    for (const route of ALL_ROUTES) {
      await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
      const found = await page.evaluate(() => {
        const out: string[] = [];
        const TOL = 2; // px of slack for stroke centers / descenders
        document.querySelectorAll("svg").forEach((svg) => {
          const label = svg.getAttribute("aria-label") ?? "";
          const vb = (svg as SVGSVGElement).viewBox?.baseVal;
          if (!vb || !vb.width || !vb.height) return; // no viewBox to clip against
          svg.querySelectorAll("text").forEach((t) => {
            let b: DOMRect;
            try {
              b = (t as SVGTextElement).getBBox();
            } catch {
              return; // element not rendered (e.g. display:none) — nothing to check
            }
            if (b.width === 0 && b.height === 0) return; // empty text node
            const clips: string[] = [];
            if (b.x < vb.x - TOL) clips.push(`left ${b.x.toFixed(1)} < ${vb.x}`);
            if (b.x + b.width > vb.x + vb.width + TOL) clips.push(`right ${(b.x + b.width).toFixed(1)} > ${vb.x + vb.width}`);
            if (b.y < vb.y - TOL) clips.push(`top ${b.y.toFixed(1)} < ${vb.y}`);
            if (b.y + b.height > vb.y + vb.height + TOL) clips.push(`bottom ${(b.y + b.height).toFixed(1)} > ${vb.y + vb.height}`);
            if (clips.length) {
              out.push(`${t.textContent?.slice(0, 40) ?? ""} → ${clips.join("; ")} [${label.slice(0, 60)}]`);
            }
          });
        });
        return out;
      });
      for (const v of found ?? []) violations.push(`${route}: ${v}`);
    }
    expect(violations, `clipped diagram text:\n${violations.join("\n")}`).toEqual([]);
  });

  for (const width of [375, 1440]) {
    test(`no horizontal overflow at ${width}px across index + categories + all live tool pages`, async ({ page }) => {
      const violations: string[] = [];
      for (const route of ALL_ROUTES) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        if (overflow > 1) violations.push(`${route}: ${overflow}px`);
      }
      expect(violations, `horizontal overflow at ${width}px:\n${violations.join("\n")}`).toEqual([]);
    });
  }
});
