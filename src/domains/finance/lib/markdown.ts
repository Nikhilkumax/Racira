import MarkdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";
// @ts-ignore untyped plugin package
import markdownItFootnote from "markdown-it-footnote";
// @ts-ignore untyped plugin package
import markdownItTaskLists from "markdown-it-task-lists";

export interface HeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedMarkdown {
  html: string;
  headings: HeadingItem[];
}

function slugifyHeading(s: string): string {
  const slug = s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "section";
}

const ANCHOR_ICON_SVG =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';

function createMarkdownRenderer(collectedHeadings?: HeadingItem[]) {
  const md = new MarkdownIt({
    html: false,
    linkify: true,
    typographer: false,
  });

  md.use(markdownItAnchor, {
    level: [2, 3],
    slugify: slugifyHeading,
    uniqueSlugStartIndex: 2,
    tabIndex: false,
    permalink: markdownItAnchor.permalink.linkInsideHeader({
      symbol: ANCHOR_ICON_SVG,
      placement: "after",
      space: "",
      class: "article-heading-anchor",
      ariaHidden: false,
      renderAttrs: (slug, state) => {
        const headingToken = state.tokens.find((t) => t.attrGet("id") === slug);
        let label = slug.replace(/-/g, " ");
        if (headingToken) {
          const idx = state.tokens.indexOf(headingToken);
          const inline = state.tokens[idx + 1];
          if (inline?.content) {
            label = inline.content.trim();
          }
        }
        return {
          "aria-label": `Link to section: ${label}`,
        };
      },
    }),
    callback(token, info) {
      if (!collectedHeadings) return;
      const tag = token.tag;
      if (tag === "h2" || tag === "h3") {
        collectedHeadings.push({
          id: info.slug,
          text: info.title,
          level: tag === "h2" ? 2 : 3,
        });
      }
    },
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

  // Wrap every body table in an accessible horizontal-scroll region
  const defaultTableOpen =
    md.renderer.rules.table_open ||
    function (tokens, idx, options, _env, self) {
      return self.renderToken(tokens, idx, options);
    };
  const defaultTableClose =
    md.renderer.rules.table_close ||
    function (tokens, idx, options, _env, self) {
      return self.renderToken(tokens, idx, options);
    };

  md.renderer.rules.table_open = function (tokens, idx, options, env, self) {
    return (
      '<div class="article-table-wrap" role="region" tabindex="0" aria-label="Data table">' +
      defaultTableOpen(tokens, idx, options, env, self)
    );
  };

  md.renderer.rules.table_close = function (tokens, idx, options, env, self) {
    return defaultTableClose(tokens, idx, options, env, self) + "</div>";
  };

  return md;
}

const defaultMd = createMarkdownRenderer();

/**
 * Render markdown content to sanitized HTML and extract stable h2/h3 headings
 * matching the exact rendered IDs.
 */
export function renderMarkdownWithMeta(content: string): RenderedMarkdown {
  if (!content) return { html: "", headings: [] };
  const headings: HeadingItem[] = [];
  const md = createMarkdownRenderer(headings);
  const html = md.render(content);
  return { html, headings };
}

/**
 * Render markdown content to sanitized HTML for article bodies.
 * Output is safe for injection into .article-prose containers.
 */
export function renderMarkdown(content: string): string {
  if (!content) return "";
  return defaultMd.render(content);
}
