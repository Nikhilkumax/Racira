# Hidden Audio Tools

The public Audio inventory comes from [the Audio allow-list](src/domains/audio/allowlist.ts).
Hidden entries remain in the registry with their original status, components, and authored copy.
Their public URLs return HTTP 404.

To open a hidden URL locally, use PowerShell to start the development server on loopback.

```powershell
$env:SHOW_HIDDEN_AUDIO_TOOLS = "true"
npm run dev -- --hostname 127.0.0.1
```

Visit `http://127.0.0.1:3002/audio/<slug>`. Live tools open their editors and stubs open their existing Coming Soon page. Production ignores the flag.

To restore a tool publicly, confirm that its registry status is `live` and its renderer is wired, then add its slug to `AUDIO_ALLOWLIST`. Run `npm run build` to validate the entry and regenerate the live manifest. Check the restored URL, category, and sitemap on the production build.

---

# Hidden Developer Tools

The Developer allow-list now contains **34 public tools**. In approved Batch 3, `promise-visualizer` and `diff-merge-tool` were removed from the allow-list only. Their implementations, registry entries and authored content remain intact. Both production URLs must return real HTTP 404 responses and stay out of search, related links, sitemaps and the live manifest.

To keep Racira's `/developers` category focused on the highest-quality tools, only the slugs listed in [`src/domains/developers/allowlist.ts`](src/domains/developers/allowlist.ts) are publicly visible.

All hidden developer tools remain intact in the codebase (components, registry entries, and SEO content). Hidden tool URLs return a real HTTP `404` in production and are excluded from grids, search, related tools, sitemaps, and the live manifest.

## Owner-approved demotion: cancelled Batches 4–8

The owner cancelled Batches 4–8 and removed the following 19 tools from public scope. They remain intact. Public inventory: **34 tools**, **282 hidden registry tools**. Restore only after the stated checks and accurate content are reviewed, the owner approves restoration, and the allow-list/manifest/tests are updated. The four now-empty categories (`regex`, `network-devops`, `web-seo-dev`, `config-and-infrastructure`) return real 404s and remain out of discovery.

| Tool | Restore reason / required review |
|---|---|
| `backslash-escape` | Owner-withdrawn pending verification: Verify escape/unescape round trips, quotes, backslashes and invalid escapes; align the page claims with the tested behavior. |
| `case-converter` | Owner-withdrawn pending verification: Verify word boundaries, acronyms and supported Unicode/case conversions; document the actual conversion rules. |
| `hex-encoder-decoder` | Owner-withdrawn pending verification: Verify independent UTF-8 byte vectors and reject malformed hex without changing data. |
| `utf-8-encoder-decoder` | Owner-withdrawn pending verification: Verify Unicode byte round trips and malformed byte handling against independent UTF-8 answers. |
| `query-string-parser` | Owner-withdrawn pending verification: Verify duplicate, reserved and prototype-named keys, plus percent/plus decoding and empty values. |
| `env-to-json-converter` | Owner-withdrawn pending verification: Verify quoted and multiline values, comments and exact value preservation; document the supported dotenv subset. |
| `html-to-markdown` | Owner-withdrawn pending verification: Verify supported HTML structures, tables, links and escaping; keep unsupported behavior explicit. |
| `markdown-table-formatter` | Owner-withdrawn pending verification: Verify escaped pipes, alignment, empty cells and cell-content preservation. |
| `meta-tag-generator` | Owner-withdrawn pending verification: Verify safe HTML attribute escaping and actual generated metadata fields; remove unsupported claims. |
| `xml-formatter` | Owner-withdrawn pending verification: Verify strict XML errors and preservation of mixed content, whitespace and text ordering. |
| `clamp-calculator` | Owner-withdrawn pending verification: Verify equal/reversed viewport bounds, units and known clamp interpolation answers. |
| `box-shadow-generator` | Owner-withdrawn pending verification: Verify valid CSS units/ranges and nonnegative blur, plus matching preview/export behavior. |
| `subnet-calculator` | Owner-withdrawn pending verification: Verify supported address families and /0, /24, /31 and /32 reference results; correct family/range claims. |
| `unix-timestamp-converter` | Owner-withdrawn pending verification: Verify signed timestamps, seconds/milliseconds selection and supported date ranges without silent unit changes. |
| `url-slug-generator` | Owner-withdrawn pending verification: Verify the declared accent, Unicode, punctuation and separator normalization rules. |
| `url-parser` | Owner-withdrawn pending verification: Verify duplicate query values and accurate component preservation without silent overwriting. |
| `regex-tester` | Owner-withdrawn pending verification: Info-line visibility is already closed. Review remaining flag, invalid-pattern and match/zero-length behavior plus page claims. |
| `bcrypt-generator` | Owner-withdrawn pending verification: Verify independent known-answer interoperability and SSR/hydration behavior; complete accurate tool-specific content. |
| `cron-expression-builder` | Owner-withdrawn pending verification: Verify the supported cron dialect, field counts/ranges and expression descriptions. |

## Local Preview

To preview hidden developer tools locally without modifying the allow-list, run the dev server with:

```bash
NEXT_PUBLIC_SHOW_HIDDEN_TOOLS=true npm run dev
```

This flag only takes effect when `NODE_ENV === "development"` and has **no effect** in production builds.

## How to Restore a Hidden Tool

1. **Finish the tool** — Verify its implementation in `src/lib/developers/tools/`, ensure it is registered in `src/domains/developers/registry.ts` with `status: "live"`, and confirm its SEO content in `src/domains/developers/registry/tool-seo.json` / `tool-seo.ts` is complete and non-templated (500+ words).
2. **Test locally** — Run `NEXT_PUBLIC_SHOW_HIDDEN_TOOLS=true npm run dev` and test `/developers/<slug>` in the browser.
3. **Add its slug to the allow-list** — Add the exact registry slug to `DEVELOPER_ALLOWLIST` in `src/domains/developers/allowlist.ts`. (The build will fail if the slug does not exist in `src/domains/developers/registry.ts`.)
4. **Verify & deploy** — Run `npm run build` (which automatically regenerates `src/generated/live-manifest.json` via `prebuild`), verify `/developers/<slug>` returns HTTP `200`, and deploy.

## Intentionally Left References & Cross-Domain Notes

- **Privacy Policy (`src/app/(home)/privacy-policy/page.tsx`)**: Plain-text `<code>` references to `/developers/subresource-integrity-generator`, `/developers/websocket-tester`, and `/developers/badge-generator` were intentionally left untouched (they are not `<a>` links).
- **Vigenère Cipher URLs**: Both `/developers/vigenre-cipher-tool` and `/developers/vigenere-cipher-tool` return HTTP `404` while the tool is hidden.
- **Cross-Domain Canonicals (`src/lib/tools/crossDomainCanonical.json`)**: `css-filter-generator` (`colors`) and `password-entropy-calculator` (`calculator`) automatically fall back to self-canonical while their `/developers/<slug>` target is hidden, and will automatically restore their `/developers/<slug>` canonical when added back to `DEVELOPER_ALLOWLIST`.
- **`b64Encode` Audit (`src/lib/developers/tools/`)**: Audited all `b64Encode` callers across live and hidden developer tools. Only `jwt-generator` (live) passed raw binary signature bytes to `b64Encode` (fixed to use `bufToBase64Url`). All hidden callers (`basic-auth-generator` in `security.tsx`, `rsa-key-generator` using `btoa` directly) encode UTF-8 strings or use `btoa` on raw bytes directly; no hidden developer tools have the `b64Encode` raw-byte misuse.

---

# Hidden Color Tools

To keep Racira's `/colors` category focused on verified, high-quality tools, only the **74** slugs listed in [`src/domains/colors/allowlist.ts`](src/domains/colors/allowlist.ts) (`COLORS_ALLOWLIST`) are publicly visible.

All **184** hidden color tools remain intact in the codebase (`src/domains/colors/registry.ts`, `src/domains/colors/registry/impl/`, and `src/domains/colors/seo/`). Hidden tool URLs return a real HTTP `404` in production (including any empty category pages such as `color-data`), with no redirects, no Coming Soon pages, and no ad code, and are excluded from grids, category pages, search, related tools, sitemaps, and `src/generated/live-manifest.json`.

### Newly Demoted Batch (46 Tools — `COLORS_AUDIT_V3.md`)

- **Design-system references (9)** — compute OKLCH approximations instead of official published hexes: `tailwind-color-reference`, `material-design-color-reference`, `bootstrap-color-reference`, `ant-design-color-reference`, `fluent-ui-color-reference`, `chakra-ui-color-reference`, `radix-color-reference`, `open-color-reference`, `ibm-carbon-color-reference`.
- **Other functional failures (2)** — `color-format-converter` (rejects non-hex round-trip inputs), `rgb-cube-visualizer` (renders 2D `InteractiveColorWheel` instead of a 3D RGB cube).
- **Duplicates (11)** — share identical components with another kept tool: `screen-color-picker`, `daily-color-palette-generator`, `seasonal-color-finder`, `color-overlay-generator`, `daily-color-generator`, `hue-circle-interactive`, `pastel-color-generator`, `neon-color-generator`, `earth-tone-color-generator`, `color-wheel-theory-guide`, `color-trend-analyzer`.
- **Not verified (24)** — full known-answer, score/restart, or edge-case behaviour not yet proven: `skin-tone-color-finder`, `color-wheel-interactive`, `color-theory-reference-tool`, `color-naming-challenge`, `color-memory-test`, `mesh-gradient-generator`, `gradient-previewer`, `gradient-collection-browser`, `gradient-angle-calculator`, `lucky-color-generator`, `color-of-the-year-browser`, `flag-color-extractor`, `brand-color-library`, `hair-color-reference`, `eye-color-reference`, `cultural-color-palettes`, `color-memory-game`, `color-from-text-mood-tool`, `cmyk-channel-mixer`, `primary-secondary-tertiary-colors`, `zodiac-color-generator`, `birth-month-color-generator`, `emotion-color-finder`, `lucky-number-color`.

## Local Preview

To preview hidden color tools locally without modifying the allow-list, run the dev server with:

```bash
NEXT_PUBLIC_SHOW_HIDDEN_TOOLS=true npm run dev
```

This flag only takes effect when `NODE_ENV === "development"` and has **no effect** in production builds.

## How to Restore a Hidden Color Tool

1. **Fix & verify the tool** — Ensure its component in `src/domains/colors/registry/impl/` works accurately with no hydration or console errors, handles invalid/empty inputs cleanly, and is usable at 375px mobile width.
2. **Verify SEO content** — Confirm its authored SEO entry in `src/domains/colors/seo/source/*.json` and `src/domains/colors/seo/batch*.ts` accurately describes what the tool does (500+ words, no links to hidden tools).
3. **Mark live & add to allow-list** — Set `status: "live"` for the slug in `src/domains/colors/registry.ts` and add the exact slug to `COLORS_ALLOWLIST` in `src/domains/colors/allowlist.ts`.
4. **Sync `registry-meta.ts` if needed** — Ensure the slug is present in `src/domains/colors/registry/registry-meta.ts`.
5. **Verify & deploy** — Run `npm run build` (which regenerates `src/generated/live-manifest.json` via `prebuild` and runs `audit-seo-quality.mjs` via `postbuild`), verify `/colors/<slug>` returns HTTP `200`, and deploy.

---

# Hidden Writing Tools

Writing exposes the 40 built tools in [the Writing allow-list](src/domains/writing/allowlist.ts). The 104 tools below retain their registry status, components, editorial content, and tests. The production middleware returns HTTP 404 for those routes. The four existing coming-soon entries are outside this demotion.

## Local preview

In PowerShell, start the development server on loopback:

```powershell
$env:SHOW_HIDDEN_WRITING_TOOLS = "true"
npm run dev -- --hostname 127.0.0.1
```

Open `http://127.0.0.1:3002/writing/<slug>` directly. The public hub, sitemap and link lists still use the allow-list. Hidden previews omit canonicals and structured data. Production ignores the flag.

## Restore a Writing tool

1. Preview the tool and verify its component, registry status, and editorial content.
2. With approval, replace a slug in `WRITING_ALLOWLIST` to keep the required total at 40. If the approved quota changes, update the build validation in `scripts/generate-live-manifest.ts` as part of that change.
3. Run `npm run build` to validate the allow-list and regenerate the manifest. Verify production responses, section visibility, sitemap, editorial links and related cards for the changed slugs.
4. Update this list to reflect the approved change.

## Hidden slugs

```text
about-page-builder
abstract-generator
academic-journal-reference-formatter
academic-paper-section-planner
academic-writing-tone-checker
active-voice-converter
ad-copy-framework-builder
argument-mapping-tool
author-profile-writer
average-word-length-calculator
bibliography-builder
bidirectional-text-tester
bio-generator
block-based-editor
blog-post-outline-builder
brand-voice-guide-builder
bullet-point-extractor
bullet-to-prose-converter
case-study-template
character-profile-builder
clarity-score-tool
conflict-and-resolution-planner
consistent-spelling-checker
counterargument-generator
cta-button-copy-generator
debate-script-formatter
dialogue-practice-tool
draft-versioning-tool
email-template-library
email-to-formal-letter-converter
ending-generator
endnote-manager
executive-summary-builder
faq-generator
first-line-generator
flash-fiction-timer
flesch-kincaid-score-calculator
focus-sentence-highlighter
formality-adjuster
formality-level-detector
genre-blender-idea-tool
grammar-checker
grant-proposal-outline
gunning-fog-index-calculator
headline-rewriter
important-sentence-highlighter
irb-consent-form-template
jargon-remover
job-description-writer
key-points-extractor
landing-page-copy-builder
legal-citation-formatter
lexical-diversity-calculator
literature-review-organizer
locale-aware-sort-tool
locale-date-formatter
logical-fallacy-detector
microcopy-library
newsletter-template-builder
newspaper-article-citation-maker
number-format-checker
number-locale-formatter
paragraph-compressor
peer-review-checklist
plagiarism-self-check-prep-tool
plot-point-mapper
plot-structure-planner
press-release-template
privacy-policy-template
product-description-writer
product-launch-copy-builder
proper-noun-checker
proposal-template
rfp-response-builder
rtl-text-tester
sales-page-copywriting-tool
scene-and-chapter-organizer
scene-description-builder
scientific-abstract-builder
sentence-complexity-analyzer
sentence-rewriter
sentence-variety-checker
simplify-text-tool
smog-index-calculator
story-beat-builder
story-idea-generator
style-consistency-enforcer
style-guide-adherence-checker
survey-question-builder
tagline-generator
technical-report-template
technical-to-plain-language-converter
terms-of-service-template
testimonial-formatter
text-expansion-estimator
text-fingerprint-analyzer
tldr-generator
tone-analyzer
value-proposition-builder
villain-motivation-builder
vocabulary-richness-scorer
world-building-template
writing-portfolio-builder
writing-prompt-generator
```

## Existing coming-soon URLs

These four URLs also return HTTP 404 in production. They precede the Writing demotion and are outside the 104-tool count.

```text
doi-to-citation-converter
isbn-lookup-and-formatter
text-translation-previewer
url-to-citation-tool
```

---

# Hidden CAD Tools

The [CAD allow-list](src/domains/cad/allowlist.ts) contains the 16 public CAD tools. The other 103 slugs, including Coming Soon entries, retain their registry entries and return HTTP 404 in production. The GD&T reference library remains available at `/cad/gdt`.

## Local preview

In PowerShell, bind the development server to loopback.

```powershell
$env:SHOW_HIDDEN_CAD_TOOLS = "true"
npm run dev -- --hostname 127.0.0.1
```

Open `http://127.0.0.1:3002/cad/<slug>` directly. Built tools open their existing interfaces and planned entries open their Coming Soon pages. The public catalog still uses the allow-list. The flag is limited to development requests on localhost.

To restore a CAD tool publicly, verify its live registry entry and component, then replace an approved slug in `CAD_ALLOWLIST`. The build validates the 16 distinct live slugs and regenerates the public manifest.

---

# Hidden PDF Tools

The [PDF allow-list](src/domains/pdf/allowlist.ts) controls the 31 public PDF tools. The 246 slugs below retain their registry entries, implementations, and copy and return HTTP 404 in production.

## Local preview

Bind the development server to loopback and set the preview flag for the current PowerShell session.

```powershell
$env:NEXT_PUBLIC_SHOW_HIDDEN_PDF_TOOLS = "true"
npm run dev -- --hostname 127.0.0.1
```

Open an implemented tool directly at `http://127.0.0.1:3002/pdf/<slug>`. Public listings still use the allow-list.

## Restore a tool

1. Verify the implementation and check that the tool can run with its existing UI, worker assets, and dependencies.
2. Add its slug to the PDF allow-list and mark its registry entry `live`. Update the required counts if the public catalog is being expanded.
3. Run `npx tsx scripts/generate-live-manifest.ts` and build with preview disabled. Verify the page, related links, search, counts, and sitemaps.
4. Update the list below to match the remaining hidden slugs.

## Demoted slugs

```text
add-arrow
add-background
add-bleed
add-callout
add-comments
add-crop-marks
add-date-stamp
add-grid-overlay
add-image
add-page-labels
add-pdf-properties
add-qr-code
add-shapes
add-text-box
add-timestamp
alt-text-presence-checker
attachment-inspector
attachment-viewer
base64-to-pdf
batch-compress
batch-convert
batch-merge
batch-metadata
batch-rename
batch-watermark
bates-numbering
bmp-to-pdf
booklet-maker
bookmark-navigator
bookmark-pdf
cbz-to-pdf
certificate-inspector
clean-metadata
clone-pages
color-analyser
color-space-detector
colorblind-preview
combine-single-page
comic-info
compare-pdfs
compliance-report
compress
compress-pdf
continuous-scroll-viewer
contrast-ratio-checker
create-form-fields
csv-to-pdf
dark-mode-reader
delete-pages
deskew-pdf
detect-duplicates
divide-pages
document-properties
downsample-images
draw-on-pdf
draw-signature
dual-page-viewer
duplex-prep
duplex-simulator
edit-attachments
edit-bookmarks
edit-links
edit-metadata
edit-pdf-text
email-to-pdf
embedded-font-checker
encryption-strength-checker
epub-to-pdf
excel-to-pdf
export-form-data
extract-attachments
extract-citations
extract-data-patterns
extract-email-addresses
extract-headings
extract-hyperlinks
extract-images
extract-keywords
extract-phone-numbers
extract-tables
extract-text
fb2-to-pdf
file-info
filename-sanitizer
fill-forms
find-personal-data
fix-page-size
flatten
flatten-annotations
font-inspector
font-size-auditor
font-to-outline
form-field-extract
form-field-inspector
form-field-renamer
form-to-html
generate-toc
grayscale
grayscale-pdf
heading-hierarchy-visualizer
heic-to-pdf
highlight-form-fields
highlight-text
html-to-pdf
icc-profile-reader
image-count
import-form-data
imposition-layout
integrity-verifier
interleave
invert-colors
json-to-pdf
keep-nth-page
label-sheet
language-detector
language-tag-checker
layer-viewer
linearize-pdf
link-inventory
make-searchable
mark-required-fields
markdown-to-pdf
merge
merge-with-toc
metadata-template
mirror-flip
mobi-to-pdf
move-page
ocr
ocr-pdf
odg-to-pdf
odp-to-pdf
ods-to-pdf
odt-to-pdf
optimize-fonts
organize-pages
overlay-pdf
page-dimensions
page-range-picker
pages-to-pdf
pdf-diff
pdf-hash
pdf-layers
pdf-multi-tool
pdf-size-analyzer
pdf-to-base64
pdf-to-bmp
pdf-to-cbz
pdf-to-csv
pdf-to-docx
pdf-to-epub
pdf-to-excel
pdf-to-image
pdf-to-json
pdf-to-long-image
pdf-to-odt
pdf-to-pdfa
pdf-to-powerpoint
pdf-to-rtf
pdf-to-svg
pdf-to-tiff
pdf-to-webp
pdf-to-word
pdf-to-xml
pdf-to-zip
pdfa-structural-checker
pdfua-basic-checker
pdfx-structural-checker
permission-editor
png-to-pdf
posterize
powerpoint-to-pdf
prepare-pdf-for-ai
preview-card
print-margin-adjuster
print-preview
producer-detector
protect
psd-to-pdf
pub-to-pdf
qr-link
rasterize-pdf
reading-order-visualizer
reading-time
redact
remove-annotations
remove-attachments
remove-blank-pages
remove-javascript
remove-restrictions
remove-signatures
replace-image
reverse-pages
revision-history
rotate
rtf-to-pdf
sanitize-links
sanitize-pdf
scan-to-pdf
scanner-effect
search-viewer
self-destruct
set-owner-password
shrink-report
sign
sign-pdf
signature-booklet
signature-presence-checker
size-breakdown
split
strike-text
structure-inspector
swap-pages
table-of-contents
table-structure-detector
tagged-pdf-checker
text-color
text-density-map
text-to-pdf
thumbnail-browser
thumbnails
tiff-to-pdf
timestamp-pdf
tint-pages
totalize-amounts
trim-pages
tts-prep
type-signature
underline-text
unique-word-count
unlock
upload-signature
validate-signature
vector-path-inspector
version-checker
version-detector
viewer
vsd-to-pdf
webp-to-pdf
whiteout
word-counter
word-to-pdf
wpd-to-pdf
wps-to-pdf
xml-to-pdf
xps-to-pdf
```


---

# Hidden Font Tools

To keep Racira's `/typography` (Racira Fonts) category focused on verified, high-quality tools, only the **25** slugs listed in [`src/domains/typography/allowlist.ts`](src/domains/typography/allowlist.ts) (`TYPOGRAPHY_ALLOWLIST`) are publicly visible.

All **83** hidden font tools (**79** previously `live` and **4** `soon`) remain intact in the codebase (`src/domains/typography/registry.ts`, `src/domains/typography/components/tools/`, and `src/domains/typography/registry/seo/`). Hidden tool URLs return a real HTTP `404` in production (no `410`, `noindex`, redirect, Coming Soon page, or ad code) and are excluded from grids, category/subcategory pages, search, related-tool widgets, inline `SeoContent` links, sitemaps, and `src/generated/live-manifest.json`.

## Local Preview

To preview hidden font tools locally without modifying the allow-list, run the dev server with:

```bash
NEXT_PUBLIC_SHOW_HIDDEN_TOOLS=true npm run dev
```

This flag only takes effect when `NODE_ENV === "development"` and has **no effect** in production builds.

## How to Restore a Hidden Font Tool

1. **Finish & verify the tool** — Ensure its component in `src/domains/typography/components/tools/` is wired in `src/domains/typography/components/tools/registry.ts`, has `status: "live"` in `src/domains/typography/registry.ts`, renders with zero hydration or console errors, and produces accurate output.
2. **Verify SEO content** — Confirm its authored SEO entry in `src/domains/typography/registry/seo/` accurately describes the tool.
3. **Add its slug to the allow-list** — Add the exact registry slug to `TYPOGRAPHY_ALLOWLIST` in `src/domains/typography/allowlist.ts`. (The build will fail if the slug does not exist, is not `live`, or lacks a wired component.)
4. **Verify & deploy** — Run `npm run build` (which regenerates `src/generated/live-manifest.json` via `prebuild`), verify `/typography/<slug>` returns HTTP `200`, and deploy.

## Hidden Slugs (83)

```text
font-format-converter
web-font-subsetter
font-metadata-editor
ligature-finder
web-font-tester
custom-text-font-preview
pangram-font-tester
font-specimen-sheet
multi-font-comparison
font-size-preview
font-line-height-tester
font-letter-spacing-tester
font-rendering-preview
serif-sans-pairing-tool
display-body-pairing-tool
heading-caption-pairing
contrast-pairing-checker
font-harmony-visualizer
brand-font-stack-builder
monospace-pairing-tool
google-fonts-pairing-picker
font-style-contrast-analyzer
modular-scale-calculator
line-height-optimizer
letter-spacing-calculator
paragraph-width-optimizer
vertical-rhythm-builder
type-hierarchy-planner
heading-scale-visualizer
caption-and-footnote-scale
css-typography-token-generator
font-character-extractor
font-css-generator
font-face-declaration-builder
variable-font-axis-exporter
font-license-inspector
glyph-browser
dingbat-and-symbol-explorer
kerning-pair-inspector
opentype-feature-explorer
glyph-comparison-tool
missing-glyph-detector
unicode-block-explorer
emoji-unicode-mapper
text-justification-previewer
hyphenation-tester
widow-and-orphan-detector
pull-quote-designer
initial-cap-styler
running-head-previewer
text-box-shape-wrapper
optical-margin-alignment-preview
dyslexia-font-simulator
font-accessibility-evaluator
body-text-legibility-grader
color-on-color-text-checker
font-for-elderly-simulator
low-vision-font-tester
mobile-font-size-checker
css-font-stack-builder
css-variable-font-builder
font-loading-strategy-builder
css-fluid-typography-builder
css-letter-spacing-tool
css-line-height-tool
print-type-specification-sheet
editorial-style-guide-generator
magazine-column-setter
newspaper-typography-previewer
book-interior-layout-preview
footnote-and-endnote-formatter
running-head-planner
chapter-header-designer
index-page-layout-preview
lettering-style-previewer
outlined-text-generator
shadow-text-generator
3d-text-effect-preview
neon-text-previewer
retro-type-style-maker
hand-lettering-guide-sheet
monogram-letter-designer
logo-type-tester
```
