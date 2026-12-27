export const WRITING_ALLOWLIST: readonly string[] = [
  "apostrophe-error-finder",
  "capitalization-checker",
  "character-count-tool",
  "character-encoding-converter",
  "citation-formatter",
  "cliche-detector",
  "cover-letter-builder",
  "distraction-free-writing-editor",
  "document-diff-viewer",
  "email-subject-line-tester",
  "footnote-formatter",
  "headline-analyzer",
  "homophone-confusion-detector",
  "in-text-citation-builder",
  "keyword-density-analyzer",
  "language-detector",
  "manuscript-formatter",
  "markdown-editor",
  "meeting-summary-formatter",
  "outline-builder",
  "overused-word-finder",
  "passive-voice-detector",
  "poetry-form-guide",
  "punctuation-checker",
  "readability-grade-scorer",
  "reading-time-estimator",
  "redundancy-finder",
  "reference-list-generator",
  "resume-writer",
  "rich-text-editor",
  "sentence-count-tool",
  "social-post-caption-builder",
  "spell-checker",
  "text-summarizer",
  "thesis-statement-builder",
  "unicode-text-normalizer",
  "word-count-tool",
  "wordy-phrase-simplifier",
  "writing-goal-tracker",
  "writing-sprint-timer",
];

const writingAllowlist = new Set<string>(WRITING_ALLOWLIST);

export function isWritingAllowed(slug: string): boolean {
  return writingAllowlist.has(slug);
}

export function isHiddenWritingPreviewEnabled(host: string): boolean {
  return process.env.NODE_ENV === "development"
    && process.env.SHOW_HIDDEN_WRITING_TOOLS === "true"
    && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
}
