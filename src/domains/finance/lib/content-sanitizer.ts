import type { ArticleSourceLink, RelatedToolLink } from "@/types/finance/db";

export interface ParsedFrontmatter {
  description?: string;
  heroAlt?: string;
  heroCaption?: string;
  heroCredit?: string;
  keyPoints?: string[];
  relatedTools?: RelatedToolLink[];
  sources?: ArticleSourceLink[];
  updatedAt?: string;
}

export interface SanitizedArticle {
  body: string;
  frontmatter: ParsedFrontmatter;
}

const LEAKED_PREFIX_RE =
  /^(?:I['’]ll|I['’]ve|Here['’]s|Here is|Let me|Sure(?:[,!.\s]|$)|Certainly(?:[,!.\s]|$)|Okay(?:[,!.\s]|$))/i;

/**
 * Normalize text for duplicate title/deck detection:
 * strips markdown emphasis/heading markers, collapses whitespace,
 * normalizes Oxford commas before "and", and strips trailing punctuation.
 */
function normalizeCompare(input: string): string {
  return input
    .trim()
    .replace(/^#{1,6}\s+/, "")
    .replace(/^[*_]{1,3}|[*_]{1,3}$/g, "")
    .replace(/,\s+and\s+/gi, " and ")
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "")
    .toLowerCase();
}

/** Returns true if a line looks like leaked AI assistant drafting preamble. */
export function isLeakedDraftingLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return LEAKED_PREFIX_RE.test(trimmed);
}

/**
 * Strip optional YAML-like frontmatter block if present at top of markdown,
 * plus leaked assistant preamble lines and duplicated leading title/deck.
 * Never rewrites or edits body paragraphs.
 */
export function parseAndSanitizeArticle(
  rawContent: string,
  meta?: { title?: string; excerpt?: string },
): SanitizedArticle {
  if (!rawContent) {
    return { body: "", frontmatter: {} };
  }

  let text = rawContent.replace(/\r\n/g, "\n");
  const frontmatter: ParsedFrontmatter = {};

  // Strip optional YAML frontmatter block (`--- ... ---`) if present
  if (text.startsWith("---\n")) {
    const endIdx = text.indexOf("\n---\n", 4);
    if (endIdx !== -1) {
      const fmRaw = text.slice(4, endIdx);
      text = text.slice(endIdx + 5);
      for (const line of fmRaw.split("\n")) {
        const m = line.match(/^([A-Za-z0-9_]+):\s*(.+)$/);
        if (!m) continue;
        const [, k, v] = m;
        const val = v.trim().replace(/^["']|["']$/g, "");
        if (k === "description") frontmatter.description = val;
        else if (k === "heroAlt") frontmatter.heroAlt = val;
        else if (k === "heroCaption") frontmatter.heroCaption = val;
        else if (k === "heroCredit") frontmatter.heroCredit = val;
        else if (k === "updatedAt") frontmatter.updatedAt = val;
      }
    }
  }

  const lines = text.split("\n");
  const normalizedTitle = meta?.title ? normalizeCompare(meta.title) : "";
  const normalizedExcerpt = meta?.excerpt ? normalizeCompare(meta.excerpt) : "";

  let idx = 0;
  let removedTitle = false;
  let removedDeck = false;

  while (idx < lines.length) {
    const line = lines[idx].trim();
    if (!line) {
      idx++;
      continue;
    }

    // 1. Remove leaked AI drafting preamble at the start of the body
    if (isLeakedDraftingLine(line)) {
      idx++;
      continue;
    }

    // 2. Remove duplicated title at the top (H1 or plain text)
    if (!removedTitle && normalizedTitle && normalizeCompare(line) === normalizedTitle) {
      removedTitle = true;
      idx++;
      continue;
    }

    // 3. Remove duplicated deck/excerpt at the top (italic, plain, or blockquote)
    if (
      !removedDeck &&
      normalizedExcerpt &&
      normalizeCompare(line.replace(/^>\s*/, "")) === normalizedExcerpt
    ) {
      removedDeck = true;
      idx++;
      continue;
    }

    break;
  }

  const body = lines.slice(idx).join("\n").replace(/^\n+/, "");
  return { body, frontmatter };
}

/**
 * Ensure meta/OG/Twitter/JSON-LD descriptions come strictly from explicit
 * metadata/excerpt fields, never raw body text or leaked drafting lines.
 */
export function resolveExplicitDescription(
  metaDescription?: string | null,
  excerpt?: string | null,
): string {
  const candidates = [metaDescription, excerpt];
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed && !isLeakedDraftingLine(trimmed)) {
      return trimmed;
    }
  }
  return "";
}
