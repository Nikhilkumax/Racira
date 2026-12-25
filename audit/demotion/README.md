# Calculator Demotion & Promotion Guide

## Overview
Publicly visible calculators are controlled by the allowlist in `src/domains/calculator/allowlist.ts` (`CALCULATOR_ALLOWLIST`), enforced centrally in `isLiveTool(tool, "calculator")` in `src/lib/tools/liveToolFilters.ts`.

- **Staying tools (117):** Return HTTP `200`, appear in grids, search, related tools, and sitemaps.
- **Hidden tools, their aliases, and coming-soon URLs:** Return HTTP `404` and are excluded from sitemaps, search, grids, and related-tool lists.
- **Aliases of staying tools:** Keep their `301` redirect / canonical behavior.

## Preview Hidden Tools Locally
In local development only (`NODE_ENV !== "production"`):

```bash
SHOW_HIDDEN_CALCULATORS=true npm run dev
```

`SHOW_HIDDEN_CALCULATORS` has **no effect** in production builds (`NODE_ENV === "production"`).

## How to Fix and Promote a Demoted Tool
1. Check `audit/demotion/demoted.csv` for the tool's `reason` and `missing_items`.
2. Ensure the tool has:
   - A working component wired in `src/app/calculator/lazyComponents.tsx`
   - `status: "live"` in its registry file under `src/domains/calculator/registry/`
   - Adequate guide content (not in `guide-tiers.json` `hidden`)
   - No internal links to hidden calculators
3. Add the tool's canonical slug to `CALCULATOR_ALLOWLIST` in `src/domains/calculator/allowlist.ts`.
4. Regenerate the live manifest and run a production build + verification:
   ```bash
   npx tsx scripts/generate-live-manifest.ts
   npm run build
   ```
5. Verify the promoted URL returns `200`, appears in `/api/calculator-search` and the calculator sitemap, and has no broken internal links.
