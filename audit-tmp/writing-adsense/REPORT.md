# Racira Writing verification

## Scope and result

The `writing-adsense` branch started at `fe1fbd1c`, with `main` one commit ahead of `origin/main`. The initial status also showed an unstaged deletion of `test-results/.last-run.json`. It was outside the staged work. The requested report and fix plan were absent at startup. Findings from the older root `WRITING_AUDIT.md` were checked against the current allow-list and implementation.

All 40 public tools passed known-answer component checks. All 40 guides cleared 500 words of visible server-rendered body copy. The body range was 561–700 words, excluding the tool, related cards, navigation, footer, and FAQs. The static render and production HTML checks found no duplicated paragraphs or FAQs. The public guides include tool-specific examples, usage steps, limitations, common mistakes, and privacy disclosures. Each production tool page has a distinct title and exactly one distinct H1. There are no Writing HIDE candidates.

## Functional findings

- Hindi and CJK input now receive an English readability eligibility notice, with grade exports disabled. Latin-script input can still be in a language for which the formulas are unsuitable. The guide explains that script detection cannot resolve that case.
- The shared Writing tokenizer excludes keycap emoji, preserves contractions and supported internal hyphens, and retains useful token offsets. The distraction-free editor and thesis word readouts use it. The distraction-free draft saves immediately and warns when storage is unavailable.
- Draft, duration, goal, peak history, meeting notes, and reference-list persistence were exercised by component unmount and remount. Reference author fields retain punctuation and line breaks during editing. The shared theme provider tolerates blocked browser storage so a Writing tool can render its own status.
- Markdown preview uses inert link and image labels. Copy and download preserve Markdown source. The HTML footnote export escapes the body and links markers and notes in both directions. Clipboard and download controls surface failures, and the clipboard fallback removes its temporary field.
- The sprint finishes at zero and holds the completed count and pace. Start, pause, resume, reset, editing after completion, and saved draft restoration were covered. Headline Analyzer displays the actual 90-point maximum. Social captions have working copy controls for each of the four outputs and state the limits as tool reference thresholds.
- The extractive summarizer rejects inputs above 400 sentences with instructions to split the text. This bounds the all-pairs sentence ranking and makes the limit visible at the point of use.
- Scene & Chapter Organizer is outside the public allow-list. Its production route returned 404 and was counted among the 108 hidden tool routes.

The component suite uses jsdom, real tool components and packaged dictionary data. It exercises empty input, a roughly 60,000-character passage, emoji, Hindi, CJK, contractions, hyphens, and line breaks where the fields accept them. Export checks observe clipboard payloads and the content of local download blobs. Tool inputs and search queries stay in the tab. Network observation covered tool fetches and resource loads in the harness. Site assets and consent and advertising requests are governed by the platform configuration.

## Production HTTP

The Writing hub, 40 tool URLs, and 11 section URLs returned 200 with self-canonicals. The HTTP check also validated the hub count, each section’s links, and the tool pages’ four distinct related links. The jsdom search test checked a case-insensitive query with outer whitespace, an excluded tool query, and clearing the field. The query stayed out of the URL.

The 108 hidden tool URLs, the hidden Paraphrasing & Rewriting section, and two unknown or nested URLs returned 404. Their response bodies contained neither ad or consent markup nor canonical or structured-data tags.

### Writing sitemap entries beyond the 40 tools

`/sitemap-pages.xml` lists `/writing` once as the public index. The 11 Writing child sitemaps each list one nonempty section landing page alongside that section’s approved tools. The child sitemap URLs in `/sitemap.xml` are XML documents. The Writing route set contains 52 distinct page URLs, including the index and sections.

| Section landing page | Public tools |
| --- | ---: |
| `/writing/text-editing-and-drafting` | 8 |
| `/writing/grammar-and-style` | 6 |
| `/writing/spelling-and-proofreading` | 5 |
| `/writing/summarization-and-extraction` | 2 |
| `/writing/research-and-reference` | 4 |
| `/writing/templates-and-generators` | 2 |
| `/writing/creative-writing` | 1 |
| `/writing/content-and-marketing-copy` | 3 |
| `/writing/text-analysis-and-statistics` | 5 |
| `/writing/localization-and-internationalization` | 3 |
| `/writing/specialized-and-academic` | 1 |

## Build and test evidence

- `npm run test:writing` passed 858 tests. This includes 814 unit tests and 44 component or workflow checks.
- `npx tsc --noEmit` and `npm run check:page-margin` passed. The Writing schema, source drift, and server render gates passed during prebuild.
- `npm run build` generated production output. Its repository-wide postbuild audit exited with five Audio inbound-link findings. The findings are for `hearing-aid-frequency-reference`, `silence-statistics-calculator`, `sidechain-compressor`, `audio-expander`, and `doppler-effect-simulator`. The Audio sources and quality gate match the starting commit for this branch.
- The final Next.js rebuild after the shared storage fix passed using `npm --ignore-scripts run build` with `RACIRA_DIST_DIR=audit-tmp/writing-adsense/build`. The HTTP checks passed again against that output.
- Run `node --import tsx tests/writing/production-http.mjs http://127.0.0.1:3382` against a local `next start` process to reproduce the route, sitemap, canonical, link, content, and ad-free 404 checks. The run writes per-tool body counts to `production-results.json` when redirected as in this audit.

## 375 px source review

Visual checks are **NOT VERIFIED**. At 375 px the platform container allows 327 px for content. The hub and section headers, grids and footers use that container. Shared panel controls wrap, large results break or scroll, and tables with explicit minimum widths have horizontal scrolling wrappers. Long unbroken source labels in reference entries and fixed focus mode with a mobile keyboard remain cases for visual inspection. The HTTP check reads markup without executing scripts or laying out the page.
