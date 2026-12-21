export interface NormalizeContext {
  title?: string;
  excerpt?: string;
}

export interface NormalizeResult {
  text: string;
  changes: string[];
}

const BULLET_CHAR_RE = /^(\s*)[•·▪●]\s*(.+)$/;
const TIGHT_DASH_BULLET_RE = /^(\s*)-([^\s-].*)$/;
const MARKDOWN_LIST_RE = /^\s*(?:[-*+]\s+|\d+[.)]\s+)/;
const TABLE_LINE_RE = /\|/;
const FENCE_RE = /^\s*(?:```|~~~)/;
const HEADING_RE = /^\s*#{1,6}\s+/;
const BLOCKQUOTE_RE = /^\s*>/;

const ASSISTANT_LINE_RE =
  /^(?:Here['’]s\b|Here is\b|Sure(?:[,!.\s:]|$)|Certainly(?:[,!.\s:]|$)|I['’]ll\b|I['’]ve\b|Let me\b|Okay(?:[,!.\s:]|$))/i;

function normalizeForCompare(s: string): string {
  return s
    .trim()
    .replace(/^#{1,6}\s+/, "")
    .replace(/^>\s*/, "")
    .replace(/^[*_]{1,3}|[*_]{1,3}$/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function matchesTitleOrStartsWith(line: string, title?: string): boolean {
  if (!title) return false;
  const normLine = normalizeForCompare(line);
  const normTitle = normalizeForCompare(title);
  if (!normLine || !normTitle) return false;
  return normLine === normTitle || normLine.startsWith(`${normTitle} `);
}

function matchesExcerpt(line: string, excerpt?: string): boolean {
  if (!excerpt) return false;
  const normLine = normalizeForCompare(line);
  const normExcerpt = normalizeForCompare(excerpt);
  if (!normLine || !normExcerpt) return false;
  return normLine === normExcerpt;
}

function isHeadingCandidate(
  line: string,
  prevLine: string | undefined,
  nextLine: string | undefined,
): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed.length > 80) return false;
  if (/[.!?:;,]$/.test(trimmed)) return false;
  if (HEADING_RE.test(trimmed)) return false;
  if (BLOCKQUOTE_RE.test(trimmed)) return false;
  if (MARKDOWN_LIST_RE.test(trimmed) || BULLET_CHAR_RE.test(trimmed)) return false;
  if (TABLE_LINE_RE.test(trimmed)) return false;
  if (/^!\[|^\[.*\]:/.test(trimmed)) return false;
  if (!/^[A-Z0-9]/.test(trimmed)) return false;

  const precededByBlankOrStart = prevLine === undefined || prevLine.trim() === "";
  const followedByLongerText =
    nextLine !== undefined &&
    nextLine.trim().length >= 30 &&
    !HEADING_RE.test(nextLine) &&
    !MARKDOWN_LIST_RE.test(nextLine) &&
    !BULLET_CHAR_RE.test(nextLine);

  return precededByBlankOrStart || followedByLongerText;
}

/**
 * Compute line-level protected masks for fenced code blocks and Markdown tables
 * so subsequent heuristics never alter code or table syntax.
 */
function computeProtectedLines(lines: string[]): boolean[] {
  const protectedMask = new Array<boolean>(lines.length).fill(false);

  // 1. Fenced code blocks
  let inFence = false;
  let fenceChar = "";
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!inFence) {
      const m = trimmed.match(/^(```+|~~~+)/);
      if (m) {
        inFence = true;
        fenceChar = m[1][0];
        protectedMask[i] = true;
      }
    } else {
      protectedMask[i] = true;
      if (trimmed.startsWith(fenceChar.repeat(3)) && /^[`~]+$/.test(trimmed)) {
        inFence = false;
        fenceChar = "";
      }
    }
  }

  // 2. Markdown tables (2+ consecutive unprotected lines containing `|` with a separator row)
  let i = 0;
  while (i < lines.length) {
    if (!protectedMask[i] && TABLE_LINE_RE.test(lines[i])) {
      let j = i;
      let hasSeparator = false;
      while (j < lines.length && !protectedMask[j] && TABLE_LINE_RE.test(lines[j])) {
        if (/^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[j])) {
          hasSeparator = true;
        }
        j++;
      }
      if (j - i >= 2 && hasSeparator) {
        for (let k = i; k < j; k++) {
          protectedMask[k] = true;
        }
      }
      i = j;
    } else {
      i++;
    }
  }

  return protectedMask;
}

/**
 * Conservatively normalize plain-text or pasted article bodies into clean
 * Markdown. Idempotent: well-formed Markdown returns byte-for-byte unchanged
 * with `changes: []`.
 */
export function normalizeArticleMarkdown(
  input: string,
  ctx?: NormalizeContext,
): NormalizeResult {
  if (!input || !input.trim()) {
    return { text: "", changes: [] };
  }

  const changes: string[] = [];

  // 1. Normalize line endings, NBSPs, and trailing spaces
  let text = input
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n");

  let lines = text.split("\n");
  let protectedMask = computeProtectedLines(lines);

  // 3. Convert bullet characters (`•`, `·`, `▪`, `●`) and tight `-item` to `- item`,
  //    and ensure blank lines before and after list blocks.
  let convertedBullets = 0;
  for (let i = 0; i < lines.length; i++) {
    if (protectedMask[i]) continue;
    const m = lines[i].match(BULLET_CHAR_RE);
    if (m) {
      lines[i] = `${m[1]}- ${m[2].trimStart()}`;
      convertedBullets++;
      continue;
    }
    const td = lines[i].match(TIGHT_DASH_BULLET_RE);
    if (td && !/^-{3,}$/.test(lines[i].trim())) {
      lines[i] = `${td[1]}- ${td[2]}`;
      convertedBullets++;
    }
  }
  if (convertedBullets > 0) {
    changes.push(`Converted ${convertedBullets} bullet${convertedBullets === 1 ? "" : "s"}`);
  }

  // Add blank lines before and after list blocks
  const isListLine = (idx: number) =>
    idx >= 0 &&
    idx < lines.length &&
    !protectedMask[idx] &&
    MARKDOWN_LIST_RE.test(lines[idx]);

  const spacedListLines: string[] = [];
  let addedListSpacing = false;
  for (let i = 0; i < lines.length; i++) {
    if (isListLine(i)) {
      const prev = spacedListLines[spacedListLines.length - 1];
      if (prev !== undefined && prev.trim() !== "" && !isListLine(i - 1)) {
        spacedListLines.push("");
        addedListSpacing = true;
      }
      spacedListLines.push(lines[i]);
      const next = lines[i + 1];
      if (next !== undefined && next.trim() !== "" && !isListLine(i + 1)) {
        spacedListLines.push("");
        addedListSpacing = true;
      }
    } else {
      spacedListLines.push(lines[i]);
    }
  }
  if (addedListSpacing && convertedBullets === 0) {
    changes.push("Added spacing around list blocks");
  }
  lines = spacedListLines;
  protectedMask = computeProtectedLines(lines);

  // Identify first non-empty line index so Rule 4 never turns a duplicate title
  // or leaked assistant line into a heading before Rules 6/7 remove it.
  const firstNonEmptyIdx = lines.findIndex((l) => l.trim() !== "");

  // 4. Headings
  let markedHeadings = 0;
  for (let i = 0; i < lines.length; i++) {
    if (protectedMask[i]) continue;
    const line = lines[i];
    if (
      i === firstNonEmptyIdx &&
      (matchesTitleOrStartsWith(line, ctx?.title) ||
        matchesExcerpt(line, ctx?.excerpt) ||
        ASSISTANT_LINE_RE.test(line.trim()))
    ) {
      continue;
    }
    if (isHeadingCandidate(line, lines[i - 1], lines[i + 1])) {
      lines[i] = `## ${line.trim()}`;
      markedHeadings++;
    }
  }
  if (markedHeadings > 0) {
    changes.push(`Marked ${markedHeadings} heading${markedHeadings === 1 ? "" : "s"}`);
  }

  // 5. Paragraphs: split consecutive non-blank text lines that aren't lists,
  //    blockquotes, tables, or code.
  const paraLines: string[] = [];
  let splitCount = 0;
  const isPlainOrHeading = (idx: number) => {
    if (idx < 0 || idx >= lines.length) return false;
    if (protectedMask[idx]) return false;
    const t = lines[idx].trim();
    if (!t) return false;
    if (MARKDOWN_LIST_RE.test(lines[idx])) return false;
    if (BLOCKQUOTE_RE.test(lines[idx])) return false;
    if (FENCE_RE.test(lines[idx])) return false;
    return true;
  };

  for (let i = 0; i < lines.length; i++) {
    paraLines.push(lines[i]);
    if (isPlainOrHeading(i) && isPlainOrHeading(i + 1)) {
      paraLines.push("");
      splitCount++;
    }
  }
  if (splitCount > 0) {
    changes.push(`Split ${splitCount} line${splitCount === 1 ? "" : "s"} into paragraphs`);
  }
  lines = paraLines;

  // 6 & 7. Remove duplicate title/excerpt and standalone assistant-style lines at start
  const removeLeadingBlank = () => {
    while (lines.length > 0 && lines[0].trim() === "") {
      lines.shift();
    }
  };

  removeLeadingBlank();
  let removedLeadingAssistant = false;
  if (lines.length > 0 && ASSISTANT_LINE_RE.test(lines[0].trim())) {
    lines.shift();
    removedLeadingAssistant = true;
    changes.push("Removed leading assistant preamble");
  }

  removeLeadingBlank();
  let removedTitle = false;
  if (
    lines.length > 0 &&
    (matchesTitleOrStartsWith(lines[0], ctx?.title) ||
      matchesExcerpt(lines[0], ctx?.excerpt))
  ) {
    const wasExcerpt =
      !matchesTitleOrStartsWith(lines[0], ctx?.title) &&
      matchesExcerpt(lines[0], ctx?.excerpt);
    lines.shift();
    removedTitle = true;
    changes.push(
      wasExcerpt
        ? "Removed a first line that repeated the excerpt"
        : "Removed a first line that repeated the title",
    );
  }

  removeLeadingBlank();
  if (lines.length > 0 && matchesExcerpt(lines[0], ctx?.excerpt)) {
    lines.shift();
    changes.push("Removed a leading line that repeated the excerpt");
  }

  // If title appeared right after assistant preamble, we already checked it;
  // also handle title before assistant preamble just in case.
  if (!removedLeadingAssistant && removedTitle) {
    removeLeadingBlank();
    if (lines.length > 0 && ASSISTANT_LINE_RE.test(lines[0].trim())) {
      lines.shift();
      changes.push("Removed leading assistant preamble");
    }
  }

  // 8. Collapse 3+ blank lines to one and ensure a single trailing newline
  text = lines.join("\n").replace(/\n{3,}/g, "\n\n").replace(/^\n+/, "");
  if (text.length > 0) {
    text = text.replace(/\n*$/, "\n");
  }

  if (text === input) {
    return { text: input, changes: [] };
  }

  return { text, changes };
}
