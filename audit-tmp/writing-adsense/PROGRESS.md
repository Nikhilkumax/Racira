# Writing AdSense progress

- Started from `main` at `fe1fbd1c`, one commit ahead of `origin/main`. The existing deletion of `test-results/.last-run.json` is out of scope.
- Created `writing-adsense`. Confirmed 40 distinct allow-listed tools. Scene & Chapter Organizer is outside the list.
- The requested `REPORT.md` and `FIX_PLAN.md` were absent at the start. The root `WRITING_AUDIT.md` predates the allow-list and is used only for leads.
- Batch 1 covers the 40 public components in jsdom and the Writing engine unit suite. Fixes include English-script readability eligibility, keycap emoji and drafting counts, local draft persistence, citation author editing, Markdown URL isolation, duplicate footnote result IDs, timer completion, and export error feedback.
- Batch 2 will update guides in four groups of ten, pairing the published worked examples with assertions in `tests/writing/examples.mjs`. Production HTTP checks are pending. Visual checks are NOT VERIFIED.
- Content group 1 covers `apostrophe-error-finder` through `email-subject-line-tester`. The static render gate checks 500 body words and rejects duplicate paragraphs and FAQs across tool guides.
- Content group 2 covers `footnote-formatter` through `outline-builder`. The review also corrected the headline score denominator and made the HTML footnote export escape the body and link the references to their notes.
- Content group 3 covers `overused-word-finder` through `rich-text-editor`. Readability now explains the actual six scores and the unsupported-script message, and Poetry Form Guide describes spelling-based rhyme groups.
- Content group 4 covers `sentence-count-tool` through `writing-sprint-timer`. All 40 guides have tested examples and individual privacy disclosures. Social captions now provide a copy control for each destination.
