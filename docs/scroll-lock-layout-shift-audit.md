# Scroll-lock layout shift — audit (Racira, Next.js 14 App Router)

Status: **Fix A applied and verified** (one CSS rule, `src/app/globals.css`, top level). The audit below is
the original analysis; the verification of the applied fix is in
[“Fix applied and verified”](#fix-applied-and-verified) at the end.
Date: 2026-10-05 (audit) · 2026-10-06 (fix verified) · Environment: dev server `localhost:3002` (this
checkout), Chromium/Electron renderer, viewport 1280×800, classic 17px scrollbar (Windows).

> Note (2026-10-06, later the same day): the Voice studio's **Gender select has since been
> removed**, so `/voice` now opens three Radix Selects (`language-select`, `voice-select`,
> `format-select`) rather than four. The rule itself is untouched — it keys on
> `[data-scroll-locked]`, not on the number of pickers — but the rows below that say “four”
> describe the configuration as measured.

## TL;DR

The bug is **not** the scrollbar disappearing. In this app the scrollbar **never** disappears:

* `src/app/globals.css` puts `overflow-x: hidden` on **`<html>`**. Per the CSS Overflow viewport-propagation
  rules, the body's overflow only propagates to the viewport when the root (`html`) contributes `visible`
  overflow. Because `html` is not `visible`, `body { overflow: hidden }` (what react-remove-scroll applies)
  stays on the body box and the **root scrollbar owned by `<html>` is never removed**.
* `react-remove-scroll@2.7.2` / `react-remove-scroll-bar@2.3.8` measure the scrollbar on **every lock**
  (`getGapWidth = max(0, innerWidth − documentElement.clientWidth + bodyMarginRight − bodyMarginLeft)`)
  and unconditionally write `body[data-scroll-locked] { margin-right: 17px !important; … }`.
* Result: the body's content box narrows by 17px while nothing needed compensating → the page shifts
  left (centred content by ~8.5px, right-anchored content by 17px) and snaps back on close.

Measured on `/voice` with the "Language" Select open — see evidence table below.

## Evidence (measured, not inferred)

| State | `innerWidth` | `documentElement.clientWidth` | scrollbar space | body `margin-right` | `<header>` width | `<h1>` left |
|---|---|---|---|---|---|---|
| closed (baseline) | 1280 | 1263 | 17 | 0px | 1263.20 | 247.60 |
| Radix Select open | 1280 | **1263** (scrollbar still rendered) | **17** | **17px** | **1246.20** | **239.10** |

Other measurements in the same open state:

* `body[data-scroll-locked]="1"`, `body.style = "pointer-events: none"`, body `overflow-y: hidden`, `position: relative`.
* Injected stylesheet (removed again on close):
  `.with-scroll-bars-hidden{overflow:hidden!important;padding-right:17px!important}` and
  `body[data-scroll-locked]{overflow:hidden!important;overscroll-behavior:contain;position:relative!important;padding-left:0;padding-top:0;padding-right:0;margin-left:0;margin-top:0;margin-right:17px!important}`.
* A `position: fixed` probe element did **not** move (left 1262.20 in both states) → the viewport/layout
  viewport was unchanged, i.e. the scrollbar was never removed.
* Programmatic scroll was blocked (`window.scrollTo(0, 400)` → `scrollY` 0), so the lock "works" — it just
  compensates for a scrollbar it did not remove.

Isolation A/B on the same page (inline overrides, then reverted):

| Configuration | `body{overflow:hidden}` applied | `documentElement.clientWidth` | fixed probe left |
|---|---|---|---|
| plain document (`html`/`body` `overflow-x` neutralised) | yes | **1280** (scrollbar removed) | 1279 (viewport widened) |
| app CSS (`html{overflow-x:hidden}`) | yes | **1263** (scrollbar kept) | 1262.2 |
| `html{overflow-x:clip}` + body hidden | yes | **1263** (scrollbar kept) | 1262.2 |

→ Confirms (a) the classic pattern works without the `html` rule, (b) `globals.css`'s `html { overflow-x: hidden }`
is the trigger, and (c) switching it to `clip` does **not** help (the scrollbar is still kept).

## Installed scroll-lock stack

| Package | Declared | Installed |
|---|---|---|
| `@radix-ui/react-select` | ^2.1.2 | 2.3.7 |
| `@radix-ui/react-dialog` | ^1.1.2 | 1.1.23 |
| `@radix-ui/react-popover` | ^1.1.2 | 1.1.23 |
| `@radix-ui/react-dropdown-menu` | ^2.1.2 | 2.1.24 (via `@radix-ui/react-menu` 2.1.24) |
| `react-remove-scroll` | transitive only (not in package.json) | 2.7.2 |
| `react-remove-scroll-bar` | transitive | 2.3.8 |
| `react-style-singleton` | transitive | 2.2.3 |

Only `@radix-ui/react-dialog`, `react-menu`, `react-popover` and `react-select` import `react-remove-scroll`.
Tooltip, HoverCard, NavigationMenu and Toast do **not** lock scroll. No `scrollbar-gutter` awareness exists
anywhere in the installed scroll-lock code (0 grep matches), so the library cannot be told to skip
compensation via CSS. `@radix-ui/react-select@2.3.7` has **no `modal` prop gate** for `RemoveScroll` — every
Select open locks the body (`src/components/ui/select.tsx` passes nothing, `position="popper"`).

## Component inventory

| Component | File | Library | Used in | Shifts? | Evidence |
|---|---|---|---|---|---|
| `SpeechStudio` — Language / Gender / Voice / Format Selects | `src/domains/voice/components/tts/SpeechStudio.tsx` (L365–408) | Radix Select 2.3.7 → react-remove-scroll 2.7.2 | **Voice** (`/voice`) | **Yes — measured** | header 1263.2→1246.2, `<h1>` 247.6→239.1, body `margin-right` 17px |
| `@/components/ui/select` (shadcn wrapper) | `src/components/ui/select.tsx` | Radix Select | shared primitive | Yes (when open) | no `modal`/`preventScroll` prop passed; Radix renders `RemoveScroll` unconditionally |
| `OptSelect` (developer tool option bars) | `src/components/developers/tools/options-controls.tsx` (L37–61) → 13 files in `src/lib/developers/tools/` (ai, css, database, datetime, encoding, git, html, javascript, json, network, security, seo, text) | Radix Select | **Developers** (`/developers/<tool>`) | Yes (same code path; not re-measured — dev route compile timed out) | identical wrapper + same global CSS |
| Colors tool controls | `src/domains/colors/registry/impl/{index,extra,extra2,ten-color-palette}.tsx` | Radix Select | **Colors** (`/colors/<tool>`) | Likely (same path) | grep: imports `@/components/ui/select` |
| `PregnancyWeightGainCalculator`, `InventoryTurnoverCalculator` | `src/domains/calculator/components/…` | Radix Select | **Calculator** | Likely (same path) | imports `@/components/ui/select`; routed via `app/calculator/lazyComponents.tsx` |
| Finance post form | `src/domains/finance/admin/post-form.tsx` (L154–193) | Radix Select | **Finance** (admin only) | Likely (same path) | 4 Selects |
| Tooltip provider | `src/app/pdf/ClientLayout.tsx` | Radix Tooltip | PDF | **No** | Tooltip does not import react-remove-scroll |
| Dialog / AlertDialog / Sheet / Command / Popover / DropdownMenu / ContextMenu / Menubar | `src/components/ui/*.tsx` | Radix (+ vaul for drawer) | **unused by app pages** (only referenced inside `ui/` boilerplate) | **Yes if ever used** | dialog/menu/popover import react-remove-scroll; Sheet wraps Radix Dialog; Drawer wraps vaul; Sidebar/Command/Carousel/Chart unused |
| PDF page-preview modal | `src/domains/pdf/lib/bento/utils/page-preview.ts` L118 / L127 | hand-rolled: `document.body.style.overflow='hidden'` + `''` | **PDF** | **No today** (no compensation, and `body{overflow:hidden}` cannot remove the root scrollbar) | would start jumping if `html{overflow-x:hidden}` were removed |
| Native `<select>` elements | ~902 occurrences across `src/domains/**` | browser native | all domains | **No** | native selects never lock body scroll |
| `Header` mobile menu | `src/components/Header.tsx` L109 | none (no lock) | shared | No | in-flow panel, does not lock scroll |
| Fixed overlays (floating preview button, PDF mobile bars, writing distraction-free editor) | `components/tools/shared/FilePreviewPanel.tsx` L315, `domains/pdf/components/PdfCropPreview.tsx` L456, `domains/pdf/lib/bento/*`, `domains/writing/components/tools/DistractionFreeEditor.tsx` L97 | none | PDF, Writing | Not today | they are the elements that *would* jump 17px under the alternative fix |

## Voice category specifics

* The Voice category has exactly **one real page**: `/voice`. `src/domains/voice/registry.ts` exports
  `CATEGORIES = []`, so every `/voice/<slug>` URL renders the 404 page (verified:
  `/voice/text-to-speech` → "404 - Page Not Found"). There are no per-tool voice pages to fix.
* `/voice` is tall (scrollHeight 5114px vs 800px viewport) → a vertical scrollbar is always present, which
  is why the bug shows here; it also means the bug cannot be avoided by the "no scrollbar" case.
* `SpeechStudio` uses **Radix Select, not native `<select>`** for all four pickers
  (`data-testid` = `language-select`, `gender-select`, `voice-select`, `format-select`); "Select language"
  is the placeholder on L367. Every one of the four triggers triggers the shift.
* There are **no speed or pitch selectors** in the Voice implementation — the only range input is the
  `<audio>` seek slider. Language, Voice and Format are the complete control set (a Gender select was
  part of it when this was measured; it has since been removed).
* No custom modal/settings panel exists in the Voice category, and no `position: fixed` element exists on
  `/voice` (only the sticky site header).

## Do fixed / sticky elements shift differently?

Yes — they already do, and that is why it looks worse than a uniform shift:

* The **sticky** site header (`src/components/Header.tsx` L42, `sticky top-0`) is in-flow, so it is narrowed
  to the body's new width: left edge pinned at 0, right edge moves 17px left, so its right-aligned nav and
  the "Explore Tools" CTA jump 17px while centred content (`<h1>`, `<h2>`) jumps only 8.5px.
* `position: fixed` elements did **not** move at all under the current CSS (probe stayed at left 1262.20):
  fixed boxes are laid out against the viewport, which never changed. Fixed elements exist on PDF
  (`FilePreviewPanel` floating button, `PdfCropPreview` mobile bar, bento modals) and Writing
  (`DistractionFreeEditor`), so on those pages the in-flow content shifts while the floating UI stays put —
  the worst-looking variant.
* Under the alternative root-cause fix (below) the relationship inverts: in-flow content stays put and
  **fixed** elements would jump 17px.

## Recommended fix (minimal, global)

**Fix A — one rule at the end of `src/app/globals.css` (top level, *not* inside `@layer base`):**

```css
/* Radix/react-remove-scroll always compensates for a scrollbar that this app never hides:
   globals.css gives <html> `overflow-x: hidden`, so the root scrollbar stays rendered while
   `body[data-scroll-locked]` is applied. react-remove-scroll measures the 17px scrollbar and adds
   `margin-right: 17px !important` to <body> anyway, narrowing the page and shifting it sideways.
   The `html` prefix is required: specificity must beat `body[data-scroll-locked]`, and the library
   injects its stylesheet into <head> at lock time (i.e. after this file). */
html body[data-scroll-locked] {
  margin-right: 0 !important;
}
```

Verified with the exact rule injected before a lock, RRS's stylesheet re-injected afterwards
(head index 24 vs 25):

| Rule in place during a lock | body `margin-right` | body width | `<header>` width | `<h1>` left | lock active | listbox open | scroll blocked |
|---|---|---|---|---|---|---|---|
| none (today) | 17px | 1246 | 1246.2 | 239.1 | yes | yes | yes |
| `body[data-scroll-locked]{margin-right:0!important}` (naive) | 17px | 1246 | 1246.2 | 239.1 | yes | yes | yes |
| `html body[data-scroll-locked]{margin-right:0!important}` | **0px** | **1263** | **1263.2** | **247.6** | yes | yes | yes |

The naive equal-specificity rule **loses** (the library's later stylesheet wins the tie), so the `html`
prefix is not cosmetic. Nothing else changes: the scroll lock, focus trap and dismiss behaviour are intact,
and pages with no scrollbar (`gap = 0`) are unaffected.

**Fix B — root cause, only if you want the scrollbar genuinely hidden while an overlay is open:**
delete `overflow-x: hidden` from the `html` selector in `src/app/globals.css` (keep it on `body`), so the
body's overflow propagates to the viewport again. Simulated and measured on `/voice`: with the Select open,
`documentElement.clientWidth` became 1280 (scrollbar removed), `body` width 1263, header 1263.0, `<h1>` left
247.5 → no shift. Caveats: (1) the code comment says the `html` rule exists for iOS Safari viewport
expansion, so that needs device re-testing; (2) every `position: fixed` element would then jump 17px while an
overlay is open (measured: probe 1262.2 → 1279); (3) the hand-rolled PDF lock in `page-preview.ts` would
start hiding the scrollbar with no compensation, adding a new shift there.

**Do not use `html { scrollbar-gutter: stable }` here** (the originally preferred solution): measured on
`/voice` with the gutter applied, the gap stays 17px, react-remove-scroll still adds `margin-right: 17px`,
and the shift is unchanged (header 1263.2 → 1246.2, `<h1>` 247.6 → 239.1). It also has a side effect on
non-scrollable pages: on `/voice/text-to-speech` (404, no scrollbar) body width went 1280 → 1263.2 with the
gutter, while `documentElement.clientWidth` stayed 1280.

## Double-compensation risk

* **With the current `html { overflow-x: hidden }` + Fix A:** none. The scrollbar is never removed, so the
  measured gap is exactly the real scrollbar width and Fix A only removes the spurious `margin-right`.
* **Globally, the gutter + react-remove-scroll combination is only safe by accident here.** In Chromium the
  gutter is *not* reflected in `documentElement.clientWidth` (measured: 1280 on a page whose body was already
  narrowed to 1263.2 by `scrollbar-gutter: stable`), so `getGapWidth` returns 0 on pages without a scrollbar
  and no double margin is applied. On an engine that reports the reserved gutter through `clientWidth`, the
  same combination would reserve the gutter *and* add the body `margin-right` (17 + 17) and shift content the
  other way. Fix A removes that class of risk entirely by zeroing the compensation.
* **If Fix B (or any future removal of the `html` rule) is applied, do not add `scrollbar-gutter: stable`:**
  there the lock removes the scrollbar for real, the gutter would keep reserving it, and the compensation
  would then be doubled.

## Not changed

No source file was modified. All measurements were made in the running dev server's browser tab with
temporary, reverted inline styles/`<style>` probes (page reloaded afterwards; tab left clean on `/voice`).
`git` was not touched. (The audit findings above are preserved as written; the fix that followed is in
“Fix applied and verified” below.)

---

# Fix applied and verified

Applied 2026-10-06. **One rule**, appended at the very end of `src/app/globals.css` (line 754), at top level
so it is **unlayered** — it must not sit inside `@layer base`, because unlayered declarations beat every
layered one regardless of specificity, and the library's stylesheet is injected after this file at lock time.
No component was touched and no other rule was added (`scrollbar-gutter` was explicitly rejected, see above).

```css
html body[data-scroll-locked] {
  margin-right: 0 !important;
}
```

The `html` prefix is functionally required: the equal-specificity `body[data-scroll-locked]{margin-right:0}`
form was measured to lose the tie against react-remove-scroll's injected stylesheet.

## Coverage

`@/components/ui/select` (the Radix Select wrapper, the **only** scroll-locking primitive any app page
imports) is imported by exactly 9 files:

| File | Domain |
|---|---|
| `src/domains/voice/components/tts/SpeechStudio.tsx` | Voice (`/voice`) — 4 pickers |
| `src/components/developers/tools/options-controls.tsx` (`OptSelect`) | Developers — shared by 13 tools in `src/lib/developers/tools/` |
| `src/domains/colors/registry/impl/{index,extra,extra2,ten-color-palette}.tsx` | Colors — 4 registry impls |
| `src/domains/calculator/components/{PregnancyWeightGain,InventoryTurnover}Calculator.tsx` | Calculator |
| `src/domains/finance/admin/post-form.tsx` | Finance admin |

Everything else that can lock scroll (Dialog, AlertDialog, Sheet, Command, Popover, DropdownMenu,
ContextMenu, Menubar, Drawer/vaul) has **zero importers outside `src/components/ui/`** — verified by grep —
so no app route can reach it today. `ui/tooltip` (used by `src/app/pdf/ClientLayout.tsx`) does not lock scroll.

## Measurements

Chromium, dev server `localhost:3002`, viewport **1280×800**, vertical classic scrollbar measuring **17px**
(`innerWidth − documentElement.clientWidth = 17`). “Shift” is the change in the `<header>` width and in the
first `<h1>` left edge between overlay closed and overlay open; every open state below was confirmed to still
lock scroll (`body[data-scroll-locked]="1"`, body `overflow: hidden`, `position: relative`).

| Category | Page | Overlay component | Measured? | Shift closed → open (px) | Result |
|---|---|---|---|---|---|
| Voice | `/voice` | Radix Select ×4 (`language-select`, `gender-select`, `voice-select`, `format-select`) | **Yes — all 4** | header 1263.2 → 1263.2 (0) · h1 247.6 → 247.6 (0) · body margin-right 0 → 0 | **Fixed** |
| Developers | `/developers/css-triangle-generator` | `OptSelect` (Radix Select, `dir`) | **Yes** | header 1263.2 → 1263.2 (0) · h1 88 → 88 (0) · margin-right 0 → 0 | **Fixed** |
| Colors | `/colors/10-color-palette-generator` | Radix Select (`kind`) | **Yes** | header 1263.2 → 1263.2 (0) · h1 24 → 24 (0) · margin-right 0 → 0 | **Fixed** |
| Calculator | `/calculator/pregnancy-weight-gain-calculator` | Radix Select | **Yes** | header 1263.2 → 1263.2 (0) · h1 24 → 24 (0) · margin-right 0 → 0 | **Fixed** |
| Calculator | `/calculator/inventory-turnover-calculator` | Radix Select | **Yes** | header 1263.2 → 1263.2 (0) · h1 24 → 24 (0) · margin-right 0 → 0 | **Fixed** |
| Writing | `/writing/abstract-generator` | none — native `<select data-testid="in-band">` | **Yes** (opened) | header 1263.2 → 1263.2 (0) · h1 24 → 24 (0) · `data-scroll-locked` never set | **No overlay exists → exempt** |
| CAD | `/cad/scale-factor-calculator` | none | **Yes** (closed state) | header 1263.2 · h1 24 · 0 `[data-state]` nodes, 0 Radix poppers, only a native `<select>` | **No overlay exists → exempt** |
| PDF | `/pdf/split` | none from Radix; hand-rolled modal (`page-preview.ts` L118/L127) | **Partly** (modal path simulated) | header 1263.2 → 1263.2 (0) · h1 319.6 → 319.6 (0) · margin-right 0 → 0 | **Unchanged** |
| Finance admin | `/finance/admin/posts/new` | Radix Select ×4 (`post-form.tsx`) | **NOT MEASURED** | — | Route returns **403** (see below) |
| — (unused) | any route | Dialog / Popover / DropdownMenu / Sheet / vaul Drawer | **NOT MEASURED** | — | No route imports them, so there is nothing to open |

In every measured open state the served rule list contained **both** our
`html body[data-scroll-locked] { margin-right: 0px !important; }` and the library's
`body[data-scroll-locked] { … margin-right: 17px !important; }` — ours wins, computed body `margin-right`
stays `0px` while the body is locked.

Selection was also exercised in each measured overlay and still works: `voice-select` → "Ryan — High
fidelity ★", `OptSelect` → "Down", Colors → "Triadic", pregnancy → "Yes", inventory → "Monthly"; each one
closed the listbox and removed `data-scroll-locked` cleanly.

### Why Finance admin is not measured

`src/middleware.ts` gates `/finance/admin/:path*` with `adminGate(request, process.env.ADMIN_SECRET)`, which is
**fail-closed**: with no `ADMIN_SECRET` configured it returns 403 for every request (`src/lib/adminAuth.ts`).
Confirmed against the running server: `/finance/admin/posts/new` → **403**, `/finance/admin` → **403**. The
page cannot be rendered in a browser without the secret, and the fix is a global CSS rule that applies to that
component identically (same `@/components/ui/select` wrapper), so it is covered by construction but **not
measured**.

### Why the PDF modal is only partly measured

The modal opens from `showPreview()` after a PDF is loaded, which needs a file upload — not possible with the
browser tooling used here. Instead the modal's exact code path was reproduced on the live `/pdf/split` page
(`document.body.style.overflow = 'hidden'`, measure, then `''`): `data-scroll-locked` is never set, so
`html body[data-scroll-locked]` **does not match** (`body.matches(...)` → `false`), body `margin-right` stayed
`0px` and header/h1 positions were identical before, during and after. Behaviour is unchanged by the fix.

## Regression checks

| Check | Configuration | Closed | Open | Verdict |
|---|---|---|---|---|
| No scrollbar at all | `1280×1600` viewport on `/calculator/inventory-turnover-calculator` (scrollHeight 1600 = innerHeight, `innerWidth − clientWidth = 0`) | `margin-right` 0px · clientWidth 1280 · header 1280 · h1 24 | library computed `--removed-body-scroll-bar-size: 0px`; `margin-right` 0px · clientWidth 1280 · header 1280 · h1 24 | **No shift** |
| Mobile width | `390×800` viewport, same page, overlay open | 16px scrollbar · clientWidth 374 · header 373.6 · h1 24 · `margin-right` 0px | library wrote `margin-right: 16px !important`; computed `margin-right` **0px** · clientWidth 374 · header 373.6 · h1 24 | **No shift** |
| PDF preview modal | `/pdf/split`, modal inline-style path reproduced | `margin-right` 0px · clientWidth 1263 · header 1263.2 · h1 319.6 | body `overflow: hidden` applied; `margin-right` 0px · clientWidth 1263 · header 1263.2 · h1 319.6 · selector does not match | **Unchanged** |

The mobile row is the important one: it proves the fix is not “ignore the compensation” but “the root
scrollbar was never removed, so compensation must not be applied” — the library still measures 16px and still
writes it, and the rule still zeroes it.

## Step-4 sweep: other scroll-lock paths

| Path | Where | Covered by the fix? | Verdict |
|---|---|---|---|
| `document.body.style.overflow = 'hidden'` / `''` | `src/domains/pdf/lib/bento/utils/page-preview.ts` L118 / L127 | N/A — never sets `data-scroll-locked` | Pre-existing **no shift** (already documented in the audit); unchanged by the fix |
| `body.classList.add/remove('fading')` | `src/domains/pdf/lib/bento/logic/edit-pdf-text-dock.ts` L432/436, `public/edit-pdf-viewer/edit-pdf-text-dock.js` L387/391, `edit-pdf-text-page.js` L438/442 | N/A | Font-fade animation class (`.dockbody.fading`), not scroll-related |
| `documentElement.classList.toggle('dark')` | `src/domains/colors/components/theme-toggle.tsx` L15/21 | N/A | Dark-mode class only |
| Per-element `style.overflow = 'hidden'` | `src/domains/pdf/lib/bento/logic/form-creator.ts` | N/A | Element-scoped, not the viewport |
| Other overlay libraries | headlessui, MUI, Mantine, react-aria, react-modal, framer-motion, @floating-ui, react-select, `ui/carousel` | N/A | **0 files import any of them**; `vaul` appears in exactly one file, `src/components/ui/drawer.tsx`, which itself has no importers |
| Route-level `layout.tsx` overriding overflow | `src/app/**/layout.tsx` | Premise check | **None** touches `overflow`; no other CSS file defines `html {}` / `body {}`, so `html { overflow-x: hidden }` (line 198–203, inside `@layer base`) is the single root rule the fix relies on |
| Other `overflow-x: hidden` occurrences | `globals.css` L355 (`.container-page`), L367 (`.container-page .grid > *`) | N/A | Element-scoped; do not affect the root scrollbar |

## Tooling checks

| Check | Command | Result |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | **3 errors, all pre-existing and unrelated** — `src/domains/calculator/components/CarResaleValueCalculator.new.tsx` L153 (TS2367) and L388 (TS2322), `src/domains/calculator/components/HoursCalculator.tsx` L397 (TS2322); local `CompactInputProps` mismatches. Both files were last modified 2026-09-27/28; the only file this task changed is `globals.css` (CSS cannot cause TS errors). Not touched — out of scope. |
| Lint | `npm run lint` (`next lint`) | **Not runnable**: this checkout has no ESLint config at all (no `.eslintrc*`, no `eslint.config.*`), so `next lint` opens the interactive “How would you like to configure ESLint?” wizard and exits 1. `next.config.*` sets `eslint.ignoreDuringBuilds: true`, and `.husky/pre-push` runs `tsc --noEmit` plus registry checks — no lint step. No config was created (out of scope, and this change contains no JS/TS). |

## Limits of this verification

* All measurements are **Chromium on Windows with a classic 17px scrollbar**. Firefox, Safari and iOS
  (where scrollbars are overlay-type, so the measured gap is 0) were not exercised.
* Finance admin was not rendered (403, no `ADMIN_SECRET`), and the PDF modal was verified through its code
  path rather than a UI-triggered upload.
* The fix depends on `html` keeping `overflow-x: hidden`. If that root rule is ever removed (Fix B), this
  rule should be re-evaluated together with `scrollbar-gutter` — see “Double-compensation risk” above.
