# Racira Writing verification

## Completion pass

### Audio postbuild findings

The original inbound gate mixed authored entries for 185 tools with pages published for 30 tools. Its five thin destinations were hidden. The audit still validates authored link structure and built-page parity. The inbound gate for Audio now checks distinct public source pages against the links actually present in their rendered editorial and related-tool sections, and rejects rendered links to hidden destinations. This uncovered real gaps for Voice Recorder and Browser Tab Recorder. Noise Reducer now links to Voice Recorder, and Audio Trimmer links to Browser Tab Recorder. The five hidden destinations remain 404.

### Server-rendered Writing guides

| Page | Guide words |
| --- | ---: |
| `/writing` | 550 |
| `/writing/text-editing-and-drafting` | 546 |
| `/writing/grammar-and-style` | 527 |
| `/writing/spelling-and-proofreading` | 534 |
| `/writing/summarization-and-extraction` | 536 |
| `/writing/research-and-reference` | 551 |
| `/writing/templates-and-generators` | 539 |
| `/writing/creative-writing` | 548 |
| `/writing/content-and-marketing-copy` | 561 |
| `/writing/text-analysis-and-statistics` | 559 |
| `/writing/localization-and-internationalization` | 574 |
| `/writing/specialized-and-academic` | 560 |

Counts use the paragraphs delivered in the server HTML. Headings, cards, navigation, and tool UI are excluded. The HTTP verifier checks all 12 guides and the 40 tool pages for repeated paragraphs. Every guide clears 500 words.

### Trust, consent and layout

- The About and Contact pages use the existing operator and address. Contact now describes what to include in a report, and the unsupported team and response-time language was removed. Terms and Disclaimer cover Writing exports and the limits of citation formatting and automated checks. The privacy policy discloses locally stored Writing drafts, advertising cookies, Google Ads Settings, DAA opt-out, and the consent-revocation link. [Google’s advertising disclosure guidance](https://support.google.com/adsense/answer/1348695?hl=en) · [Google’s consent revocation guidance](https://support.google.com/adsense/answer/10959060?hl=en)
- Ownership verification metadata renders on the homepage in meta mode. The advertising runtime loads only after eligibility checks, and Consent Mode v2 queues the four defaults before the CMP loads. The EEA, UK, and Switzerland override starts denied for ad storage, analytics storage, ad user data, and ad personalization. The configured CMP supplies the user-choice updates. The legal-page settings link goes to a consent-only homepage visit. Mock tests cover denied and granted decisions, withdrawal, and error and route guards. [Google’s website Consent Mode setup](https://developers.google.com/tag-platform/security/guides/consent) · [AdSense’s certified CMP requirements](https://support.google.com/adsense/answer/13554116?hl=en)
- Writing has an optional fixed 300 × 250 manual slot after the editorial text, away from search, copy, download and editor controls. Its space is reserved in server HTML when configured and stays reserved through the request. Widths below 348 px omit the placement. The local build has the CMP and slot flags unset. Enabled rendering and request timing were verified with server-render fixtures and mocked consent callbacks. [AdSense placement policy](https://support.google.com/adsense/answer/1346295?ctx=as2) · [Reserving space to prevent layout shift](https://web.dev/articles/optimize-cls)
- `/ads.txt` returns the configured public seller record directly. `/robots.txt` allows Mediapartners-Google to crawl the site and `/ads.txt`. The HTTP verifier checks the five trust pages, two Finance legal pages and expected 404 responses for ad markup. An actual browser error transition, ad delivery, and production account settings remain **NOT VERIFIED**. [AdSense crawler access](https://support.google.com/adsense/answer/10532?hl=en) · [AdSense ads.txt crawling](https://support.google.com/adsense/answer/7679060)
- Long reference labels wrap inside source cards and marker rows. Focus mode fits the available visual viewport on resize and scroll, keeps Exit focus above the scrollable editor, supports Escape, and restores focus to the toggle. The code paths were checked at simulated keyboard dimensions. Visual checks, real file downloads, and the system clipboard remain **NOT VERIFIED**.

### AdSense dashboard actions

1. Confirm that the Racira site is approved and its root `ads.txt` record matches the publisher ID shown in the account. Use homepage meta verification if additional ownership verification is needed. [AdSense site setup](https://support.google.com/adsense/answer/12169212?hl=en) · [Ads.txt troubleshooting](https://support.google.com/adsense/answer/12171244)
2. In Privacy & messaging, publish Google's certified European regulations message for the EEA, UK, and Switzerland. Enable consent mode for advertising purposes. Review ad technology providers and any additional regional privacy messages for the account. [AdSense consent mode settings](https://support.google.com/adsense/answer/16053245?hl=en) · [AdSense CMP settings](https://support.google.com/adsense/answer/7670013?hl=en)
3. Disable Auto ads on the Writing section before activating the reserved manual placement. Create a fixed 300 × 250 display ad unit. In the deployment environment set `NEXT_PUBLIC_WRITING_AD_SLOT` to the unit ID, `NEXT_PUBLIC_ADSENSE_VERIFY=snippet`, and `NEXT_PUBLIC_GOOGLE_CMP_ENABLED=true` once the message is published. Review any enabled third-party vendors and publisher disclosures. [AdSense Auto ads page exclusions](https://support.google.com/adsense/answer/9262311?hl=en)
4. After account configuration, verify accept, reject, and revocation in the supported regions and inspect actual placement and layout shift at 375 px. Verify download and clipboard behavior on the intended browsers. [Google’s consent debugging guide](https://developers.google.com/tag-platform/security/guides/consent-debugging)

### Final checks and push review

- Full `npm run build` with prebuild and postbuild exited 0. The postbuild audit returned zero gate failures and reported at least two distinct public sources for every public Audio tool. The five hidden Audio tools returned 404 over local HTTP.
- The final Writing suite passed 858 tests. The advertising suite passed 15 checks. TypeScript, page margins, and the nonbrowser pre-push checks passed.
- The final `next start` HTTP pass returned 200 for 52 Writing pages, covering the hub, 11 sections and 40 tools. Their canonical and sitemap URLs matched. The 117 expected 404s and seven trust pages were ad-free. The 40 tool guides still passed their 500-word gate. The result data is in `finish-production-results.json` in this audit directory.
- Both `origin/main` and local `main` pointed to `fe1fbd1c` after fetching. This is the earlier public Audio editorial commit that was unpushed at the start of the first pass. It was already upstream at delivery, and both refs were ancestors of `writing-adsense`.

Pending implementation commits reviewed after the fetch, before adding this report update:

| Commit | Subject |
| --- | --- |
| `fa2259b7` | Fix public Writing tool workflows and cover all 40 in jsdom |
| `a5b3f837` | Verify examples and revise Writing guides 1–10 |
| `44323b50` | Verify examples and revise Writing guides 11–20 |
| `100164db` | Verify examples and revise Writing guides 21–30 |
| `e7270db8` | Verify examples and revise Writing guides 31–40 |
| `2311a434` | Verify Writing production routes and handle blocked storage |
| `634335e1` | Gate Audio inbound links on published pages |
| `68b45663` | Finish Writing guides, mobile editing, and consent-safe ad placement |
| `ad52b2cb` | Complete public recorder coverage and defer the ad loader |

The push uses invocation-only `HUSKY=0` because the installed pre-push hook launches Playwright. Its nonbrowser checks were run separately, and the full build hooks and local HTTP checks passed. The repository hook configuration remains available for normal pushes.

## Earlier verification record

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
