export interface LintIssue {
  level: "error" | "warn";
  code:
    | "NO_PARAGRAPH_BREAKS"
    | "LEAKED_ASSISTANT_LINE"
    | "NO_HEADINGS"
    | "BULLET_CHARS"
    | "DUPLICATE_TITLE"
    | "LONG_PARAGRAPH"
    | "H1_IN_BODY"
    | "MISSING_EXCERPT";
  message: string;
  line?: number;
}

export interface LintContext {
  title?: string;
  excerpt?: string;
}

const ASSISTANT_LINE_RE =
  /^(?:I['’]ll\b|I['’]ve\b|Here['’]s\b|Here is\b|Let me\b|Sure(?:[,!.\s:]|$)|Certainly(?:[,!.\s:]|$))/i;

const BULLET_CHAR_RE = /^\s*[•·▪●]/;

function normalizeCompare(s: string): string {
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

export function lintArticleBody(body: string, ctx: LintContext = {}): LintIssue[] {
  const issues: LintIssue[] = [];
  const text = (body ?? "").replace(/\r\n?/g, "\n");
  const trimmed = text.trim();
  const lines = text.split("\n");

  // Error: NO_PARAGRAPH_BREAKS — body over 600 chars with no blank line anywhere
  if (trimmed.length > 600 && !/\n\s*\n/.test(trimmed)) {
    issues.push({
      level: "error",
      code: "NO_PARAGRAPH_BREAKS",
      message:
        "Article body is over 600 characters with no blank lines between paragraphs. Use \"Clean up formatting\" or add blank lines.",
      line: 1,
    });
  }

  // Error: LEAKED_ASSISTANT_LINE — assistant preamble in the first 3 lines
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i].trim();
    if (line && ASSISTANT_LINE_RE.test(line)) {
      issues.push({
        level: "error",
        code: "LEAKED_ASSISTANT_LINE",
        message: `Line ${i + 1} looks like an AI assistant preamble ("${line.slice(0, 40)}${line.length > 40 ? "…" : ""}").`,
        line: i + 1,
      });
    }
  }

  // Warning: NO_HEADINGS — body over 1500 chars with no `##`
  if (trimmed.length > 1500 && !/^##\s+/m.test(text)) {
    issues.push({
      level: "warn",
      code: "NO_HEADINGS",
      message: "Article is over 1,500 characters with no section headings (##).",
      line: 1,
    });
  }

  // Track fenced code blocks for line-level checks
  let inFence = false;
  let fenceChar = "";
  let firstNonEmptySeen = false;
  let paraStartLine = 1;
  let paraLength = 0;
  let longParaReported = false;

  const flushPara = () => {
    if (paraLength > 1200 && !longParaReported) {
      issues.push({
        level: "warn",
        code: "LONG_PARAGRAPH",
        message: `Paragraph starting at line ${paraStartLine} is ${paraLength} characters long (over 1,200). Consider splitting it.`,
        line: paraStartLine,
      });
      longParaReported = true;
    }
    paraLength = 0;
    longParaReported = false;
  };

  const normTitle = ctx.title ? normalizeCompare(ctx.title) : "";
  const normExcerpt = ctx.excerpt ? normalizeCompare(ctx.excerpt) : "";

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const lineTrim = raw.trim();
    const lineNo = i + 1;

    if (!inFence) {
      const m = lineTrim.match(/^(```+|~~~+)/);
      if (m) {
        flushPara();
        inFence = true;
        fenceChar = m[1][0];
        continue;
      }
    } else {
      if (lineTrim.startsWith(fenceChar.repeat(3)) && /^[`~]+$/.test(lineTrim)) {
        inFence = false;
        fenceChar = "";
      }
      continue;
    }

    // Warning: DUPLICATE_TITLE on first non-empty line
    if (!firstNonEmptySeen && lineTrim) {
      firstNonEmptySeen = true;
      const normLine = normalizeCompare(lineTrim);
      if (
        (normTitle && (normLine === normTitle || normLine.startsWith(`${normTitle} `))) ||
        (normExcerpt && normLine === normExcerpt)
      ) {
        issues.push({
          level: "warn",
          code: "DUPLICATE_TITLE",
          message: "First line repeats the article title or excerpt.",
          line: lineNo,
        });
      }
    }

    // Warning: BULLET_CHARS
    if (BULLET_CHAR_RE.test(raw)) {
      issues.push({
        level: "warn",
        code: "BULLET_CHARS",
        message: `Line ${lineNo} uses a plain-text bullet character instead of Markdown "- ".`,
        line: lineNo,
      });
    }

    // Warning: H1_IN_BODY
    if (/^#\s+/.test(lineTrim)) {
      issues.push({
        level: "warn",
        code: "H1_IN_BODY",
        message: `Line ${lineNo} uses a single "#" (H1). Use "##" for body section headings.`,
        line: lineNo,
      });
    }

    // Warning: LONG_PARAGRAPH
    if (!lineTrim || /^#{1,6}\s+/.test(lineTrim) || /^\s*\|/.test(raw) || /^\s*(?:[-*+]|\d+[.)])\s+/.test(raw)) {
      flushPara();
    } else {
      if (paraLength === 0) {
        paraStartLine = lineNo;
      } else {
        paraLength += 1; // space/newline join
      }
      paraLength += lineTrim.length;
    }
  }
  flushPara();

  // Warning: MISSING_EXCERPT
  if (!ctx.excerpt || !ctx.excerpt.trim()) {
    issues.push({
      level: "warn",
      code: "MISSING_EXCERPT",
      message: "Excerpt is empty. Add a one-sentence summary.",
    });
  }

  return issues;
}
