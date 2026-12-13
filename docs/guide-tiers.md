# Calculator Guide Tiers (`hidden` / `holdback` / `indexed`)

Calculator indexability is governed by the committed snapshot in [src/lib/tools/guide-tiers.json](../src/lib/tools/guide-tiers.json) and the rules in [src/lib/tools/guideTiers.ts](../src/lib/tools/guideTiers.ts). Registry `status` flags remain unchanged.

## Tier Rules

- **`HIDE_BELOW = 100`** (`guide_words < 100` and `total_words < 400`): classified as **`hidden`**. `isLiveTool` returns `false`, so the page drops from `live-manifest.json`, sitemaps, grids, and client search, and returns **410 Gone** via middleware.
- **Total-word exception** (`guide_words < 100` and `total_words >= 400`): classified as **`holdback`** rather than `hidden` so reference/table-heavy tools stay usable.
- **`HOLDBACK_BELOW = 200`** (`100 <= guide_words < 200`): classified as **`holdback`**. `isHeldBack("calculator", slug)` returns `true`, so the page stays live (`200`) and visible in grids/search, emits `robots: { index: false, follow: true }`, is excluded from sitemaps, and returns `false` from `isAdEligible`.
- **`indexed`** (`guide_words >= 200`): live, indexed, sitemapped, and ad-eligible (subject to normal domain/canonical checks).

## Re-measuring Specific Slugs and Moving Back to `indexed`

1. Write or expand the calculator guide copy inside its component under `src/domains/calculator/components/`.
2. Start the dev server (`npm run dev`) and measure the updated slugs into a CSV (`slug,category,status,total_words,guide_words` columns) — for example with the counter helper using `--slugs` or by checking those routes locally.
3. Update only the re-measured slugs in `src/lib/tools/guide-tiers.json` using `--slugs`:

   ```bash
   npx tsx scripts/build-guide-tiers.ts --csv C:\tmp\recheck.csv --slugs slug-one,slug-two
   ```

4. Regenerate the live manifest and run verification:

   ```bash
   npm run manifest:gen
   npx tsc --noEmit
   npx tsx scripts/test-410.ts
   npm run sitemaps:check
   ```

5. If any slug was previously **`hidden`** (`410`) and has now moved to **`holdback`** or **`indexed`**, verify whether any internal links to it remain or can now be restored, then commit `src/lib/tools/guide-tiers.json` and `src/generated/live-manifest.json`.
