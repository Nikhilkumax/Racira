import fs from "fs";
import path from "path";

/**
 * Editorial SEO content for individual developer tool pages.
 * Loaded on demand from tool-seo.json so webpack does not bundle or serialize
 * 1.1 MB of static editorial strings into JS chunks.
 */

export interface SeoContentBlock {
  type: "paragraph" | "list" | "code";
  text?: string;
  items?: string[];
}

export interface SeoSection {
  heading: string;
  subHeading?: string;
  paragraphs?: string[];
  content?: SeoContentBlock[];
}

export interface ToolSeo {
  sections: SeoSection[];
}

export const PRIVACY_SECURITY_BLOCK: SeoSection = {
  heading: "Privacy & Security",
  content: [
    {
      type: "paragraph",
      text: "This tool runs entirely in your browser — no data ever leaves your device. There is no server round-trip, no upload, no logging, and no account required. Your input is processed locally using client-side JavaScript and is never stored, transmitted, or accessible to anyone else. When you close the tab, everything disappears.",
    },
  ],
};

let seoCache: Record<string, ToolSeo> | null = null;

function loadSeoMap(): Record<string, ToolSeo> {
  if (seoCache) return seoCache;
  const jsonPath = path.join(process.cwd(), "src/domains/developers/registry/tool-seo.json");
  seoCache = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as Record<string, ToolSeo>;
  return seoCache;
}

export function registerToolSeo(slug: string, seo: ToolSeo) {
  loadSeoMap()[slug] = seo;
}

export function getToolSeo(slug: string): ToolSeo | undefined {
  return loadSeoMap()[slug];
}

export function hasToolSeo(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(loadSeoMap(), slug);
}
