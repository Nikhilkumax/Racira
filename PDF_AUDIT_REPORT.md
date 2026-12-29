# Racira PDF Tools Audit Report

**Commit:** `21955c273c7fe5fc5929a46f40ea96f74c72335e`
**Audit Mode:** Production build (`next build` + `next start`, hidden tools off)

## 1. Summary Counts

| Metric | Count |
| :--- | ---: |
| Total Registered PDF Tools | 277 |
| Live Tools | 94 |
| Soon Tools (HTTP 410 in prod) | 183 |
| Live — BEST | 66 |
| Live — NEED FIX | 15 |
| Live — FAILED | 13 |
| Live — NOT VERIFIED | 0 |
| Live Content — GOOD | 82 |
| Live Content — WEAK | 12 |
| **Recommend KEEP** (BEST + GOOD) | **66** |
| **Recommend DEMOTE** | **211** |

### By Subcategory

| Subcategory | Total | Live | Soon |
| :--- | ---: | ---: | ---: |
| Organize PDF | 35 | 18 | 17 |
| Convert from PDF | 23 | 12 | 11 |
| Convert to PDF | 35 | 9 | 26 |
| Security | 9 | 4 | 5 |
| Forms & Signatures | 20 | 11 | 9 |
| OCR & Text | 6 | 1 | 5 |
| Edit PDF | 21 | 12 | 9 |
| Info & Inspection | 36 | 5 | 31 |
| Optimize & Color | 23 | 5 | 18 |
| Edit & Modify | 6 | 4 | 2 |
| Compare & Review | 1 | 0 | 1 |
| Print & Layout | 6 | 4 | 2 |
| Utilities | 56 | 9 | 47 |

### By Tier

| Tier | Total | Live | Soon |
| :--- | ---: | ---: | ---: |
| Easy | 94 | 94 | 0 |
| Medium | 28 | 0 | 28 |
| Hard | 31 | 0 | 31 |
| Untiered | 124 | 0 | 124 |

## 2. Critical Blockers & Failed Live Tools (13)

- **`markdown-to-pdf`** (Markdown to PDF): Processing error: WinAnsi cannot encode "═" (0x2550)
- **`protect`** (PDF Password Protector): Outputs completely unencrypted PDF (pdf-lib ignores ownerPassword/userPassword; verified with qpdf)
- **`unlock`** (PDF Password Remover): Processing error: Input document to `PDFDocument.load` is encrypted. You can use `PDFDocument.load(..., { ignoreEncryption: true })` if you wish to load the document anyways.
- **`set-owner-password`** (Set Owner Password): Outputs completely unencrypted PDF (pdf-lib ignores ownerPassword/userPassword; verified with qpdf)
- **`permission-editor`** (Permission Editor): Outputs completely unencrypted PDF (pdf-lib ignores ownerPassword/userPassword; verified with qpdf)
- **`fill-forms`** (Fill PDF Forms): Processing error: No form data provided
- **`create-form-fields`** (Create Form Fields): Processing error: No field specs provided
- **`form-field-renamer`** (Form Field Renamer): Processing error: No rename map provided
- **`import-form-data`** (Import Form Data): Processing error: No form data provided
- **`replace-image`** (Replace Image): Processing error: No replacement image provided.
- **`pdf-to-word`** (PDF to Word (Text)): Outputs HTML wrapped in .doc extension instead of real .docx
- **`pdf-to-powerpoint`** (PDF to Slides (Images)): Outputs a .zip of PNG images instead of real .pptx
- **`remove-annotations`** (Remove Annotations): Processing error: a.map is not a function

## 3. Shared Issues & Systemic Findings

- **Broken PDF Encryption / Security Tools**: `protect`, `set-owner-password`, and `permission-editor` call `pdf-lib`'s `doc.save({ ownerPassword, userPassword } as any)`, which `pdf-lib` 1.17.1 ignores. All three produce completely unencrypted PDFs (verified via `qpdf-wasm`). `unlock` calls `PDFDocument.load(bytes)` without decryption support and crashes on encrypted PDFs.
- **Misleading Office Conversions**: `pdf-to-word` outputs an HTML document with a `.doc` extension rather than a real `.docx`; `pdf-to-powerpoint` outputs a `.zip` of PNG images rather than a `.pptx`.
- **Form Tools Missing UI Inputs**: `fill-forms`, `create-form-fields`, `form-field-renamer`, and `import-form-data` have `inputs: null` in `tools.ts` and no custom options panel, so they always fail with `No form data provided` / `No field specs provided` / `No rename map provided`.
- **Corrupted / Bad Input Handling**: 13 live tools (`rotate`, `organize-pages`, `csv-to-pdf`, `html-to-pdf`, `rtf-to-pdf`, `text-to-pdf`, `upload-signature`, `type-signature`, `pdf-hash`, `pdf-size-analyzer`, `pdf-to-base64`, `comic-info`, `json-to-pdf`, `pdf-to-zip`) did not surface a clear error when given `corrupted.pdf` (either `usePdfEditor` silently ignored the failure or text/bytes tools treated corrupt bytes as raw text/data).
- **Runtime CDN Dependencies**: Live PDF pages fetch `https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.x/dist/tabler-icons.min.css` and `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs` at runtime.
- **SEO & Content Gaps**: 55 of 94 live tools are under 500 words. `clone-pages` falls back to `genericSeo`; `rotate` uses legacy headings without `Privacy & Security` or `FAQ`. All `Organize PDF` (except `rotate`/`clone-pages`) and `Convert from PDF` tools now have server-rendered `What is`, `How to Use`, `Why Use`, `Privacy & Security`, and `FAQ` sections.
- **Duplicate Names & Orphans**: 6 duplicate tool names (`ocr`/`ocr-pdf`, `extract-text`/`pdf-to-text`, `edit-bookmarks`/`bookmark-pdf`, `version-detector`/`version-checker`, `grayscale`/`grayscale-pdf`, `booklet-maker`/`create-booklet`). 21 orphan `case` statements in `src/lib/pdf/pdf-tools.ts` not in `tools.ts`.
- **AdSense Verification (`NEXT_PUBLIC_ADSENSE_VERIFY=snippet`)**: Script `adsbygoogle.js?client=ca-pub-2583149493013973` appears on `/`, `/pdf`, `/pdf/extract-pages`, `/pdf/organize-pdf`, and `/privacy-policy`. `/pdf/nonexistent-tool-404` and `/pdf/merge` return HTTP 410 with 0 AdSense scripts.
- **TypeScript (`tsc --noEmit`)**: Exited with code 2 (30 errors total: 1 in `audit-tmp/inventory.ts` and 29 in `e2e/writing-*.test.ts`; 0 errors in `src/`).
- **`prebuild` Gate**: `npm run build` failed at `scripts/color-seo-drift-check.mjs` (unrelated `colors` domain drift). Production `next build` succeeded directly.

## 4. Important Tools That Narrowly Miss (15)

- **`rotate`** (PDF Rotate Pages): NEED FIX (usePdfEditor does not show error on corrupted PDF; requires explicit rotate click before download); WEAK content (missing Privacy & Security or FAQ section)
- **`organize-pages`** (Rearrange Pages): NEED FIX (bad/corrupted input did not show a clear error)
- **`clone-pages`** (Clone Pages): NEED FIX (Default/unfilled pages input leaves pageCount unchanged (4 -> 4)); WEAK content (uses genericSeo fallback, missing Privacy & Security or FAQ section)
- **`csv-to-pdf`** (CSV to PDF): NEED FIX (bad/corrupted input did not show a clear error)
- **`html-to-pdf`** (HTML to PDF): NEED FIX (bad/corrupted input did not show a clear error)
- **`rtf-to-pdf`** (RTF to PDF): NEED FIX (bad/corrupted input did not show a clear error)
- **`text-to-pdf`** (Text to PDF): NEED FIX (bad/corrupted input did not show a clear error)
- **`upload-signature`** (Upload Signature Image): NEED FIX (bad/corrupted input did not show a clear error)
- **`type-signature`** (Type Signature): NEED FIX (bad/corrupted input did not show a clear error)
- **`pdf-hash`** (PDF Hash): NEED FIX (bad/corrupted input did not show a clear error)
- **`pdf-size-analyzer`** (PDF Size Analyzer): NEED FIX (bad/corrupted input did not show a clear error)
- **`pdf-to-base64`** (PDF to Base64): NEED FIX (bad/corrupted input did not show a clear error)
- **`comic-info`** (Comic Info Generator): NEED FIX (bad/corrupted input did not show a clear error)
- **`json-to-pdf`** (JSON to PDF): NEED FIX (bad/corrupted input did not show a clear error)
- **`pdf-to-zip`** (PDF to ZIP): NEED FIX (bad/corrupted input did not show a clear error)

## 5. Licenses & BentoPDF Ported Files

### PDF Libraries & Engines

| Package | Version | License | Notes |
| :--- | :--- | :--- | :--- |
| `pdf-lib` | 1.17.1 | MIT | Permissive |
| `@pdf-lib/fontkit` | 1.1.1 | MIT | Permissive |
| `pdfjs-dist` | 4.10.38 | Apache-2.0 | Permissive |
| `jspdf` | 4.2.1 | MIT | Permissive |
| `jspdf-autotable` | 5.0.8 | MIT | Permissive |
| `jszip` | 3.10.1 | (MIT OR GPL-3.0-or-later) | Dual-licensed (includes GPL option — verify MIT/BSD election) |
| `tesseract.js` | 7.0.0 | Apache-2.0 | Permissive |
| `@neslinesli93/qpdf-wasm` | 0.3.0 | ISC | Permissive |
| `muhammara` | 6.0.6 | Apache-2.0 | Permissive |
| `@matbee/libreoffice-converter` | NOT_IN_NODE_MODULES | unknown | Permissive |
| `node-forge` | 1.4.0 | (BSD-3-Clause OR GPL-2.0) | Dual-licensed (includes GPL option — verify MIT/BSD election) |
| `heic2any` | 0.0.4 | MIT | Permissive |
| `marked` | 18.0.7 | MIT | Permissive |
| `markdown-it` | 15.0.0 | MIT | Permissive |
| `turndown` | 7.2.5 | MIT | Permissive |
| `turndown-plugin-gfm` | 1.0.2 | MIT | Permissive |
| `papaparse` | 5.5.4 | MIT | Permissive |
| `xlsx` | 0.18.5 | Apache-2.0 | Permissive |
| `fast-xml-parser` | 5.11.0 | MIT | Permissive |
| `tiff` | 7.1.3 | MIT | Permissive |
| `qrcode` | 1.5.4 | MIT | Permissive |
| `bwip-js` | 4.11.4 | MIT | Permissive |
| `jsqr` | 1.4.0 | Apache-2.0 | Permissive |
| `dompurify` | 3.4.14 | (MPL-2.0 OR Apache-2.0) | Permissive |
| `file-saver` | 2.0.5 | MIT | Permissive |
| `pixelmatch` | 7.2.0 | ISC | Permissive |

- **BentoPDF Ported Files**: 295 files in `src/domains/pdf/lib/bento/` plus 6 files outside `bento/` (`src/domains/pdf/registry/tool-seo.ts`, `src/domains/pdf/registry/tools.ts`, `src/lib/pdf/form-creator-extraction.ts`, `src/lib/pdf/redact-engine.ts`, `src/lib/pdf/validate-signature.ts`, `src/lib/pdf/wasm-loaders.ts`).
- **Excluded AGPL/Proprietary Engines**: PyMuPDF (AGPL), LibreOffice-WASM, and CoherentPDF are excluded from the live build.

## 6. Final Lists

### KEEP (66)

```text
extract-pages
headers-footers
keep-nth-page
insert-blank-pages
crop-pages
replace-page
split-odd-even
tint-pages
pdf-to-image
pdf-to-epub
pdf-to-html
pdf-to-markdown
image-to-pdf
svg-to-pdf
add-watermark
add-text-box
add-text
add-shapes
add-background
add-bleed
add-callout
add-crop-marks
add-date-stamp
add-grid-overlay
add-stamps
add-timestamp
version-detector
metadata-editor
add-initials
export-form-data
flatten-forms
uniform-page-size
n-up-layout
print-margin-adjuster
pdf-diff
insert-pdf-at
overlay-pdf
scale-content
split-every-n
add-arrow
create-booklet
add-margin
duplex-simulator
optimize-fonts
add-page-numbers
highlight-form-fields
base64-to-pdf
remove-metadata
pdf-statistics
bates-numbering
background-color
sanitize-pdf
text-color
flatten-annotations
rotate-custom
divide-pages
pdf-to-png
pdf-to-webp
pdf-to-bmp
pdf-to-tiff
view-metadata
fix-page-size
posterize
page-dimensions
pdf-to-text
pdf-to-cbz
```

### DEMOTE (211)

```text
merge
merge-with-toc
split
rotate
delete-pages
organize-pages
batch-merge
clone-pages
move-page
page-range-picker
remove-blank-pages
reverse-pages
swap-pages
trim-pages
extract-images
pdf-to-csv
pdf-to-json
pdf-to-long-image
pdf-to-odt
pdf-to-svg
pdf-to-xml
word-to-pdf
excel-to-pdf
csv-to-pdf
epub-to-pdf
html-to-pdf
markdown-to-pdf
powerpoint-to-pdf
rtf-to-pdf
text-to-pdf
protect
unlock
redact
form-field-extract
batch-watermark
set-owner-password
ocr
extract-text
alt-text-presence-checker
text-density-map
add-image
draw-on-pdf
highlight-text
add-comments
edit-bookmarks
add-qr-code
edit-links
permission-editor
strike-text
underline-text
file-info
extract-tables
detect-duplicates
image-count
language-detector
attachment-viewer
viewer
extract-citations
color-space-detector
colorblind-preview
continuous-scroll-viewer
dual-page-viewer
font-inspector
layer-viewer
extract-data-patterns
preview-card
print-preview
producer-detector
search-viewer
structure-inspector
table-structure-detector
vector-path-inspector
word-counter
unique-word-count
compress
batch-compress
grayscale
batch-metadata
color-analyser
metadata-template
clean-metadata
sign
draw-signature
upload-signature
type-signature
fill-forms
create-form-fields
form-field-inspector
form-field-renamer
form-to-html
import-form-data
signature-presence-checker
remove-signatures
signature-booklet
sign-pdf
pdf-layers
edit-pdf-text
bookmark-pdf
scanner-effect
table-of-contents
edit-attachments
add-page-labels
compare-pdfs
pdf-multi-tool
booklet-maker
imposition-layout
replace-image
batch-convert
batch-rename
compliance-report
dark-mode-reader
duplex-prep
mark-required-fields
remove-attachments
bookmark-navigator
contrast-ratio-checker
totalize-amounts
document-properties
embedded-font-checker
encryption-strength-checker
filename-sanitizer
font-size-auditor
pdf-hash
heading-hierarchy-visualizer
sanitize-links
icc-profile-reader
downsample-images
integrity-verifier
interleave
remove-javascript
label-sheet
language-tag-checker
mirror-flip
find-personal-data
reading-order-visualizer
revision-history
self-destruct
generate-toc
tagged-pdf-checker
thumbnail-browser
thumbnails
qr-link
link-inventory
whiteout
pdfa-structural-checker
pdfua-basic-checker
pdfx-structural-checker
reading-time
make-searchable
shrink-report
size-breakdown
tts-prep
version-checker
add-pdf-properties
edit-metadata
attachment-inspector
pdf-size-analyzer
extract-headings
extract-email-addresses
extract-phone-numbers
extract-keywords
extract-hyperlinks
pdf-to-rtf
pdf-to-base64
invert-colors
grayscale-pdf
pdf-to-word
pdf-to-excel
pdf-to-powerpoint
comic-info
xml-to-pdf
flatten
remove-annotations
bmp-to-pdf
png-to-pdf
heic-to-pdf
webp-to-pdf
json-to-pdf
scan-to-pdf
combine-single-page
extract-attachments
pdf-to-zip
linearize-pdf
remove-restrictions
validate-signature
certificate-inspector
cbz-to-pdf
compress-pdf
deskew-pdf
email-to-pdf
fb2-to-pdf
font-to-outline
mobi-to-pdf
ocr-pdf
odg-to-pdf
odp-to-pdf
ods-to-pdf
odt-to-pdf
pages-to-pdf
pdf-to-docx
pdf-to-pdfa
prepare-pdf-for-ai
psd-to-pdf
pub-to-pdf
rasterize-pdf
tiff-to-pdf
timestamp-pdf
vsd-to-pdf
wpd-to-pdf
wps-to-pdf
xps-to-pdf
```
