/** Resource-free Markdown HTML for both the preview and its copy/download output. */
export async function renderSafeMarkdown(input: string): Promise<string> {
  if (input === "") return "";
  const [{ Marked }, { default: DOMPurify }] = await Promise.all([
    import("marked"),
    import("dompurify"),
  ]);
  const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]!);
  // Never pass user HTML or resource URLs to the DOM parser in the first place.
  // Use a private parser instance: changing marked's globals affects other tools.
  const parser = new Marked({
    renderer: {
      html({ text }) { return escape(text); },
      image({ text }) { return escape(text); },
      link({ tokens }) { return this.parser.parseInline(tokens); },
    },
  });
  const html = await parser.parse(input);
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "br", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "em",
      "del", "blockquote", "pre", "code", "ul", "ol", "li", "table", "thead", "tbody",
      "tfoot", "tr", "th", "td", "hr", "input"],
    // No URLs, styles, event handlers, custom elements, SVG or embedded documents.
    ALLOWED_ATTR: ["align", "start", "type", "disabled", "checked"],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
}
