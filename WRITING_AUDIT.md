# Racira Writing audit

Traffic was not considered. No Search Console export was supplied.

## Registry inventory

The Writing page's 144 is the live count. The registry contains 148 entries, with 144 live and four coming soon.

| Section | Total | Live | Coming soon |
| --- | ---: | ---: | ---: |
| Text Editing & Drafting | 14 | 14 | 0 |
| Grammar & Style | 14 | 14 | 0 |
| Spelling & Proofreading | 8 | 8 | 0 |
| Paraphrasing & Rewriting | 10 | 10 | 0 |
| Summarization & Extraction | 8 | 8 | 0 |
| Research & Reference | 12 | 9 | 3 |
| Templates & Generators | 16 | 16 | 0 |
| Creative Writing | 14 | 14 | 0 |
| Content & Marketing Copy | 14 | 14 | 0 |
| Text Analysis & Statistics | 12 | 12 | 0 |
| Localization & Internationalization | 10 | 9 | 1 |
| Specialized & Academic | 16 | 16 | 0 |
| **Total** | **148** | **144** | **4** |

Each live registry slug maps to a component. All mapped component imports exist. No duplicate registry slugs or orphaned tools were found, and none of the section slugs collide with tool slugs. The four coming-soon entries have no tool component. The shared UI, citation fields and component registry are supporting modules. The differently named DistractionFreeEditor file is explicitly mapped.


The generated manifest contains 144 Writing tool slugs and 12 section slugs. It agrees with the live registry in both directions. The reconciliation check passed.

## Listing, links, indexing and counts

| Surface | Source and behavior |
| --- | --- |
| Writing hub, search, section counts and footer count | `src/app/writing/page.tsx` supplies the `/writing` canonical. `src/app/writing/WritingIndexClient.tsx` filters the registry to wired live tools, searches in memory and computes section badges, placeholder and footer totals from the filtered groups. |
| Section grids and tool routes | `src/app/writing/[slug]/page.tsx` handles section and tool URLs, live static params, canonical metadata and breadcrumbs. It creates `BreadcrumbList` and `SoftwareApplication` JSON-LD for live tools. Live checks use `src/lib/tools/liveToolFilters.ts` plus the Writing component map in the route and hub. |
| Homepage, header and footer | `src/app/(home)/page.tsx` mounts `src/components/Categories.tsx`, which links the Writing category card using `src/data/tools.ts` and `src/lib/tools/publicCategories.ts`. `src/components/Header.tsx` uses that data for category branding and links to all categories. It has no direct Writing item or individual Writing-tool list. `src/components/Footer.tsx` links the Writing hub as a public category. About and privacy copy mention Writing without listing tools. |
| Related tools and editorial links | `src/domains/writing/components/related-tools.tsx` holds curated picks and ranking fallbacks, with live filtering. Writing SEO sources link siblings via `{{slug\|label}}` and `src/components/shared/SeoContent.tsx` renders those links and FAQPage and HowTo JSON-LD. The Writing call site supplies no link allow-list. The coming-soon route branch uses `src/lib/tools/soonRelated.ts` and `src/components/shared/ComingSoonToolPage.tsx`. |
| Sitemap | `src/app/sitemap-pages.xml/route.ts` includes the hub via the public category list. `src/app/sitemap.xml/route.ts` and `src/app/sitemaps/[key]/[category]/[page]/route.ts` use the Writing records in `src/lib/sitemap/sitemapSources.ts`, filtering tools to live and not held back. |
| Direct access, canonicals and indexability | `src/middleware.ts` uses `src/generated/live-manifest.json`, produced by `scripts/generate-live-manifest.ts`, and returns 410 for absent Writing slugs. Thus the four unwired entries normally receive 410 even though the page has a coming-soon branch. That branch builds self-canonicals and noindex via `src/lib/tools/comingSoonPage.ts`, `src/lib/tools/soonMetadata.ts` and `src/domains/writing/indexing.ts`. Live tools default to self-canonicals. `src/app/layout.tsx` supplies the metadata base. `src/lib/tools/indexability.ts` and `src/lib/tools/holdback.json` affect index and ad eligibility. A holdback by itself leaves a tool in the public grid. |
| AdSense verification | `src/components/AdSenseVerification.tsx` is mounted in `src/app/layout.tsx`. It can insert the Google verification script or meta tag. Its special per-slug exclusion checks Audio only. Its general exclusions cover privacy, cookies and pages marked `data-no-ads`. |
| Blog and shared search | No Writing blog route or individual Writing-tool links were found in the checked-in finance blog, homepage, shared header, or shared footer. Writing uses its own hub search. The shared `src/components/CategorySearch.tsx` and calculator search API do not supply Writing results. |
| Other count surfaces | `src/domains/writing/registry.ts` exports `totalToolCount` as 148. `src/domains/writing/site.ts` and `src/app/writing/layout.tsx` use it for title, description, Open Graph and social metadata, so they advertise 148+ free tools while only 144 are available. The old 150+ string survives in comments. `scripts/count_writing.js` and `_scripts/writing-reconcile.mjs` report internal counts. No hardcoded public 144 was found. |

The homepage Writing card says “AI-assisted” and Writing metadata says “AI writing.” The audited tools use deterministic rules, dictionaries, formulas, templates or browser APIs. Remove the AI wording from these entry points when implementing approved changes. The index hero also promotes grammar checks. The section-route hero centers its narrow introduction with `mx-auto` despite the shared left-edge convention.

## Content and browser coverage

- All 144 live entries have authored editorial content. The table counts the body field with Unicode word matching and excludes navigation, UI, instructions and FAQs. The body range is 504–630 words by that method. The repository's static-render check passed for all 128 JSON-backed entries at 512–647 rendered body words, with five collapsed FAQs and four related links each. The 16 legacy entries passed the base editorial validator and were outside the strict static-render check.
- No exact duplicate FAQ questions were detected after normalizing case and punctuation. The structure, steps and privacy statement repeat across the category. Many explain a formula or scope, while the common scaffold makes the page set look uniform.
- The Literature Review Organizer placeholder presents Smith (2021), Jones (2019) and numerical findings in citation form without identifying them as synthetic. Several citation and business fixtures use fictional names and `.example` addresses. Label editorial examples where a reader might mistake them for research findings, legal authority or published performance. The Character Count guide uses hard thresholds for SEO and platform fit. Its SEO thresholds are editorial guides.
- Browser workflow testing used Chromium and the checked-out React tool components in an in-memory local harness with the existing layout stylesheet. Every live tool had a known-answer or fixed-workflow assertion. Empty, normal, repeated whitespace, line breaks, accented text, emoji and Hindi were combined into edge inputs where free text applied. Very long text was reapplied with a native input event when browser text entry timed out. The viewport was 390 × 844 for the mobile and edge pass. Some structured forms accepted only one-line fields, and selection-only tools were exercised through their controls.
- Instrumentation captured 290 enabled copy/download payloads in the primary pass. It observed clipboard writes and generated Blob content. OS file saving and disabled controls outside populated fixture states were not covered. Form fields beyond the primary free-text control were exercised by the known-answer fixtures.
- No tool-input requests, failed requests, uncaught component exceptions, or document-level horizontal overflow surfaced in the primary harness run. Two React duplicate-key warnings reproduced. Saved-state findings below refer to the tool workflow and the browser's localStorage.
- The public deployment could not be reached in Chromium. Direct route status and redirects, app-level Next.js hydration, ads, analytics and deployed network traffic remain unverified. The static route review and rendered SEO check cover source behavior. The privacy result covers tool interactions in the harness. The shared privacy boilerplate must not be read as verified for the whole deployed page.

## Verdict summary

| Verdict | Currently live | Coming soon | Total |
| --- | ---: | ---: | ---: |
| KEEP | 121 | 0 | 121 |
| KEEP (needs content) | 6 | 0 | 6 |
| DEMOTE | 17 | 0 | 17 |
| UNVERIFIED | 0 | 4 | 4 |

Browser functionality: 143 pass, 1 fail, 4 untested coming-soon entries. A tool can pass its workflow assertion and still be demoted for overlap, misleading positioning or low standalone value.

## Near-duplicate groups

| Keep | Demote |
| --- | --- |
| text-summarizer | tldr-generator, key-points-extractor, important-sentence-highlighter, executive-summary-builder |
| readability-grade-scorer | flesch-kincaid-score-calculator, gunning-fog-index-calculator, smog-index-calculator |
| lexical-diversity-calculator | vocabulary-richness-scorer |
| bidirectional-text-tester | rtl-text-tester |
| citation-formatter | academic-journal-reference-formatter, newspaper-article-citation-maker |
| reference-list-generator | bibliography-builder |
| scientific-abstract-builder | abstract-generator |
| writing-sprint-timer | flash-fiction-timer |

## Per-tool decisions

### Batch 1

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| distraction-free-writing-editor | Text Editing & Drafting | KEEP | pass | counts what you write (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Refresh exercised, storage keys racira.dfw.draft. Mixed text persisted on refresh. The draft one, two, emoji and Hindi displayed 4 words because this editor counts whitespace-separated chunks, including a standalone emoji. | — | 548 editorial body words · JSON-backed, static render checked |
| markdown-editor | Text Editing & Drafting | KEEP | pass | renders the source and builds the outline (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 547 editorial body words · JSON-backed, static render checked |
| rich-text-editor | Text Editing & Drafting | KEEP | pass | formats a selection and escapes pasted markup (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 558 editorial body words · JSON-backed, static render checked |
| outline-builder | Text Editing & Drafting | KEEP | pass | numbers a nested outline (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. A five-item nested outline produced correct hierarchy and Markdown. Its text resets on refresh. The tool does not offer save. | — | 545 editorial body words · JSON-backed, static render checked |
| draft-versioning-tool | Text Editing & Drafting | KEEP | pass | records a timeline and the latest delta (asserted). Four input cases run. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.draft.versions. A saved version repopulated the timeline after refresh. The unsaved working textarea starts fresh. | — | 573 editorial body words · JSON-backed, static render checked |
| writing-sprint-timer | Text Editing & Drafting | KEEP | pass | counts words written during the sprint (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.sprint.draft. | — | 549 editorial body words · JSON-backed, static render checked |
| scene-and-chapter-organizer | Text Editing & Drafting | DEMOTE | fail | totals the board and tallies POVs (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Saved a one-scene 123-word board. After refresh the preview restored it but the editor showed the sample. Clicking Save again without changing the editor overwrote the saved board with the sample. | — | 533 editorial body words · JSON-backed, static render checked |
| plot-point-mapper | Text Editing & Drafting | KEEP | pass | reports coverage against the chosen structure (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 572 editorial body words · JSON-backed, static render checked |
| story-beat-builder | Text Editing & Drafting | KEEP | pass | tracks a beat sheet's progress (asserted). No applicable free-text field. Captured copy/download payloads. | — | 535 editorial body words · JSON-backed, static render checked |
| manuscript-formatter | Text Editing & Drafting | KEEP | pass | smartens the text and counts the parts (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 551 editorial body words · JSON-backed, static render checked |
| document-diff-viewer | Text Editing & Drafting | KEEP | pass | counts the change and marks the rows (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 534 editorial body words · JSON-backed, static render checked |
| writing-goal-tracker | Text Editing & Drafting | KEEP | pass | measures progress against the daily goal (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.goal.draft, racira.writing.goal.sessionStart, racira.writing.goal.history. | — | 528 editorial body words · JSON-backed, static render checked |
| block-based-editor | Text Editing & Drafting | KEEP | pass | ticks to-dos, reorders and exports Markdown (asserted). Four input cases run. Captured copy/download payloads. | — | 527 editorial body words · JSON-backed, static render checked |
| focus-sentence-highlighter | Text Editing & Drafting | KEEP | pass | steps through sentences (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 527 editorial body words · JSON-backed, static render checked |
| grammar-checker | Grammar & Style | DEMOTE | pass | counts issues across its six rules (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. She go to work every day. and My friend have two cats. each returned zero mechanical issues. The six documented rules work, but the title and category still promise a grammar checker. | — | 547 editorial body words · JSON-backed, static render checked |
| passive-voice-detector | Grammar & Style | KEEP | pass | reports the share of affected sentences (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. The door was closed by the guard. produced one strong candidate. She was tired. returned zero. The result calls these candidates and explains the pattern limits. | — | 592 editorial body words · JSON-backed, static render checked |
| readability-grade-scorer | Grammar & Style | KEEP | pass | reports every formula from one passage (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. English formulas passed. Hindi-only input returned Flesch 201.8 and Below 1st grade. The English caveat appears below the result. The result itself needs an unsupported-language indication. | — | 526 editorial body words · JSON-backed, static render checked |
| sentence-complexity-analyzer | Grammar & Style | KEEP | pass | estimates clauses per sentence (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 563 editorial body words · JSON-backed, static render checked |
| overused-word-finder | Grammar & Style | KEEP | pass | counts repeats and lists them by frequency (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 540 editorial body words · JSON-backed, static render checked |
| cliche-detector | Grammar & Style | KEEP | pass | matches phrases from its published list (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 549 editorial body words · JSON-backed, static render checked |

### Batch 2

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| redundancy-finder | Grammar & Style | KEEP | pass | flags doubled meanings (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 532 editorial body words · JSON-backed, static render checked |
| wordy-phrase-simplifier | Grammar & Style | KEEP | pass | rewrites the text and lists every change (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 565 editorial body words · JSON-backed, static render checked |
| sentence-variety-checker | Grammar & Style | KEEP | pass | measures the spread of sentence lengths (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 540 editorial body words · JSON-backed, static render checked |
| tone-analyzer | Grammar & Style | KEEP | pass | follows the sentiment lexicon (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 545 editorial body words · JSON-backed, static render checked |
| formality-level-detector | Grammar & Style | KEEP | pass | scores formal prose above informal prose (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 570 editorial body words · JSON-backed, static render checked |
| clarity-score-tool | Grammar & Style | KEEP | pass | blends its four components into one score (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 532 editorial body words · JSON-backed, static render checked |
| style-guide-adherence-checker | Grammar & Style | KEEP | pass | applies the selected guide's preference (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 547 editorial body words · JSON-backed, static render checked |
| academic-writing-tone-checker | Grammar & Style | KEEP | pass | flags register conventions (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 539 editorial body words · JSON-backed, static render checked |
| spell-checker | Spelling & Proofreading | KEEP | pass | looks words up in the lazily loaded dictionary (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Hunspell en_US loaded locally. A mispelled word and the colour. triggered two unknown words. The page explains the US-only dictionary and treatment of names. | — | 581 editorial body words · JSON-backed, static render checked |
| homophone-confusion-detector | Spelling & Proofreading | KEEP | pass | fires on context and stays quiet without it (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 582 editorial body words · JSON-backed, static render checked |
| punctuation-checker | Spelling & Proofreading | KEEP | pass | reports the mechanical faults and ignores near-misses (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 588 editorial body words · JSON-backed, static render checked |
| apostrophe-error-finder | Spelling & Proofreading | KEEP | pass | uses its published list and needs evidence for ambiguous forms (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 580 editorial body words · JSON-backed, static render checked |
| capitalization-checker | Spelling & Proofreading | KEEP | pass | splits errors from style and honours abbreviations (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 562 editorial body words · JSON-backed, static render checked |
| proper-noun-checker | Spelling & Proofreading | KEEP | pass | reports documented names and its own name-consistency findings (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 585 editorial body words · JSON-backed, static render checked |
| number-format-checker | Spelling & Proofreading | KEEP | pass | flags mixed decimal separators (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 618 editorial body words · JSON-backed, static render checked |
| consistent-spelling-checker | Spelling & Proofreading | KEEP | pass | reports the mix, not the spelling (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 596 editorial body words · JSON-backed, static render checked |
| sentence-rewriter | Paraphrasing & Rewriting | KEEP | pass | offers the clause-order and split moves (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 539 editorial body words · JSON-backed, static render checked |
| simplify-text-tool | Paraphrasing & Rewriting | KEEP | pass | replaces phrases, splits a sentence and moves the metrics (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 516 editorial body words · JSON-backed, static render checked |
| formality-adjuster | Paraphrasing & Rewriting | KEEP | pass | scores the text and shifts it in either direction (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 521 editorial body words · JSON-backed, static render checked |
| technical-to-plain-language-converter | Paraphrasing & Rewriting | KEEP | pass | expands acronyms and names the leftovers (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 535 editorial body words · JSON-backed, static render checked |

### Batch 3

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| active-voice-converter | Paraphrasing & Rewriting | KEEP | pass | recasts named actors and reports the rest (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 539 editorial body words · JSON-backed, static render checked |
| headline-rewriter | Paraphrasing & Rewriting | KEEP | pass | composes the five angles and flags clickbait (asserted). Four input cases run. Captured copy/download payloads. | — | 607 editorial body words · JSON-backed, static render checked |
| paragraph-compressor | Paraphrasing & Rewriting | KEEP | pass | cuts filler and drops a repeated sentence (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 533 editorial body words · JSON-backed, static render checked |
| email-to-formal-letter-converter | Paraphrasing & Rewriting | KEEP | pass | rewrites the message and lists the changes (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 526 editorial body words · JSON-backed, static render checked |
| jargon-remover | Paraphrasing & Rewriting | KEEP | pass | replaces listed terms and leaves an unlisted form alone (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 543 editorial body words · JSON-backed, static render checked |
| bullet-to-prose-converter | Paraphrasing & Rewriting | KEEP | pass | joins the list with fixed connectors (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 528 editorial body words · JSON-backed, static render checked |
| text-summarizer | Summarization & Extraction | KEEP | pass | selects the requested share and quotes the source (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 530 editorial body words · JSON-backed, static render checked |
| key-points-extractor | Summarization & Extraction | DEMOTE | pass | ranks a requested number of quoted points (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Uses the same extractive ranking, repackaged as ranked points with term weights. | text-summarizer | 515 editorial body words · JSON-backed, static render checked |
| tldr-generator | Summarization & Extraction | DEMOTE | pass | respects the character cap and flags an impossible one (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Same ranked-sentence engine with a short output preset. | text-summarizer | 546 editorial body words · JSON-backed, static render checked |
| executive-summary-builder | Summarization & Extraction | DEMOTE | pass | quotes a bottom line and document-ordered findings (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Repackages ranked sentences into bottom-line and findings fields. | text-summarizer | 533 editorial body words · JSON-backed, static render checked |
| bullet-point-extractor | Summarization & Extraction | KEEP | pass | removes one listed connector and preserves an existing list (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 504 editorial body words · JSON-backed, static render checked |
| important-sentence-highlighter | Summarization & Extraction | DEMOTE | pass | marks the ranking in place without losing text (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Highlights the same ranked sentences in place. | text-summarizer | 518 editorial body words · JSON-backed, static render checked |
| abstract-generator | Summarization & Extraction | DEMOTE | pass | assembles the parts and checks the shape (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Both assemble abstract sections and flag missing or weak portions. The scientific builder offers a focused five-role workflow. | scientific-abstract-builder | 515 editorial body words · JSON-backed, static render checked |
| meeting-summary-formatter | Summarization & Extraction | KEEP | pass | sorts decisions, actions and questions (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.meeting.notes. | — | 509 editorial body words · JSON-backed, static render checked |
| citation-formatter | Research & Reference | KEEP | pass | formats each style's worked example (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 560 editorial body words · JSON-backed, static render checked |
| bibliography-builder | Research & Reference | DEMOTE | pass | formats an APA book entry, then numbers it (asserted). Four input cases run. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.bibliography.entries. Shared multi-entry citation engine. The reference list adds matching in-text markers. | reference-list-generator | 546 editorial body words · JSON-backed, static render checked |
| footnote-formatter | Research & Reference | KEEP | pass | renumbers the sample body and notes (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 515 editorial body words · JSON-backed, static render checked |
| endnote-manager | Research & Reference | KEEP | pass | prints Chicago notes and falls back to reference form for APA (asserted). Four input cases run. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.endnotes.entries. | — | 533 editorial body words · JSON-backed, static render checked |
| reference-list-generator | Research & Reference | KEEP | pass | prints a numbered list beside matching markers (asserted). Four input cases run. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.reference-list.entries. | — | 511 editorial body words · JSON-backed, static render checked |
| in-text-citation-builder | Research & Reference | KEEP | pass | shows every form of one source across styles (asserted). Four input cases run. Captured copy/download payloads. | — | 535 editorial body words · JSON-backed, static render checked |

### Batch 4

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| doi-to-citation-converter | Research & Reference | UNVERIFIED | untested | Already coming soon. No mapped component. Route branch exists, but the generated manifest omits it and middleware is expected to return 410. | — | Coming-soon shell |
| isbn-lookup-and-formatter | Research & Reference | UNVERIFIED | untested | Already coming soon. No mapped component. Route branch exists, but the generated manifest omits it and middleware is expected to return 410. | — | Coming-soon shell |
| url-to-citation-tool | Research & Reference | UNVERIFIED | untested | Already coming soon. No mapped component. Route branch exists, but the generated manifest omits it and middleware is expected to return 410. | — | Coming-soon shell |
| academic-journal-reference-formatter | Research & Reference | DEMOTE | pass | builds the article entry and its checklist (asserted). Four input cases run. Captured copy/download payloads. Same citation engine and journal inputs with source type fixed and a style-field checklist. | citation-formatter | 525 editorial body words · JSON-backed, static render checked |
| legal-citation-formatter | Research & Reference | KEEP | pass | builds a Bluebook case, a supra short form and a table (asserted). Four input cases run. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.legal.authorities. | — | 526 editorial body words · JSON-backed, static render checked |
| newspaper-article-citation-maker | Research & Reference | DEMOTE | pass | formats APA and appends the year for MLA (asserted). Four input cases run. Captured copy/download payloads. Same citation engine with newspaper as the fixed source type, plus a byline checklist. | citation-formatter | 528 editorial body words · JSON-backed, static render checked |
| cover-letter-builder | Templates & Generators | KEEP | pass | assembles the letter and flags a missing name (asserted). Four input cases run. Captured copy/download payloads. | — | 513 editorial body words · Legacy editorial |
| resume-writer | Templates & Generators | KEEP | pass | counts sections and quantified entries (asserted). Four input cases run. Captured copy/download payloads. | — | 511 editorial body words · Legacy editorial |
| bio-generator | Templates & Generators | KEEP | pass | builds all three lengths from the same facts (asserted). Empty, normal and mixed text tested. Long input tried with 58000 code units on mobile. Captured copy/download payloads. | — | 511 editorial body words · Legacy editorial |
| about-page-builder | Templates & Generators | KEEP | pass | assembles the six sections and counts the pronouns (asserted). Four input cases run. Captured copy/download payloads. | — | 552 editorial body words · Legacy editorial |
| author-profile-writer | Templates & Generators | KEEP | pass | assembles the works list and flags a missing year (asserted). Four input cases run. Captured copy/download payloads. | — | 513 editorial body words · Legacy editorial |
| press-release-template | Templates & Generators | KEEP | pass | assembles the lead, quote and contact (asserted). Four input cases run. Captured copy/download payloads. | — | 509 editorial body words · Legacy editorial |
| blog-post-outline-builder | Templates & Generators | KEEP | pass | numbers the points and counts the sections (asserted). Four input cases run. Captured copy/download payloads. | — | 534 editorial body words · Legacy editorial |
| newsletter-template-builder | Templates & Generators | KEEP | pass | tracks purpose lines and the masthead (asserted). Four input cases run. Captured copy/download payloads. | — | 510 editorial body words · Legacy editorial |
| email-template-library | Templates & Generators | KEEP | pass | fills every slot of the follow-up (asserted). Four input cases run. Captured copy/download payloads. | — | 517 editorial body words · Legacy editorial |
| proposal-template | Templates & Generators | KEEP | pass | assembles the sections and insists on a figure (asserted). Four input cases run. Captured copy/download payloads. | — | 511 editorial body words · Legacy editorial |
| rfp-response-builder | Templates & Generators | KEEP | pass | numbers the matrix and names the gap (asserted). Four input cases run. Captured copy/download payloads. | — | 510 editorial body words · Legacy editorial |
| job-description-writer | Templates & Generators | KEEP | pass | counts the lists and flags coded language (asserted). Four input cases run. Captured copy/download payloads. | — | 506 editorial body words · Legacy editorial |
| product-description-writer | Templates & Generators | KEEP | pass | pairs the benefits and needs an audience (asserted). Four input cases run. Captured copy/download payloads. | — | 523 editorial body words · Legacy editorial |
| faq-generator | Templates & Generators | KEEP | pass | formats the section and flags duplicates and gaps (asserted). Four input cases run. Captured copy/download payloads. | — | 510 editorial body words · Legacy editorial |

### Batch 5

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| terms-of-service-template | Templates & Generators | KEEP (needs content) | pass | assembles the switches and pairs payments with refunds (asserted). Empty, normal and mixed text tested. A 52,000-code-unit value was applied to the primary text field. Width stayed at 390 px. Captured copy/download payloads. Deterministic agreement scaffold. Make the starter-template scope prominent in metadata and worked examples. | — | 518 editorial body words · Legacy editorial · revise as noted |
| privacy-policy-template | Templates & Generators | KEEP (needs content) | pass | assembles the notice and names a missing purpose (asserted). Four input cases run. Captured copy/download payloads. Deterministic notice and gap checklist. Make jurisdiction and operating-practice review prominent in worked examples. | — | 533 editorial body words · Legacy editorial · revise as noted |
| story-idea-generator | Creative Writing | KEEP | pass | assembles the premise and spins the variants (asserted). Four input cases run. Captured copy/download payloads. | — | 556 editorial body words · JSON-backed, static render checked |
| character-profile-builder | Creative Writing | KEEP | pass | scores the sheet and flags thin spots (asserted). Four input cases run. Captured copy/download payloads. | — | 532 editorial body words · JSON-backed, static render checked |
| world-building-template | Creative Writing | KEEP | pass | assembles the bible and counts the areas (asserted). Four input cases run. Captured copy/download payloads. | — | 533 editorial body words · JSON-backed, static render checked |
| plot-structure-planner | Creative Writing | KEEP | pass | anchors the four facts and follows the structure switch (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 529 editorial body words · JSON-backed, static render checked |
| dialogue-practice-tool | Creative Writing | KEEP | pass | attributes speeches and lists said-bookisms (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 536 editorial body words · JSON-backed, static render checked |
| writing-prompt-generator | Creative Writing | KEEP | pass | serves the fixed bank in order (asserted). No applicable free-text field. No enabled copy/download control captured in the fixture. | — | 512 editorial body words · JSON-backed, static render checked |
| poetry-form-guide | Creative Writing | KEEP | pass | measures a draft against the chosen form (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 509 editorial body words · JSON-backed, static render checked |
| flash-fiction-timer | Creative Writing | DEMOTE | pass | enforces the word limit (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Refresh exercised, storage keys racira.writing.flash.draft. Both time local writing sessions and export drafts. The flash-fiction preset adds a word ceiling while the sprint timer tracks contribution and pace. | writing-sprint-timer | 520 editorial body words · JSON-backed, static render checked |
| scene-description-builder | Creative Writing | KEEP | pass | scores the prompts and flags filter words (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 512 editorial body words · JSON-backed, static render checked |
| conflict-and-resolution-planner | Creative Writing | KEEP | pass | scores the plan and checks the escalation (asserted). Four input cases run. Captured copy/download payloads. | — | 524 editorial body words · JSON-backed, static render checked |
| villain-motivation-builder | Creative Writing | KEEP | pass | assembles the profile and asks for the limit (asserted). Four input cases run. Captured copy/download payloads. | — | 543 editorial body words · JSON-backed, static render checked |
| genre-blender-idea-tool | Creative Writing | KEEP | pass | builds the five scaffolds and refuses one genre twice (asserted). Empty, normal and mixed text tested. A 52,000-code-unit value was applied to the primary text field. Width stayed at 390 px. | — | 537 editorial body words · JSON-backed, static render checked |
| first-line-generator | Creative Writing | KEEP | pass | composes candidates and checks a borrowed move (asserted). Four input cases run. Captured copy/download payloads. | — | 520 editorial body words · JSON-backed, static render checked |
| ending-generator | Creative Writing | KEEP | pass | drafts the six shapes and names a missing obstacle (asserted). Four input cases run. Captured copy/download payloads. | — | 519 editorial body words · JSON-backed, static render checked |
| headline-analyzer | Content & Marketing Copy | KEEP | pass | scores the rubric and names the faults (asserted). Four input cases run. Fixed length and wording rubric. The page explains the score cannot validate the claim or predict audience response. No enabled copy/download control captured in the fixture. | — | 564 editorial body words · JSON-backed, static render checked |
| cta-button-copy-generator | Content & Marketing Copy | KEEP | pass | composes five variants and flags a weak verb (asserted). Four input cases run. Captured copy/download payloads. | — | 543 editorial body words · JSON-backed, static render checked |
| landing-page-copy-builder | Content & Marketing Copy | KEEP | pass | assembles the page skeleton and flags a missing hero (asserted). Four input cases run. Captured copy/download payloads. | — | 523 editorial body words · JSON-backed, static render checked |
| value-proposition-builder | Content & Marketing Copy | KEEP | pass | assembles the pitch and asks for a figure (asserted). Four input cases run. Captured copy/download payloads. | — | 553 editorial body words · JSON-backed, static render checked |

### Batch 6

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tagline-generator | Content & Marketing Copy | KEEP | pass | composes the patterns and flags two benefits (asserted). Four input cases run. Captured copy/download payloads. The five-pattern fixture passed. Repeated output strings caused a duplicate React key warning because the list is keyed by tagline text. | — | 546 editorial body words · JSON-backed, static render checked |
| social-post-caption-builder | Content & Marketing Copy | KEEP | pass | renders four captions and checks the limits (asserted). Empty, normal and mixed text tested. Long input tried with 58000 code units on mobile. Captured copy/download payloads. | — | 528 editorial body words · JSON-backed, static render checked |
| email-subject-line-tester | Content & Marketing Copy | KEEP | pass | scores length, triggers and concreteness (asserted). Four input cases run. No enabled copy/download control captured in the fixture. | — | 549 editorial body words · JSON-backed, static render checked |
| ad-copy-framework-builder | Content & Marketing Copy | KEEP | pass | reads the offer through PAS and names the empty slot (asserted). Four input cases run. Captured copy/download payloads. | — | 524 editorial body words · JSON-backed, static render checked |
| sales-page-copywriting-tool | Content & Marketing Copy | KEEP | pass | assembles the nine blocks and checks the problem (asserted). Four input cases run. Captured copy/download payloads. | — | 545 editorial body words · JSON-backed, static render checked |
| product-launch-copy-builder | Content & Marketing Copy | KEEP | pass | assembles the announcement and asks for a real date (asserted). Four input cases run. Captured copy/download payloads. | — | 562 editorial body words · JSON-backed, static render checked |
| testimonial-formatter | Content & Marketing Copy | KEEP | pass | builds the wall, the carousel and the pull quote (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 525 editorial body words · JSON-backed, static render checked |
| case-study-template | Content & Marketing Copy | KEEP | pass | counts the results and asks for a figure (asserted). Four input cases run. Captured copy/download payloads. | — | 544 editorial body words · JSON-backed, static render checked |
| brand-voice-guide-builder | Content & Marketing Copy | KEEP | pass | documents the guide and tests the sample (asserted). Four input cases run. Captured copy/download payloads. | — | 547 editorial body words · JSON-backed, static render checked |
| microcopy-library | Content & Marketing Copy | DEMOTE | pass | drafts the twelve slots and flags jargon (asserted). Four input cases run. Captured copy/download payloads. A fixed bank of register presets and UI labels. Preset switching works, but the generic wording has little standalone value beside the CTA and brand voice workflows. | — | 543 editorial body words · JSON-backed, static render checked |
| word-count-tool | Text Analysis & Statistics | KEEP | pass | counts words, characters and sentences (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Café, two Hindi words and a standalone emoji returned 3 words. A 54,000-code-unit passage returned 12,000 words, 6,000 sentences and 2 unique words. | — | 622 editorial body words · JSON-backed, static render checked |
| character-count-tool | Text Analysis & Statistics | KEEP (needs content) | pass | separates with-spaces, no-spaces and UTF-8 bytes (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. A decomposed accent, emoji and Hindi yielded 15 UTF-16 units, 14 code points, 10 graphemes and 30 bytes. The guide presents SEO lengths as fixed limits. Search display depends on more than character count. | — | 630 editorial body words · JSON-backed, static render checked · revise as noted |
| reading-time-estimator | Text Analysis & Statistics | KEEP | pass | 220 words at 220 and 110 wpm returned 1 and 2 minutes. Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 556 editorial body words · JSON-backed, static render checked |
| sentence-count-tool | Text Analysis & Statistics | KEEP | pass | reports sentence count and average words (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Adds a per-sentence breakdown and sentence lengths independently of the headline counter. | — | 557 editorial body words · JSON-backed, static render checked |
| average-word-length-calculator | Text Analysis & Statistics | KEEP | pass | a bb ccc returned mean 2.00, median 2 and 6 letters. Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Median, extrema and histogram provide a distinct workflow beyond aggregate word counting. | — | 550 editorial body words · JSON-backed, static render checked |
| vocabulary-richness-scorer | Text Analysis & Statistics | DEMOTE | pass | reports type-token counts (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Same token normalization, profile and moving-window ratio. The diversity calculator adds a window-sensitivity table. | lexical-diversity-calculator | 553 editorial body words · JSON-backed, static render checked |
| keyword-density-analyzer | Text Analysis & Statistics | KEEP | pass | computes density against every word token (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. cats cats dogs returned 66.67% for cats. The page states the denominator and avoids ranking or ideal-density promises. | — | 529 editorial body words · JSON-backed, static render checked |
| flesch-kincaid-score-calculator | Text Analysis & Statistics | DEMOTE | pass | shows both Flesch formulas (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. The combined scorer already reports the same Flesch reading ease and grade formulas. | readability-grade-scorer | 541 editorial body words · JSON-backed, static render checked |
| gunning-fog-index-calculator | Text Analysis & Statistics | DEMOTE | pass | counts complex words and lists them (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Same Fog formula with a single-metric breakdown. | readability-grade-scorer | 539 editorial body words · JSON-backed, static render checked |
| smog-index-calculator | Text Analysis & Statistics | DEMOTE | pass | counts polysyllables and warns on a short sample (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Same SMOG score and sample-size caveat in a single-formula UI. | readability-grade-scorer | 545 editorial body words · JSON-backed, static render checked |

### Batch 7

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lexical-diversity-calculator | Text Analysis & Statistics | KEEP | pass | separates tokens and types (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 533 editorial body words · JSON-backed, static render checked |
| text-fingerprint-analyzer | Text Analysis & Statistics | KEEP | pass | scores identical texts as fully similar (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 558 editorial body words · JSON-backed, static render checked |
| language-detector | Localization & Internationalization | KEEP | pass | answers on real prose and refuses short or non-Latin samples (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 568 editorial body words · JSON-backed, static render checked |
| text-translation-previewer | Localization & Internationalization | UNVERIFIED | untested | Already coming soon. No mapped component. Route branch exists, but the generated manifest omits it and middleware is expected to return 410. | — | Coming-soon shell |
| locale-date-formatter | Localization & Internationalization | KEEP | pass | renders en-US medium/short for a fixed instant (asserted). No applicable free-text field. Captured copy/download payloads. | — | 553 editorial body words · JSON-backed, static render checked |
| number-locale-formatter | Localization & Internationalization | KEEP | pass | switches grouping conventions with the locale (asserted). Four input cases run. Captured copy/download payloads. Locale formatting passed. 123456789012345 rendered as 123,456,789,012,345 and repeated grouping parts produced duplicate React keys. | — | 552 editorial body words · JSON-backed, static render checked |
| rtl-text-tester | Localization & Internationalization | DEMOTE | pass | detects a right-to-left paragraph (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Overlapping direction previews and bidi-control detection. The bidirectional tester adds isolation and wrapper comparison. | bidirectional-text-tester | 533 editorial body words · JSON-backed, static render checked |
| unicode-text-normalizer | Localization & Internationalization | KEEP | pass | composes e + combining acute to U+00E9 (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 530 editorial body words · JSON-backed, static render checked |
| character-encoding-converter | Localization & Internationalization | KEEP | pass | writes reference bytes and reports lossy substitutions (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. | — | 527 editorial body words · JSON-backed, static render checked |
| bidirectional-text-tester | Localization & Internationalization | KEEP | pass | wraps a segment in a first-strong isolate (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 542 editorial body words · JSON-backed, static render checked |
| locale-aware-sort-tool | Localization & Internationalization | KEEP | pass | collates differently from code-point order (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 540 editorial body words · JSON-backed, static render checked |
| text-expansion-estimator | Localization & Internationalization | KEEP | pass | applies the locale range and the character budget (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 552 editorial body words · JSON-backed, static render checked |
| thesis-statement-builder | Specialized & Academic | KEEP | pass | assembles the sentence and flags hedges (asserted). Four input cases run. Captured copy/download payloads. | — | 532 editorial body words · JSON-backed, static render checked |
| argument-mapping-tool | Specialized & Academic | KEEP | pass | reports the shape and asks for the missing warrant (asserted). Four input cases run. Captured copy/download payloads. | — | 552 editorial body words · JSON-backed, static render checked |
| counterargument-generator | Specialized & Academic | KEEP | pass | orders the moves and checks the claim (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 547 editorial body words · JSON-backed, static render checked |
| logical-fallacy-detector | Specialized & Academic | KEEP | pass | finds each cue and names the fallacy (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. No enabled copy/download control captured in the fixture. | — | 548 editorial body words · JSON-backed, static render checked |
| debate-script-formatter | Specialized & Academic | KEEP | pass | places the cases and swaps the order (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 540 editorial body words · JSON-backed, static render checked |
| scientific-abstract-builder | Specialized & Academic | KEEP | pass | assembles the roles and checks the band (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 554 editorial body words · JSON-backed, static render checked |
| irb-consent-form-template | Specialized & Academic | KEEP (needs content) | pass | assembles the elements and notices an empty risk section (asserted). Four input cases run. Captured copy/download payloads. Structured consent starter. Put the institutional review requirement beside the export. | — | 537 editorial body words · JSON-backed, static render checked · revise as noted |
| survey-question-builder | Specialized & Academic | KEEP | pass | counts the questions and the wording issues (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 535 editorial body words · JSON-backed, static render checked |

### Batch 8

| Slug | Section | Verdict | Works | Evidence | Duplicate of | Content status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| literature-review-organizer | Specialized & Academic | KEEP (needs content) | pass | groups by stance and names the gaps (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. Grouping and synthesis assertions passed. The placeholder uses unlabelled synthetic author-year findings. | — | 526 editorial body words · JSON-backed, static render checked · revise as noted |
| academic-paper-section-planner | Specialized & Academic | KEEP | pass | splits the budget and flags a short paper (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 550 editorial body words · JSON-backed, static render checked |
| peer-review-checklist | Specialized & Academic | KEEP | pass | tracks progress overall and per section (asserted). No applicable free-text field. Captured copy/download payloads. | — | 527 editorial body words · JSON-backed, static render checked |
| grant-proposal-outline | Specialized & Academic | KEEP | pass | assembles a framework and checks the mandate (asserted). Four input cases run. Captured copy/download payloads. | — | 536 editorial body words · JSON-backed, static render checked |
| technical-report-template | Specialized & Academic | KEEP | pass | assembles the report and notices a missing section (asserted). Four input cases run. Captured copy/download payloads. | — | 542 editorial body words · JSON-backed, static render checked |
| style-consistency-enforcer | Specialized & Academic | KEEP | pass | reports a mixed family and clears it (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. | — | 543 editorial body words · JSON-backed, static render checked |
| plagiarism-self-check-prep-tool | Specialized & Academic | KEEP (needs content) | pass | tells cited and uncited quotations apart (asserted). Empty, normal and mixed text tested. Long input tried with 60000 code units on mobile. Captured copy/download payloads. One uncited smart-quoted passage returned 50% quoted words. Unquoted prose returned zero quotations. The tool performs quotation hygiene. The input hint should identify the separate similarity service. | — | 530 editorial body words · JSON-backed, static render checked · revise as noted |
| writing-portfolio-builder | Specialized & Academic | KEEP | pass | groups the pieces and names the missing year (asserted). Four input cases run. Captured copy/download payloads. | — | 534 editorial body words · JSON-backed, static render checked |

## KEEP allow-list

```text
distraction-free-writing-editor
markdown-editor
rich-text-editor
outline-builder
draft-versioning-tool
writing-sprint-timer
plot-point-mapper
story-beat-builder
manuscript-formatter
document-diff-viewer
writing-goal-tracker
block-based-editor
focus-sentence-highlighter
passive-voice-detector
readability-grade-scorer
sentence-complexity-analyzer
overused-word-finder
cliche-detector
redundancy-finder
wordy-phrase-simplifier
sentence-variety-checker
tone-analyzer
formality-level-detector
clarity-score-tool
style-guide-adherence-checker
academic-writing-tone-checker
spell-checker
homophone-confusion-detector
punctuation-checker
apostrophe-error-finder
capitalization-checker
proper-noun-checker
number-format-checker
consistent-spelling-checker
sentence-rewriter
simplify-text-tool
formality-adjuster
technical-to-plain-language-converter
active-voice-converter
headline-rewriter
paragraph-compressor
email-to-formal-letter-converter
jargon-remover
bullet-to-prose-converter
text-summarizer
bullet-point-extractor
meeting-summary-formatter
citation-formatter
footnote-formatter
endnote-manager
reference-list-generator
in-text-citation-builder
legal-citation-formatter
cover-letter-builder
resume-writer
bio-generator
about-page-builder
author-profile-writer
press-release-template
blog-post-outline-builder
newsletter-template-builder
email-template-library
proposal-template
rfp-response-builder
job-description-writer
product-description-writer
faq-generator
terms-of-service-template
privacy-policy-template
story-idea-generator
character-profile-builder
world-building-template
plot-structure-planner
dialogue-practice-tool
writing-prompt-generator
poetry-form-guide
scene-description-builder
conflict-and-resolution-planner
villain-motivation-builder
genre-blender-idea-tool
first-line-generator
ending-generator
headline-analyzer
cta-button-copy-generator
landing-page-copy-builder
value-proposition-builder
tagline-generator
social-post-caption-builder
email-subject-line-tester
ad-copy-framework-builder
sales-page-copywriting-tool
product-launch-copy-builder
testimonial-formatter
case-study-template
brand-voice-guide-builder
word-count-tool
character-count-tool
reading-time-estimator
sentence-count-tool
average-word-length-calculator
keyword-density-analyzer
lexical-diversity-calculator
text-fingerprint-analyzer
language-detector
locale-date-formatter
number-locale-formatter
unicode-text-normalizer
character-encoding-converter
bidirectional-text-tester
locale-aware-sort-tool
text-expansion-estimator
thesis-statement-builder
argument-mapping-tool
counterargument-generator
logical-fallacy-detector
debate-script-formatter
scientific-abstract-builder
irb-consent-form-template
survey-question-builder
literature-review-organizer
academic-paper-section-planner
peer-review-checklist
grant-proposal-outline
technical-report-template
style-consistency-enforcer
plagiarism-self-check-prep-tool
writing-portfolio-builder
```

## DEMOTE list

```text
scene-and-chapter-organizer
grammar-checker
key-points-extractor
tldr-generator
executive-summary-builder
important-sentence-highlighter
abstract-generator
bibliography-builder
academic-journal-reference-formatter
newspaper-article-citation-maker
flash-fiction-timer
microcopy-library
vocabulary-richness-scorer
flesch-kincaid-score-calculator
gunning-fog-index-calculator
smog-index-calculator
rtl-text-tester
```

## Defects and content work for KEEP tools

- `readability-grade-scorer` labels Hindi text Below 1st grade. State language scope beside the score and suppress US English grade labels for unsupported text.
- `distraction-free-writing-editor` counts a standalone emoji as a word and always displays at least one minute of reading time, including for empty text. Its draft stays saved after refresh.
- `number-locale-formatter` and `tagline-generator` produce duplicate React key warnings. Normal output assertions passed. The number locale warning is caused by repeated part type and value. The tagline warning is caused by repeated rendered strings.
- `character-count-tool` needs a distinction between exact character counts and platform or SEO fit guidance. `literature-review-organizer` needs synthetic sample findings identified. `plagiarism-self-check-prep-tool` should identify the external checker clearly in its input hint. The template rows flagged for content need scope and review cues beside their outputs.

## Files for an approved demotion

This list assumes tool status changes and the current 410 behavior for inactive Writing routes. The four UNVERIFIED coming-soon entries already lack public tools and require no demotion.

- Change `src/domains/writing/registry.ts` and `src/domains/writing/components/tools/registry.tsx` together. Reconciliation requires mapped components to be live. Regenerate `src/generated/live-manifest.json` with `scripts/generate-live-manifest.ts`.
- Update affected curated links in `src/domains/writing/components/related-tools.tsx`. Update the editorial records and inbound links in the files below. Maintain at least two live editorial link targets and four live related-card targets per retained page. If an SEO batch becomes empty, update `src/domains/writing/registry/tool-seo.ts` to remove its import and spread.
- Align the Writing hub and social metadata with the approved live count in `src/app/writing/layout.tsx` and `src/domains/writing/site.ts`. Align the homepage Writing claim in `src/data/tools.ts` and the hub promise in `src/app/writing/WritingIndexClient.tsx`.
- Update the browser test expectations for removed public routes in the files listed below. Keep their underlying component and pure-function tests where they continue to document the retained source.
- The current dynamic consumers are `src/app/writing/[slug]/page.tsx`, `src/lib/sitemap/sitemapSources.ts`, `src/app/sitemap.xml/route.ts`, `src/app/sitemaps/[key]/[category]/[page]/route.ts`, `src/middleware.ts`, and `src/components/shared/SeoContent.tsx`. They consume registry or content changes directly under this choice of 410 behavior. A different HTTP or ad-visibility policy would also require reviewing `src/lib/tools/aliases.json`, `src/lib/tools/comingSoonPage.ts`, `src/components/AdSenseVerification.tsx` and the corresponding route tests.
- Recheck with `_scripts/writing-reconcile.mjs`, `scripts/check-writing-related-rows.mjs`, the Writing SEO validators, `scripts/check-sitemaps.ts` and `scripts/test-410.ts`. The existing scripts generally derive their tool set.

### Editorial files with removed records or inbound links

- `src/domains/writing/registry/seo/b1-intl.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b1-sessions.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b1-stats.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b10-references.ts` (2 affected slugs)
- `src/domains/writing/registry/seo/b11-editors.ts` (3 affected slugs)
- `src/domains/writing/registry/seo/b12-organizers.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b13-creative.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b15-templates.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b16-templates.ts` (2 affected slugs)
- `src/domains/writing/registry/seo/b19-creative.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b21-paraphrasing.ts` (2 affected slugs)
- `src/domains/writing/registry/seo/b22-academic.ts` (2 affected slugs)
- `src/domains/writing/registry/seo/b23-specialized.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b25-content.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b5-analysis.ts` (4 affected slugs)
- `src/domains/writing/registry/seo/b6-grammar.ts` (2 affected slugs)
- `src/domains/writing/registry/seo/b7-language.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b7-proofreading.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b8-extraction.ts` (4 affected slugs)
- `src/domains/writing/registry/seo/b9-citation.ts` (1 affected slugs)
- `src/domains/writing/registry/seo/b9-summaries.ts` (3 affected slugs)
- `src/domains/writing/registry/seo/source/batch-01-spelling-proofreading.json` (1 affected slugs)
- `src/domains/writing/registry/seo/source/batch-02-summarization-extraction.json` (5 affected slugs)
- `src/domains/writing/registry/seo/source/batch-03-research-reference.json` (3 affected slugs)
- `src/domains/writing/registry/seo/source/batch-04-localization-intl.json` (1 affected slugs)
- `src/domains/writing/registry/seo/source/batch-06-text-analysis-statistics.json` (4 affected slugs)
- `src/domains/writing/registry/seo/source/batch-07-grammar-style.json` (6 affected slugs)
- `src/domains/writing/registry/seo/source/batch-08-text-editing-drafting.json` (1 affected slugs)
- `src/domains/writing/registry/seo/source/batch-09-creative-writing.json` (1 affected slugs)
- `src/domains/writing/registry/seo/source/batch-10-content-marketing-copy.json` (1 affected slugs)
- `src/domains/writing/registry/seo/source/batch-11-specialized-academic.json` (3 affected slugs)

### Browser fixture files with removed public routes

- `e2e/writing-b1.test.ts`
- `e2e/writing-b10.test.ts`
- `e2e/writing-b11.test.ts`
- `e2e/writing-b12.test.ts`
- `e2e/writing-b21.test.ts`
- `e2e/writing-b25.test.ts`
- `e2e/writing-b5.test.ts`
- `e2e/writing-b6.test.ts`
- `e2e/writing-b8.test.ts`
- `e2e/writing-b9.test.ts`
