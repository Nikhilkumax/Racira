# Platform Page Margin Rule

All categories and domains on Racira share **one page margin**.

## The Rule

- **The left edge is fixed.** Every page header, content section, and footer starts on the same left container edge.
- **Narrow blocks stay left-aligned.** When a block is narrower than the container (such as article prose, hero images, or legal text), it stays aligned to the left edge and leaves the extra space empty on the right. Never center narrow blocks with `mx-auto`, never crop them, and never squeeze or stretch content to fill.
- **Full-width blocks fill the container.** Headers, footers, card grids, listing pages, and featured strips span the full container width.

## Platform Container Values

Defined in `src/app/globals.css` as `.racira-page-container`:

```css
.racira-page-container {
  @apply mx-auto max-w-7xl px-6;
  width: 100%;
  overflow: visible;
}
```

- **Max width:** `80rem` (`1280px`) across all breakpoints (`max-w-7xl`).
- **Horizontal padding:** `1.5rem` (`24px`) on left and right at all breakpoints (`px-6`).
- **Content width:** `1232px` at viewports `>= 1280px`; `100vw - 48px` below `1280px`.

## Block Widths (Finance Reference)

- **Full-width (1232px max):** `FinanceHeader`, `SiteFooter`, homepage featured card and topic pills, `/finance/blog` index grid, category/tag/author grids, and the Keep Reading grid.
- **Narrow-measure (left-aligned inside the container):**
  - Article hero image & byline row: `960px` (`max-w-[960px]`)
  - Article 2-column grid: `720px` text column + `64px` gap + `336px` sticky rail (`1120px` total at `xl`)
  - End-of-article stack & compact author block: `720px` (`max-w-[720px]`)
  - Legal / Editorial prose: `70ch` (`max-w-[70ch]`)

## Adding a New Page or Section

1. Wrap every section in the domain's container component (e.g., `FinanceContainer`, which renders `.racira-page-container`).
2. Never add a page-level `max-w-*`, horizontal `px-*`, or `mx-auto` outside the shared container.
3. For narrow-measure blocks, set `max-w-[...]` without `mx-auto` so the left edge stays pinned.

## What Not to Do

- Do not invent per-page container widths or breakpoint padding overrides.
- Do not re-center narrow blocks with `mx-auto`.
- Do not modify `.racira-page-container` in `src/app/globals.css` without explicit owner approval.

## Verification & Check Script

Run `npm run check:page-margin` (`scripts/check-page-margin.mjs`) to verify Finance has no page-level `max-w-[...]` containers outside `FinanceContainer`, no `mx-auto` on article-measure blocks, and no references to the old `1120px` container.

**New-page checklist:** Verify that the header logo, main content, and footer share the exact same left edge at `1536` (DPR `1.25`), `1366`, `1024`, `768`, and `390`, with zero horizontal overflow at `390px`.
