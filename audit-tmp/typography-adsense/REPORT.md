# Typography AdSense audit

Branch `typography-adsense`. Implementation commit `20c6cd772d032c9ce3e13df7cfdb1a8739322f0c`. The worktree was clean at the start of the audit.

## Per-tool results

**Function PASS** covers known-answer values, code-level form interactions and simulated hydration. The tests ran in Node and jsdom. Clipboard permissions, font decoding, canvas encoding, downloading and printing use controlled test doubles where those platform APIs are needed. **NOT VERIFIED** applies to browser rendering and native integrations for every row.

Word counts cover the guide visible in server HTML. They exclude controls, navigation, related cards, structured data and the answers inside closed FAQs. The duplicate-sentence check also covers the FAQ answers. All 25 pages have distinct titles and meta descriptions.

| Public tool | Function | Fix | Visible words | Verdict |
| --- | --- | --- | ---: | --- |
| `font-previewer` | PASS | Matched the main specimen and CSS, synchronized waterfall leading, added copy feedback and accessible labels, and bounded specimen length. | 659 | Code and HTTP ready. Browser NOT VERIFIED. |
| `font-pairing-suggester` | PASS | Selecting a ranked pair preserves the sample text. Updated technical-body scoring and added a return to the top-three view. | 656 | Code and HTTP ready. Browser NOT VERIFIED. |
| `variable-font-sliders` | PASS | Limited controls to requested axes, removed the static Poppins option, and matched the preview to manual or automatic optical sizing. | 644 | Code and HTTP ready. Browser NOT VERIFIED. |
| `waterfall-font-preview` | PASS | Validated the entire size list, preserved order and duplicates, and replaced comment-only output with usable numbered CSS rules. | 662 | Code and HTTP ready. Browser NOT VERIFIED. |
| `type-scale-generator` | PASS | Validated role steps, preserved a valid base and ratio, and prevented invalid line-height styles. Verified 16, 20, 25 and 31.25px. | 652 | Code and HTTP ready. Browser NOT VERIFIED. |
| `fluid-type-scale-builder` | PASS | Validated endpoints, root and ratio, reused the clamp calculation and verified the independent role ranges. | 674 | Code and HTTP ready. Browser NOT VERIFIED. |
| `baseline-grid-calculator` | PASS | Rounded heading boxes upward to whole rows and included all eight named spacing tokens in the CSS. | 675 | Code and HTTP ready. Browser NOT VERIFIED. |
| `font-base64-encoder` | PASS | Validated the file signature, size and local decoder result. Corrected counts and MIME hints, preserved original bytes, and added full CSS download and clear handling. | 695 | Code and HTTP ready. Browser NOT VERIFIED. |
| `font-glyph-png-exporter` | PASS | Deduplicated code points, bounded canvas dimensions, waited for fonts, reported rendering errors and exported the current grid as a local PNG blob. | 688 | Code and HTTP ready. Browser NOT VERIFIED. |
| `unicode-character-explorer` | PASS | Looked up interior block positions, corrected catalog samples, and aligned inspection and copy with the first Unicode code point. | 661 | Code and HTTP ready. Browser NOT VERIFIED. |
| `special-character-picker` | PASS | Copied only the assembled string, added explicit clearing, and kept group filtering and individual copying independent. | 656 | Code and HTTP ready. Browser NOT VERIFIED. |
| `character-code-converter` | PASS | Reported both UTF-16 units for supplementary characters, made escapes unambiguous, and handled damaged surrogates and long inputs. | 661 | Code and HTTP ready. Browser NOT VERIFIED. |
| `drop-cap-generator` | PASS | Used the exported CSS in the preview, paired native initial-letter with a float fallback, and validated a representative three-line cap. | 674 | Code and HTTP ready. Browser NOT VERIFIED. |
| `text-column-layout-builder` | PASS | Corrected the measured column width and zero gap. Matched the designed width, rule and fill in the preview, with scrolling inside the panel. | 686 | Code and HTTP ready. Browser NOT VERIFIED. |
| `readability-score-calculator` | PASS | Reused the English tokenizer and scoring engine, corrected ARI character counting, and withheld SMOG for samples under 30 sentences. | 647 | Code and HTTP ready. Browser NOT VERIFIED. |
| `contrast-text-checker` | PASS | Validated HEX and size inputs and checked thresholds before formatting. Black on white returns 21:1 and #777777 on white fails normal-text AA. | 671 | Code and HTTP ready. Browser NOT VERIFIED. |
| `wcag-font-size-checker` | PASS | Verified both large-text boundaries, replaced a fabricated zoom verdict with manual checks, and calculated text-spacing values. | 677 | Code and HTTP ready. Browser NOT VERIFIED. |
| `css-clamp-calculator` | PASS | Validated the root and both endpoint pairs and verified exact rem and pixel clamp output for the 320px to 1280px example. | 684 | Code and HTTP ready. Browser NOT VERIFIED. |
| `font-face-generator` | PASS | Escaped CSS strings, validated the source URL, weight range and Unicode ranges, and kept the preview local. | 697 | Code and HTTP ready. Browser NOT VERIFIED. |
| `google-fonts-css-generator` | PASS | Restricted selection to a fixed catalog, validated style combinations and empty selections, sorted CSS2 tuples, and encoded link attributes as HTML. | 687 | Code and HTTP ready. Browser NOT VERIFIED. |
| `system-font-stack-generator` | PASS | Kept the preview and copy output on the same stack and corrected the slab stack’s generic fallback. | 665 | Code and HTTP ready. Browser NOT VERIFIED. |
| `text-shadow-builder` | PASS | Validated opaque and alpha HEX, capped layer count, preserved stacking order, and matched the preview and exported declarations. | 638 | Code and HTTP ready. Browser NOT VERIFIED. |
| `text-gradient-maker` | PASS | Shared CSS across preview and export, added a solid fallback and selection styling, and checked contrast by size against white. | 653 | Code and HTTP ready. Browser NOT VERIFIED. |
| `table-of-contents-typesetter` | PASS | Validated and parsed page labels, applied indentation and numbering consistently, and exported escaped HTML with matching leader CSS. | 695 | Code and HTTP ready. Browser NOT VERIFIED. |
| `calligraphy-guideline-generator` | PASS | Preserved zero slant, made millimetre measurements explicit, scoped print output to the sheet, and disabled irrelevant sizing controls. | 648 | Code and HTTP ready. Browser NOT VERIFIED. |

## Publication, privacy and consent

- The final local production server returned HTTP 200 for the hub, nine category pages and all 25 tools. All 83 hidden inventory tools returned HTTP 404, including four marked Coming Soon. Three unknown or nested paths also returned 404. The hidden pages had no canonical, structured data, Google Fonts link or advertising markup.
- The nine Typography child sitemaps contain exactly the 25 public tool URLs. The hub appears once in the pages sitemap. The hub, category pages, search registry and menu links expose only published entries. The loopback crawl verified 41 internal destinations and one fragment. Each public tool has at least two inbound links from distinct public tool pages.
- Seven preview tools load the fixed Google Fonts stylesheet. Each discloses that request, and the platform Privacy Policy names both Google font hosts. The Google Fonts CSS Generator creates link text from a fixed catalog. The Font Face Generator keeps entered font locations as text. The preview tools do not send sample text, file names or font bytes in requests. Typography search does not log its query.
- Advertising eligibility on Typography uses the existing shared consent loader and requires a matching server-rendered publication marker. Five legal or informational routes and the 404s were checked over HTTP for ad markup. Error handling is covered through the existing ad-exclusion markers and consent tests. No advertising flags were enabled.

| Typography category | Tools |
| --- | ---: |
| `/typography/font-preview-and-testing` | 4 |
| `/typography/type-scale-and-spacing` | 3 |
| `/typography/font-conversion-and-export` | 2 |
| `/typography/glyph-and-character-tools` | 3 |
| `/typography/text-rendering-and-layout` | 2 |
| `/typography/accessibility-and-readability` | 3 |
| `/typography/css-and-web-typography` | 6 |
| `/typography/print-and-editorial-typography` | 1 |
| `/typography/decorative-and-specialty-type` | 1 |

## Verification

- **PASS** · 50 Node and jsdom tests across the Typography suite and shared consent, routing and contrast suites. The Typography scenarios exercise all 25 tools, include known-answer assertions and capture hydration and console errors. The shared form check edits and restores more than 140 controls. The Base64 tests round-trip a repository TrueType file and a synthetic WOFF2 payload byte for byte.
- **PASS** · TypeScript with `node node_modules/typescript/bin/tsc --noEmit --incremental false` and a 6 GiB Node heap.
- **PASS** · Next.js production build exited 0. It generated 820 static pages. The build used `npm --ignore-scripts run build` with `RACIRA_DIST_DIR=audit-tmp/typography-adsense/build`. The site asset and manifest generation hooks were skipped. The manifest and relevant validators were run separately. The Browserslist database age produced a build warning.
- **PASS** · Typography source, strict registry, generated-source drift and server-rendered SEO validators. The repository-wide SEO quality audit and its self-test passed. The public guide word count was 638–697. The duplicate-sentence check passed.
- **PASS** · Live manifest, all sitemap checks, the AdSense verification-file check and the repository page-margin check. Typography’s 375px layout was also reviewed in source for shared edges, wrapping inputs and contained horizontal scrolling.
- **PASS** · Final production HTTP run using `node --import tsx tests/typography/production-http.mjs http://127.0.0.1:3383`. The script rejects non-loopback targets.

## Remaining manual checks

- **NOT VERIFIED** · Browser visuals, exact shared-edge alignment, horizontal overflow at 375px, keyboard and touch behavior, font loading and fallback across systems, and rendered variable axes and CSS previews.
- **NOT VERIFIED** · Native clipboard permissions and downloads, the browser font decoder and PNG renderer, and print output at actual millimetre scale.
- **NOT VERIFIED** · Deployed requests, live CMP behavior, AdSense serving and AdSense approval. No browser tests or live-site checks were performed.
