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

Old batches 14–14. Batch B / old batch 15: NOT STARTED.
