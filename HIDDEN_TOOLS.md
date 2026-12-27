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

To keep Racira's `/developers` category focused on the highest-quality tools, only the slugs listed in [`src/domains/developers/allowlist.ts`](src/domains/developers/allowlist.ts) are publicly visible.

All hidden developer tools remain intact in the codebase (components, registry entries, and SEO content). Hidden tool URLs return a real HTTP `404` in production and are excluded from grids, search, related tools, sitemaps, and the live manifest.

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

To keep Racira's `/colors` category focused on verified, high-quality tools, only the **120** slugs listed in [`src/domains/colors/allowlist.ts`](src/domains/colors/allowlist.ts) (`COLORS_ALLOWLIST`) are publicly visible.

All **138** hidden color tools remain intact in the codebase (`src/domains/colors/registry.ts`, `src/domains/colors/registry/impl/`, and `src/domains/colors/seo/`). Hidden tool URLs return a real HTTP `404` in production, including the nine slugs that previously had temporary redirects and are excluded from grids, category pages, search, related tools, sitemaps, and `src/generated/live-manifest.json`.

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
