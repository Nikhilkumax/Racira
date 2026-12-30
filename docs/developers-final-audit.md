# Developer Tools final local audit

December 30, 2026. Scope: 34 allowlisted tools, ten Developer category pages,
their hub and shared navigation, legal and advertising behavior. The initial
working tree was clean; no existing uncommitted changes needed preservation.
No push, deployment or AdSense account update was performed.

**Local tools: 34 PASS, zero HIDE. Actual consent-message publication and
racira.com verification remain NOT TESTED pending owner setup and approval.**

## Changes

- Quoted-printable preserves hard CRLF, LF and CR line endings, escapes UTF-8
  bytes and trailing whitespace, soft-wraps within 76 characters and reports
  malformed decoding input without crashing.
- Upload starts invalidate previous computations and clear stale output before
  FileReader completes. Developer pages now display notifications for processing,
  blocked clipboard access and empty exports.
- CSS Grid and UUID have explicit worked examples. Ten category pages have
  distinct guidance, tested examples and relevant limitations/FAQs in server HTML.
- Consent Mode v2 defaults deny all four signals. The certified Google CMP
  integration must be explicitly enabled; an ad tag waits for its successful
  consent callback. Legal/unavailable routes fail closed. Navigation starts a
  fresh document to clear third-party execution; error boundaries suppress ads.
  Privacy disclosures describe provider requests, third-party cookies and opt-out.
- Calculator heading/search alignment follows the platform container. Public
  category breadcrumbs, the Calculator hub link and a public search result were
  clicked successfully. The crawl found no public Calculator anchor failures.
  The reported deployed behavior must still be checked after release approval.

## Validation

All browser work used Chromium against production builds and `next start`.

| Check | Result |
|---|---|
| Developer/sitemap unit suites | PASS: 77 tests |
| Independent transform matrix | 255 PASS; one DOM-only entry NOT TESTED in Node. Markdown Previewer passed its browser matrix instead. |
| Full browser suite | 123 executed: 122 passed; one quoted-printable clipboard comparison failed because Windows normalizes bare CR. After correcting that platform-specific expectation, the complete example test passed on the latest build. Rendered output and downloads retain separate checks. |
| Latest-build checks | PASS: 13 checks covering category examples, JavaScript-disabled HTML, all 34 tools' SSR/metadata/margins, Calculator navigation/search, hidden routes and consent/error navigation |
| Latest quoted-printable matrix | PASS: complete text/options/file matrix repeated against the latest build |
| Additional UI checks | PASS: blocked clipboard/empty-export feedback; mobile menus, theme toggle and footer destinations |
| Typecheck | PASS: tsc --noEmit |
| Full build | PASS, including prebuild checks and postbuild SEO audit; zero gate failures |
| Content | PASS: source parity, unique metadata/prose/FAQs; no high-similarity paragraph matches. This heuristic is not a general semantic proof. |
| Margins | PASS: script has zero warnings; browser checks at 375, 390, 768, 1024, 1366 and 1536px |
| Manifest/sitemaps | PASS: Developer hub, ten categories and 34 tools exactly once |
| Latest whole-site crawl | PASS: 510 pages, 80 sitemap documents, 9,913 internal link occurrences; zero HTTP failures, broken internal links or missing anchors |
| Hidden routes | PASS: all 282 hidden tools and four empty categories, canonical/slash/query variants (858 requests), script-free 404 with no redirect; client navigation also checked |
| ads.txt/robots.txt | PASS: tracked publisher record served directly as text/plain; Mediapartners-Google allowed |
| Footer/contact | PASS: all five links; configured address nikhil@racira.com |

The functional suite used build `5ssYAo8dYh3XJmFLDdZHC`. The final application
change added server-rendered category/hub content. Latest build
`uR1M3zbJvEN_4Ko_1lewg` passed the subsequent page/site checks, ten category examples,
crawl and corrected quoted-printable example test. Tool implementations and shared
action behavior were unchanged between these builds.

The combined config collects 129 distinct browser tests. Every test has passing
coverage across the full run and targeted runs above; this is not a claim of one
clean 129-test invocation. The full-run console log retains the failed clipboard
assertion. [The evidence summary](developers-final-audit-evidence.json) aggregates
passing cases from unmodified full/targeted logs. Local artifacts are under
`test-results/`, including `final-latest`, `qp-content-final`, `feedback-final`
and `menu-final`. Collection JSON is discovery metadata, not an execution report.
Test-only scrolling brings controls into view before clicks;
it does not force clicks or suppress notifications.

## Per-tool results

Works covers known answers, options, empty/invalid/large inputs, available controls,
file inputs, copy, clear/reset and downloads. Random generators have deterministic
fixtures and independent format/hash checks. Copy includes purpose, use, examples,
limitations and FAQs. 375px covers rendered width/overflow and controls; screenshots
are local artifacts. Broken links below means internal destinations and fragments.
Privacy PASS concerns reviewed tool processing and observed local-browser requests:
inputs stayed out of URLs/requests and first-party production analytics sent no
external events. Real advertising-provider behavior still needs live verification.

| Slug | Works | Unique copy | Server HTML | 375px | Broken links | Privacy safe | Result |
|---|---|---|---|---|---|---|---|
| base64-encoder-decoder | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| css-grid-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| csv-to-json | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| duplicate-line-remover | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| esm-commonjs-converter | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| hash-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| hmac-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| js-object-to-json | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-diff | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-escape-unescape | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-formatter | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-path-finder | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-to-csv | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-to-typescript | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-to-yaml | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| json-validator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| jwt-decoder | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| jwt-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| line-sorter | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| markdown-previewer | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| markdown-to-html | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| pkce-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| prisma-schema-formatter | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| quoted-printable-encoder | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| random-password-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| source-map-decoder | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| sql-formatter | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| svg-clip-path-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| swagger-to-postman-collection | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| timezone-converter | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| url-encoder-decoder | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| uuid-generator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| yaml-to-json | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |
| yaml-validator | PASS | PASS | PASS | PASS | 0 internal | PASS | PASS |

No public tool needed hiding. Other Developer tools remain 404, not 410.

## Remaining risks and NOT TESTED items

- **NOT TESTED:** actual AdSense message publication/certification status, real
  EEA/UK/Swiss accept/reject/manage/revoke flows, actual Consent Mode updates in
  Tag Assistant, live ad fill and provider behavior. Consent tests explicitly
  stub the provider response. Keep the enable flag off until account setup.
- **NOT TESTED:** deployed racira.com tools, Calculator breadcrumbs, hosting/cache
  behavior and live crawl after these changes.
- **NOT TESTED:** every real hosting/server failure. Browser checks cover the
  error marker and a simulated server-error document clearing previous ad execution.
- **NOT TESTED:** mailbox delivery, external link availability as a whole, other
  categories' algorithms, and browsers other than Chromium.
- The ad gate allows the root and recognized manifest-backed public routes.
  The release follow-up also permits published Finance articles and populated
  topics through a matching server-rendered eligibility marker; Finance admin
  and legal pages remain ad-free. Other non-registry routes remain ad-free.
- Windows clipboard normalization can change line-ending bytes; use quoted-printable
  downloads for byte-exact integration fixtures. Markdown to HTML exports raw source;
  sanitize untrusted output before rendering elsewhere. JWT decoding establishes
  neither signature validity nor trust.

## Owner actions

Follow [the AdSense steps](developers-adsense-manual-steps.md): publish Google's
European regulations message for racira.com, cover EEA/UK/Switzerland, enable
advertising Consent Mode signals, verify integration, review placements/exclusions
and revocation, and confirm the mailbox. Enable the documented build flags only
for an approved release. Meta verification and ads.txt can remain ad-script-free.

After explicit approval, push/release and repeat browser, consent, exclusions,
ads.txt/robots and crawl checks against racira.com. This report authorizes neither
a push nor deployment.

## Local commits

- `a7c88158`: preserve quoted-printable hard breaks.
- `df729a46`: gate advertising on certified consent and public routes.
- `556fca56`: invalidate uploads and display action feedback.
- `549c7ad0`: worked CSS Grid and UUID examples.
- `bb2715b5`: specific category guides and verified examples.
- The final audit/report commit hash is in the handoff and git log.

## Reproduce

In PowerShell, build and keep the production server running in one terminal:

```powershell
$env:RACIRA_DIST_DIR='.next-audit'
$env:NEXT_PUBLIC_ADSENSE_VERIFY='snippet'
$env:NEXT_PUBLIC_GOOGLE_CMP_ENABLED='true'
npm run build
npm run start -- -p 3219
```

In a second terminal:

```powershell
$env:RACIRA_TEST_BASE_URL='http://127.0.0.1:3219'
$env:BATCH_B_FIXED='1'
npx playwright test --config e2e/developers-final.config.ts
node scripts/crawl-public-site.mjs
npx tsx --test src/lib/developers/tools/__tests__/*.test.ts src/lib/sitemap/__tests__/developers-batch2.test.ts
npx tsc --noEmit
node scripts/audit-developer-matrix.cjs
npm run developers:check-content
npm run check:page-margin
npm run manifest:check
npm run sitemaps:check
```

Local test flags exercise the integration gate; they do not publish a consent
message or approve enabling live advertising.
