# Developer content Batch A

Base: edd266083bef52cae88d96ddbd4f75ba1961d8bc. Batch A is local only; do not push or deploy. Old Batch 15 is Batch B and remains out of scope.

Production prerequisite: GitHub's Vercel status reports success for edd26608 (deployment https://vercel.com/nikhilkumaxs-projects/racira/4QHMXRkwdgAQkJe2ft9psJxWjaN2). The Developer sitemap passed: 45 unique URLs, comprising the hub, 10 categories and 34 public tools, with all 282 hidden slugs excluded. Ten sampled hidden Developer URLs returned first-response 404s. An initial Playwright sitemap request hit ECONNRESET; a subsequent complete fetch-based reconciliation passed. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/developer-sitemap-results.json and hidden-results.json.

Open item outside Developer scope: the Calculator breadcrumb regression targets inner duplicate links and failed live on Yield to Maturity, although its snapshot showed the visible outer Finance link correctly. Calculator is unchanged and this item does not block Batch A.

Each batch's source is src/domains/developers/registry/seo/source/batch-NN.json. Regenerate using `node scripts/apply-developer-content-batch.cjs NN`; check with `--check`. `node scripts/check-developer-content.cjs NN` executes every documented fixture against the actual generated tool definition and checks unique authored paragraphs and FAQs. `--public` extends duplicate checks to all 34 public entries once replacements are complete.

PASS in this log means the documented examples and content checks passed, not the full Batch B release matrix or an AdSense approval guarantee. Browser and final integration evidence will be appended. Regional consent/account-side CMP checks require separate evidence and remain NOT TESTED until actually verified.

## Completed old batches

- Batch 03: PKCE Generator, Random Password Generator, Source Map Decoder — PASS; 5 documented examples executed. Added authored source regeneration, separate small metadata map, safe literal code-block rendering, and duplicate-prose/FAQ plus actual-definition checks. PKCE uses the fixed published verifier/challenge vector; random password uses controlled randomness solely in its fixture. Production generation is unchanged.

- Batch 04: Swagger to Postman Collection, Timezone Converter, JWT Decoder — PASS; 10 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-04-examples.log.

- Batch 05: Hash Generator, HMAC Generator, JWT Generator — PASS; 13 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-05-examples.log.

- Batch 06: JSON Formatter, JSON Validator, JSON Escape / Unescape — PASS; 11 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-06-examples.log.

- Batch 07: JSON Diff, JSON Path Finder, JS Object to JSON — PASS; 8 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-07-examples.log.

- Batch 08: CSV to JSON, JSON to CSV, JSON to TypeScript — PASS; 7 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-08-examples.log.

- Batch 09: JSON to YAML, YAML to JSON, YAML Validator — PASS; 9 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-09-examples.log.

- Batch 10: Base64 Encoder / Decoder, URL Encoder / Decoder, SQL Formatter — PASS; 19 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-10-examples.log.

- Batch 11: Line Sorter, Duplicate Line Remover, Prisma Schema Formatter — PASS; 7 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-11-examples.log.

- Batch 12: ESM / CommonJS Converter, Markdown Previewer, Markdown to HTML — PASS; 7 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-12-examples.log.

- Batch 13: SVG Clip Path Generator — PASS; 3 documented examples executed against actual definitions. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/batch-13-examples.log.

## Remaining

Batch A content work (old batches 03–14) was pushed through 6b2fa574 with approval. Vercel reported success for that commit. Batch B / old batch 15 is in progress locally; its fixes must not be pushed without approval.

## Batch 14 and local integration

- Batch 14 content/metadata: PASS. About qualifies browser processing and Finance contact submissions; Contact requests synthetic reproductions and qualifies response timing; Terms distinguishes original and third-party materials and public scope; Disclaimer distinguishes exact tools from projections; Privacy removes hidden Developer-feature claims and no longer asserts that all ad scripts are disabled. Metadata is distinct and accurate for all 34 public tools. CSS Grid/UUID privacy and stale FAQs/claims were corrected without changing either implementation.
- `npm run developers:check-content`: PASS. Checks exact coverage of the 31 rewrites, metadata for all 34 public tools, generated/source parity, repeated public paragraphs and FAQ questions. It is part of `developers:check-loaders`, already invoked by prebuild.
- `node --test src/lib/developers/__tests__/content-validation.test.cjs`: PASS, 5 tests, including negative fixtures for copied paragraphs, repeated FAQ questions and stale metadata, plus CRLF checkout compatibility.
- `node scripts/check-developer-content.cjs --public`: PASS, all 99 documented examples against the actual definitions; Markdown Previewer uses a real browser because its sanitizer requires a DOM. TypeScript examples compile independently; both module examples execute with the documented exports; SVG IDs/references are checked before normalizing variable IDs for comparison.
- `e2e/developers-content-batch-a.test.ts`: 31 tool tests plus trust-page test. The final browser run passed all 32 at 375px, including documented outputs, nonempty-result clipboard/download comparisons, metadata, resource-free Markdown behavior, SSR headings and unchanged URLs. An initial run hit an incorrectly escaped CSS selector in this new harness; it was corrected before the passing runs. Evidence: C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/content-browser-final.log and content-browser-results.json.
- Full `tsc --noEmit`: PASS, exit 0. `developers:check-loaders`: PASS. Logs are under C:/RaciraDeveloperAudit-20261230/batch-a-live-gate/.
- Isolated committed-tree production build: PASS, 868 generated pages, exit 0, prebuild/postbuild gates passed. Built HTML for all 31 rewritten Developer tools contains its explanations, descriptions and all 99 documented result snippets. Isolated sitemap reconciliation also passed with no duplicates. Evidence: isolated-build.log, production-content-smoke.json and isolated-sitemap-check.log under the audit directory. Validation used commit 9adb37cb before this progress-only update; runtime source is identical. This is normal integration validation, not the deferred full 34-tool Batch B matrix.

## Consent and remaining verification

EEA, UK and Switzerland IP-egress testing, AdSense account-side CMP certification/configuration, acceptance/rejection/preferences/revocation and personalized-request sequencing: NOT TESTED. No verified regional egress or account session is available. Browser locale/geolocation would not establish these facts. A single available-egress observation of the production Developer hub saw no ad script, verification meta, TCF API or consent dialog during the observation window; this does not prove ad/CMP behavior in other regions or a current violation.

Google's current publisher requirements: https://support.google.com/adsense/answer/13554116?hl=en. Google advertising privacy-disclosure guidance: https://support.google.com/adsense/answer/1348695?hl=en. The content changes do not implement a CMP or change ad configuration. Regional/account verification remains open before any claim of consent readiness.

Quoted Printable Encoder remains NOT TESTED for its deferred matrix. CSS Grid/UUID have prior passing live functional regressions; this batch only amends their metadata/disclosures. Full 34-tool release testing, all hidden URLs and re-audit remain Batch B. No email was sent to test delivery. Calculator remains unchanged. Do not push or deploy these local commits.

## Batch B execution record

- Approved push: exactly 12 Batch A commits ending 6b2fa57439b40b0c25afc58b580b513c21fb80f8; no unrelated/uncommitted work. Vercel status: success, deployment https://vercel.com/nikhilkumaxs-projects/racira/36vjeUgGePWyoFozjxpdxXwoEsZG.
- Live and baseline local crawls: PASS, all 282 hidden Developer URLs return first-response 404 with not-found bodies; exactly 45 Developer sitemap URLs; 837 link occurrences, no broken internal links/anchors. Evidence: C:/RaciraDeveloperAudit-20261230/batch-b/live-crawl.json and local-baseline-crawl.json.
- Confirmed baseline failures: password Length 4.5 emitted a value ending in undefined; an instrumented delayed Web Crypto operation demonstrated an older hash replacing a newer input's result. Unsupported file encodings were also silently decoded with replacement characters. Fixes validate password length before generation, ignore obsolete computations and decode uploaded text with fatal UTF-8 validation. Data URL readers retain their existing path.
- Original password definition edited in src/lib/developers/tools/security.tsx and generated definitions regenerated with developers:generate-loaders. No generated-only implementation patch.
- Added 256 direct-definition matrix cases plus browser matrices for all text tools, generator combinations, every documented example, Copy/Download/Clear/Reset/Upload, and six margin widths. Large text uses a native value setter plus an input event to simulate paste; native browser fill of many Unicode lines was prohibitively slow. Initial URI and margin expectations were corrected after inspecting browser normalization and the existing 48px icon + 16px header gap; these were harness issues, not layout/URI code fixes.
- Quoted Printable now has an authored MIME use case and verified body examples. Unit coverage includes wrapping limits, CRLF/LF/CR, soft breaks, lowercase escapes, Unicode, malformed data and rejected legacy encodings. Its file-preserving CRLF example explicitly uses Upload, since textarea insertion can normalize line endings.
- Added exact/near-copy screening with tool-name stripping and synonym normalization plus negative regression tests. No near-copy candidates across the 34 current entries at the documented threshold; this heuristic is combined with editorial review and is not a semantic uniqueness proof.
- Local fixed production build and complete final browser rerun: pending. Do not treat earlier partial browser runs as the final release verdict. Evidence directory: C:/RaciraDeveloperAudit-20261230/batch-b. No Batch B fixes have been pushed.
