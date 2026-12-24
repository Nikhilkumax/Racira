## Page margin rule

All pages on Racira share one platform container (`.racira-page-container`) with a fixed left edge: narrow blocks stay left-aligned with empty space on the right (never centered with `mx-auto`), while headers, footers, and grids span the full container width.
Never add per-page `max-width`, horizontal padding overrides, or `mx-auto` on narrow blocks; see [`docs/conventions/page-margin.md`](docs/conventions/page-margin.md) for exact values and the verification checklist.
