# Missing script and test references

The scan covered imports and statically resolvable file paths in `scripts/`, `e2e/`, and the commands in `package.json`. It cannot resolve inputs supplied at runtime. Every script file named directly by an npm command exists.

## Recovered allow-list modules

| Module | Exports expected by surviving callers |
| --- | --- |
| `src/domains/audio/allowlist.ts` | `AUDIO_ALLOWLIST` in `scripts/generate-live-manifest.ts` |
| `src/domains/writing/allowlist.ts` | `WRITING_ALLOWLIST` in the manifest and Writing SEO render scripts, and `WRITING_ALLOWLIST` and `isWritingAllowed` in Writing e2e tests |
| `src/domains/developers/allowlist.ts` | `DEVELOPER_ALLOWLIST` in the restored Developer manifest validation |
| `src/domains/colors/allowlist.ts` | Historical `COLORS_ALLOWLIST`, `COLORS_ALLOWLIST_SET`, `isColorAllowed`, and `isShowHiddenColorToolsEnabled` recovered from the logs |

## Still missing

| Reference | Expected exports or callers |
| --- | --- |
| `src/domains/audio/registry.ts` | `audioInventory` in `generate-live-manifest.ts` and `validate-audio-seo-render.mjs` |
| `src/domains/writing/registry.ts` | `publicWritingCategories` in `generate-live-manifest.ts`, `validate-writing-seo-render.mjs`, and `e2e/writing-visibility.test.ts` |
| `src/domains/colors/hold.ts` | Historical `COLORS_HOLD_SLUGS` and `isColorHeld`. The scanned current callers contain no import of this file. |
| `./src/domains/photo/registry.ts` from `scripts/check_photo_find.js` | `findTool` and `ALL_TOOLS`. The path resolves under `scripts/`. |
| `./src/domains/design/registry.ts` from `scripts/count_design.ts` | `totalCount` and `allTools`. The path resolves under `scripts/`. |
| `./src/domains/crypto/registry.js` from `scripts/count_crypto2.js` | `TOOLS` |
| `./src/data/productivity/tools.ts` from `scripts/count_prod_3.js` | `CATEGORIES` |
| `src/data/developers/tools.ts` | File input to `check_dev_icons.js`, `count_dev.js`, and `fix_global_aliases.js` |
| `src/data/productivity/tools.ts` | File input to `fix_global_aliases.js` |
| `src/data/presentation/tools.ts` | File input to `count_presentation.js` |
| `src/data/calculators/` | Directory input to `detect_phase1.mjs` |
| `src/domains/{crypto,education,engineering,insight,music,security,travel}/registry.ts` | File inputs to the corresponding legacy counter scripts. `fix_edu.js` also reads the Education registry. |
| `scratch/closeout-output/` | `diff-b.pdf`, `replace-image-input.pdf`, `replacement-blue.png`, `overlay-base.pdf`, and `overlay-layer.pdf` used by `e2e/pdf-closeout-verify.test.ts` |
| `scratch/batch-a2-output/` | `test-book.epub`, `test-image.png`, `test-image.svg`, `replacement.png`, and `overlay.pdf` used by `e2e/pdf-medium-working.test.ts` |
| `scratch/seo-batch.json` | Example input in the SEO batch script usage. `scratch/seo-batch-generated.ts` is an example generated output. |
| `ts-node`, `ts-node/register` | Legacy script dependency. `check_photo_find.js` calls `register`, and `count_prod_3.js` imports the registration entry point. |
| `puppeteer`, `cheerio` | Unresolved packages in the legacy crawlers and verifiers. `crawl-calculators.js` imports both whole modules. `prod_dom_fetch.js`, `prod_dom_fetch_2.js`, `verify_3d_tool.js`, and `verify_cad_live2.js` load the Puppeteer module. |
