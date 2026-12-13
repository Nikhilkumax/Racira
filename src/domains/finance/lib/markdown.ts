import MarkdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";
// @ts-ignore untyped plugin package
import markdownItFootnote from "markdown-it-footnote";
// @ts-ignore untyped plugin package
import markdownItTaskLists from "markdown-it-task-lists";

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: false,
});

md.use(markdownItAnchor, {
  slugify: (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, ""),
});
md.use(markdownItFootnote);
md.use(markdownItTaskLists);

// Post-process links: sanitize dangerous schemes and add rel="noopener noreferrer" to external URLs
const defaultLinkRender =
  md.renderer.rules.link_open ||
  function (tokens, idx, options, _env, self) {
    return self.renderToken(tokens, idx, options);
  };

md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
  const href = String(tokens[idx].attrGet("href") ?? "");
  if (/^\s*(javascript|data|vbscript):/i.test(href)) {
    tokens[idx].attrSet("href", "#");
  }
  if (/^https?:\/\//i.test(href)) {
    tokens[idx].attrSet("rel", "noopener noreferrer");
  }
  return defaultLinkRender(tokens, idx, options, env, self);
};

// Post-process images: ensure loading="lazy" is set
const defaultImageRender =
  md.renderer.rules.image ||
  function (tokens, idx, options, _env, self) {
    return self.renderToken(tokens, idx, options);
  };

md.renderer.rules.image = function (tokens, idx, options, env, self) {
  tokens[idx].attrSet("loading", "lazy");
  return defaultImageRender(tokens, idx, options, env, self);
};

/**
 * Render markdown content to sanitized HTML for article bodies.
 * Output is safe for injection into .prose-article containers.
 */
export function renderMarkdown(content: string): string {
  if (!content) return "";
  return md.render(content);
}
