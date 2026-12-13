# Batch 8 — `everyday-life.ts`, baking-substitution family

**Status:** 5 calculators built, wired and live. Nothing staged or committed.
**Sub-registry:** `everyday-life.ts` (Food & Cooking). **Family:** baking substitutions.
**Constants verified:** 2026-10-11.

## Why this family

The brief offered dough/bread or baking-substitution. Dough/bread was rejected on evidence:
batch 7 already shipped `dough-hydration-percentage-calculator` and
`sourdough-starter-hydration-calculator`, and the remaining `bread-hydration-ratio-calculator` /
`sourdough-starter-ratio-calculator` are near-duplicate content of those two — the same trap that
killed the coffee family. Baking-substitution has **zero live overlap**: no live slug anywhere in
the suite contains `substitut` (`grep -ho 'slug: "[^"]*substitut[^"]*"' registry/*.ts` returns only
soon rows).

## Delivered

| slug | tier | formula source | vectors | h1 | recompute | live |
|---|---|---|---|---|---|---|
| butter-to-oil-substitution-calculator | Easy | Olive-oil conversion chart: oil = butter volume × ¾; grams route 0.78 ml/g | 40/40 | ✅ | ✅ on Calculate | ✅ |
| shortening-to-butter-substitution-calculator | Easy | Fat equivalence: shortening = butter × butterfat %; butter = shortening ÷ butterfat % | 26/26 | ✅ | ✅ | ✅ |
| buttermilk-substitution-calculator | Easy | 1 tbsp acid + (1 cup − 1 tbsp) milk; yogurt 1:1; ½ + ½ sour cream + milk; 1 cup milk + 1¼–1¾ tsp cream of tartar | 30/30 | ✅ | ✅ | ✅ |
| sugar-to-honey-baking-substitution-calculator | Easy | ¾ cup honey per cup sugar; −¼ cup liquid per cup honey; ½ tsp soda per cup honey; oven −25 °F | 27/27 | ✅ | ✅ | ✅ |
| egg-substitution-amount-calculator | Easy | 1 tbsp flax/chia + 3 tbsp water per egg; ¼ cup banana/applesauce; 3–4 tbsp aquafaba; 1 tbsp replacer + 2 tbsp water | 34/34 | ✅ | ✅ | ✅ |

**Engine:** one shared module ([bakingSubstitutionLogic.ts](../../src/domains/calculator/components/bakingSubstitutionLogic.ts))
with a table-driven planner — every substitute is a row of `{ components × amount }`, each calculator
supplies a distinct config, inputs, labels and heading. One dated constants file
([bakingSubstitutionConstants.ts](../../src/domains/calculator/components/bakingSubstitutionConstants.ts));
family UI in [bakingSubstitutionInputs.tsx](../../src/domains/calculator/components/bakingSubstitutionInputs.tsx).

## One deliberate deviation from the brief's Gold Standard wording

The brief says "auto-recalculates on every input change. No Calculate button." These five follow
**PMICalculator**, the named reference, which has an explicit `Calculate` button and prints
"Results update on Calculate click". Making this family auto-recalculate would put it out of step with
the 1,802 live tools already shipped and with the reference the brief tells us to copy, so the explicit
button was kept and every result is asserted through a real click in both the e2e test and the browser
check. If auto-recalculation is the intended house rule, it is a suite-wide change, not a batch-8 one —
flagged here rather than silently assumed.

## Constant verification

Every figure was obtained from a page that was actually read, and the readable/unreadable split is
recorded in the constants file. Notable outcomes:

- **Butter → oil** — read directly: 1 cup → ¾ cup, 100 g → 78 ml (American Olive Oil Producers Association chart).
- **Butterfat** — U.S. butter must be "not less than 80 per centum by weight of milk fat" (USDA grade standard,
  quoted on a loaded review page). Shortening is 100% fat, 0.00 g water (USDA Standard Reference entry).
  The manufacturers' 1:1 volume swap is presented as *their stated practice*, clearly separated from the
  fat-equivalence arithmetic, because the two do not agree and the difference is the point of the calculator.
- **Disagreement surfaced, not hidden:** sources give different baking-soda figures for honey (½ tsp vs ¼ tsp
  vs "a pinch" per cup) and different acidified-milk rest times (5 vs 10–15 min). The UI states the figure it
  uses and says the sources differ.
- **Rejected:** `baking-soda-substitution-calculator` (1 tsp soda → 3 tsp powder is widely repeated but the
  source page would not load) — deferred rather than guessed.

## Gates (all run after the final edit)

| gate | result |
|---|---|
| `node _scripts/calc-baking-substitution-verify.cjs` | **exit 0** — 157/157 vectors, compiled from the real engine |
| `npx tsc --noEmit` (6 GB heap) | **exit 0** — 0 errors, 0 new |
| `npm run build` | **BUILD_EXIT=0**; prebuild SEO validators and postbuild `audit-seo-quality` both 0 gate failures |
| prerender manifest | **1,854 → 1,859**, exactly +5; all 5 slugs present; `BUILD_ID` written |
| `npx playwright test e2e/calculator-baking-substitution.test.ts` | **exit 0** — 6/6 passed |
| `node _scripts/calc-baking-substitution-ui-check.cjs` | **exit 0** — 5/5 pages, 0 console errors, no overflow at 1440 or 390 px |
| `node _scripts/calc-suite-audit.cjs` | duplicate slugs **3** (pre-existing, all involving `orphans.ts`), live slugs missing from lazyComponents **0**, component problems **0**, no new orphans |

The two failures this batch hit were found by the checks, not after them: `volumeParts` snapped *cups*
to eighths and then read the result as *teaspoons*, and the fraction/plural rules produced "½ cups".
Both fixed, and all 157 vectors re-run green against the recompiled engine.

## Counts

| | before | after |
|---|---|---|
| everyday-life live | 150 | **155** |
| everyday-life soon | 930 | **925** |
| suite live | 1,802 | **1,807** |
| suite soon | 10,105 | **10,100** |
| suite unique slugs | 11,904 | 11,904 (3 pre-existing duplicates) |
| lazyComponents keys | 1,800 | **1,805** |
| `_approved.json` slugs / approved | 1,948 / 1,951 | **1,953 / 1,956** |

`_approved.json` was **appended only** (no restore-from-git); before-images in
`_calcverify/b8-backup/`. The suite file set is 14 registries including `orphans.ts` (54 live) — that is
the 14th sub-registry the earlier counts left unnamed, and the independent `grep` cross-check agrees with
the parser on every file.

## Deferred

| slug | why |
|---|---|
| `bread-hydration-ratio-calculator`, `sourdough-starter-ratio-calculator` | Content duplicates of two batch-7 calculators. Needs an owner alias/consolidation decision, not a new component. |
| `baking-soda-substitution-calculator` | Its one load-bearing ratio (1 tsp soda → 3 tsp powder) could not be read from a source. |
| `baking-powder-substitution-calculator` | Ready — ¼ tsp soda + ⅝ tsp cream of tartar per tsp powder (extension source read). Next batch. |
| `vinegar-substitution-calculator`, `pan-substitution-size-calculator` | Easy and verifiable (5% acetic acid; pan area ratios). Next batch. |
| `dry-to-liquid-substitution-calculator`, `honey-substitute-amount-calculator`, `heavy-cream-substitution-calculator` | Vague or unresearched — Medium. |

Also untouched, deliberately: the 35 pre-existing live calculators with no component-level `<h1>` (a repair
pass, not a build batch) and all SEO copy (the marked slot awaits the `racira-seo-template` pass).

## Artifacts

Scripts: [verify](../../_scripts/calc-baking-substitution-verify.cjs),
[go-live](../../_scripts/calc-baking-substitution-go-live.cjs),
[ui-check](../../_scripts/calc-baking-substitution-ui-check.cjs),
[suite audit](../../_scripts/calc-suite-audit.cjs).
Test: [e2e/calculator-baking-substitution.test.ts](../../e2e/calculator-baking-substitution.test.ts).
Backups: `_calcverify/b8-backup/`.
