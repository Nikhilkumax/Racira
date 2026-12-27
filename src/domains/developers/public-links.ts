import { isDeveloperAllowed } from "./allowlist";
import { categories, categorySlug } from "./registry";

const publicCategorySlugs = new Set(categories.map(categorySlug));

export function stripHiddenDeveloperLinks(html: string): string {
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (anchor, attributes, label) => {
    const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);
    if (!href) return anchor;

    let url: URL;
    let segments: string[];
    try {
      url = new URL(href[1] ?? href[2] ?? href[3], "https://racira.com");
      segments = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    } catch {
      return anchor;
    }

    if (!["racira.com", "www.racira.com"].includes(url.hostname) || segments[0] !== "developers") {
      return anchor;
    }
    if (segments.length === 1) return anchor;
    const slug = segments[1];
    const isPublic = segments.length === 2 && (isDeveloperAllowed(slug) || publicCategorySlugs.has(slug));
    return isPublic ? anchor : label;
  });
}
