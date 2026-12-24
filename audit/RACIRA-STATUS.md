# RACIRA-STATUS.md
## Part 1: Current Condition of Racira (racira-nextjs)

### Repository State
- **Branch:** `main`
- **Last 10 commits:**
  1. `a2e77958` chore: update .gitignore and tsconfig.json exclude for scratch and tooling dirs
  2. `abe108d7` chore(deps): upgrade next and eslint-config-next within 14.2.x
  3. `acb819ee` perf(calculator): limit generateStaticParams to top 50 calculators with dynamicParams
  4. `9801131b` refactor(calculator): break circular import in registry modules using import type
  5. `063fb9c3` chore(build): enable webpackBuildWorker and disable prod webpack cache
  6. `f24c6ff6` resized and finance admin fixed
  7. `fc95aaee` chore: move unused files out of the repo
  8. `aee0ac93` fix: calculator search
  9. `171fffb4` Reduce build memory: move large SEO data out of bundles, decouple calculator search
  10. `ba565654` Replace favicon.ico with a valid multi-size ICO
- **Uncommitted changes:** None (working tree clean)

### Build & Quality Gates
| Check | Result | Details |
|-------|--------|---------|
| Production build (`npm run build`) | **PASS** (exit 0) | Duration: **631.3 seconds** (~10.5 min). Max heap: 6GB via `NODE_OPTIONS=--max-old-space-size=6144`. No OOM or heap issues observed. |
| Static pages generated | **1,895 pages** | Includes all domains, sitemaps, and API routes. |
| Type-check (`npx tsc --noEmit`) | **PASS** (exit 0) | No type errors. |
| Lint (`npm run lint`) | **NOT CONFIGURED** | ESLint cannot find a configuration file. No `.eslintrc.*` or `eslint.config.*` exists in repo root. `next lint` prompts for setup. |

### Domain Tool Counts (19 Categories)

| Domain | Registry Total | Registry Live | Genuinely Live* | Soon |
|--------|---------------|--------------|----------------|------|
| **calculator** | 11,907 | 1,807 | **1,667** | 10,100 |
| **cad** | 119 | 67 | 67 | 52 |
| **3d** | 114 | 12 | 12 | 102 |
| **photo** | 122 | 19 | 19 | 103 |
| **writing** | 148 | 144 | 144 | 4 |
| **developers** | 316 | 312 | 312 | 4 |
| **colors** | 258 | 258 | 258 | 0 |
| **audio** | 244 | 185 | 185 | 59 |
| **typography** | 108 | 104 | 104 | 4 |
| **pdf** | 277 | 94 | 94 | 183 |
| **video** | 150 | 0 | 0 | 150 |
| **seo** | 246 | 1 | 1 | 245 |
| **design** | 154 | 1 | 1 | 153 |
| **image** | 34 | 0 | 0 | 34 |
| **animator** | 116 | 0 | 0 | 116 |
| **voice** | (catalog) | 124 voices | N/A | N/A |
| **productivity** | 74 | 0 | 0 | 74 |
| **games** | (list) | 47 | 47 | N/A |
| **finance** | (editorial) | N/A | N/A | N/A |

*Genuinely Live = passes `isLiveTool()` filter (excludes stubs, aliases, tier-hidden, component-gated domains). Matches `LIVE_CALCULATORS` count for calculator.

**Notes:**
- `calculator` registry live (1,807) includes 76 aliases + 61 tier-hidden = 1,667 genuinely live.
- `voice` uses generated catalog (124 voices across 38 languages), not registry.
- `games` uses `GAME_LIVE_SLUGS` allowlist (47 slugs), not registry status field.
- `finance` is editorial/blog, not a tool registry domain.

### Calculator Domain: Verification vs Last Known

| Metric | Last Known (Aug 2026) | Current | Delta | Explanation |
|--------|----------------------|---------|-------|-------------|
| Total registry entries | 11,860 | 11,907 | +47 | New entries added across categories |
| Registry live | 1,411 | 1,807 | +396 | Many "soon" tools promoted to "live" |
| Genuinely live (LIVE_CALCULATORS) | 1,411* | 1,667 | +256 | Aliases/tier-hidden filtered differently |
| Soon | 10,449 | 10,100 | -349 | Net promotion to live |

*Last known "1,411 live" likely refers to registry live before alias/tier-hidden filtering was formalized. Current genuinely live (1,667) is the comparable metric.

### Duplicate Slugs
**3 exact duplicate slugs in calculator registry** (appear twice each with slightly different metadata):

| Slug | Count | Differences |
|------|-------|-------------|
| `auto-loan-vs-lease-comparison-calculator` | 2 | One has `tier: "standard"`, other has no tier |
| `baseball-on-base-percentage-calculator` | 2 | Name differs (OBP vs On-Base Percentage), one has `tier: "Tier2" priorityScore: 60` |
| `basketball-shooting-percentage-calculator` | 2 | One has `tier: "Tier2" priorityScore: 60`, other has neither |

**No case-variant duplicates** (all 3 are exact string matches).

### Broken Routes
- **Sitemap validation:** PASS — 2,977 total `<loc>` entries, 2,977 unique URLs, 0 duplicates.
- **Route coverage:** All `isLiveTool()` tools have wired components. Soon tools render ComingSoonView (by design). Alias slugs resolve to canonical. No 404s for valid live/soon/alias slugs.

### Live Tools Without a Component
**0** — All 1,807 registry-live calculator tools have a corresponding entry in `lazyComponents.tsx`.

### Components Without a Registry Entry
**1** — `50-30-20-budget-calculator` exists in `lazyComponents` but has no registry entry. It is a legacy rename alias (canonical: `budget-rule-calculator`) and its component is redundant.

### Alias Components (Redundant)
**77 components** registered under alias slugs in `lazyComponents`. These are never rendered (aliases resolve to canonical via `findToolBySlug` → `canonicalSlug`). Includes 76 duplicate-content aliases + 1 legacy rename alias (`50-30-20-budget-calculator`).

---
*Generated by audit script at 2026-12-17*
