import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

const NORMAL_FONT_WEIGHT_RE = /font-weight\s*:\s*(?:normal|400)\b/i;

function isGoogleDocsWrapper(node: {
  nodeName: string;
  getAttribute?: (name: string) => string | null;
}): boolean {
  if (node.nodeName !== "B" || typeof node.getAttribute !== "function") {
    return false;
  }
  const id = node.getAttribute("id") || "";
  const style = node.getAttribute("style") || "";
  return id.startsWith("docs-internal-guid-") || NORMAL_FONT_WEIGHT_RE.test(style);
}

function cleanDomDocument(doc: Document): void {
  // Remove script, style, meta, noscript
  for (const el of Array.from(doc.querySelectorAll("script, style, meta, noscript"))) {
    el.remove();
  }

  // Remove HTML comments
  const walker = doc.createTreeWalker(doc.body, 128 /* NodeFilter.SHOW_COMMENT */);
  const comments: Node[] = [];
  let current = walker.nextNode();
  while (current) {
    comments.push(current);
    current = walker.nextNode();
  }
  for (const c of comments) {
    c.parentNode?.removeChild(c);
  }

  // Unwrap Google Docs <b id="docs-internal-guid-..." style="font-weight:normal">
  for (const b of Array.from(doc.querySelectorAll("b"))) {
    if (isGoogleDocsWrapper(b)) {
      const parent = b.parentNode;
      if (parent) {
        while (b.firstChild) {
          parent.insertBefore(b.firstChild, b);
        }
        b.remove();
      }
    }
  }

  // Drop empty spans; unwrap non-empty spans so inline styles are ignored
  for (const span of Array.from(doc.querySelectorAll("span"))) {
    const parent = span.parentNode;
    if (!parent) continue;
    if (!span.textContent && span.children.length === 0) {
      span.remove();
    } else {
      while (span.firstChild) {
        parent.insertBefore(span.firstChild, span);
      }
      span.remove();
    }
  }

  // Strip inline style attributes everywhere so semantic tags alone govern output
  for (const el of Array.from(doc.querySelectorAll("[style]"))) {
    el.removeAttribute("style");
  }
}

function createTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
    emDelimiter: "*",
    strongDelimiter: "**",
  });

  td.use(gfm);

  // Page title is the H1, so body headings map to ## (h1, h2) or ### (h3-h6).
  td.addRule("financeHeadings", {
    filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
    replacement(content, node) {
      const text = content.trim();
      if (!text) return "";
      const level = node.nodeName === "H1" || node.nodeName === "H2" ? "##" : "###";
      return `\n\n${level} ${text}\n\n`;
    },
  });

  // Fallback Google Docs <b> wrapper rule (also covers non-DOMParser string mode)
  td.addRule("unwrapGoogleDocsBoldWrapper", {
    filter(node) {
      return isGoogleDocsWrapper(node as unknown as {
        nodeName: string;
        getAttribute?: (name: string) => string | null;
      });
    },
    replacement(content) {
      return content;
    },
  });

  // Drop empty spans and unwrap non-empty spans
  td.addRule("cleanSpans", {
    filter: "span",
    replacement(content) {
      return content;
    },
  });

  return td;
}

/**
 * Convert pasted HTML (from Google Docs, Word, ChatGPT, web pages) into clean
 * Finance Markdown. Browser-safe using DOMParser when available.
 */
export function htmlToMarkdown(html: string): string {
  if (!html || !html.trim()) return "";

  const td = createTurndown();
  let markdown: string;

  if (typeof DOMParser !== "undefined") {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    cleanDomDocument(doc);
    markdown = td.turndown(doc.body);
  } else {
    // Node fallback (e.g. unit tests without DOMParser): strip script/style/meta/comments
    const cleaned = html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
      .replace(/<meta\b[^>]*\/?>/gi, "");
    markdown = td.turndown(cleaned);
  }

  return markdown
    .replace(/\u00a0/g, " ")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
