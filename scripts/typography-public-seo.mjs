import { readFileSync } from "node:fs";

const allowlistSource = readFileSync(new URL("../src/domains/typography/allowlist.ts", import.meta.url), "utf8");
const allowlistArray = /TYPOGRAPHY_ALLOWLIST: readonly string\[\] = \[([\s\S]*?)\]/.exec(allowlistSource)?.[1];
if (!allowlistArray) throw new Error("Typography allowlist is missing.");
export const publicTypographySlugs = new Set([...allowlistArray.matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1]));

const relatedLink = /\{\{[^|{}]+\|([^{}]+)\}\}/g;
export const typographyWordCount = (text) => (text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) ?? []).length;

export function validatePublicTypographyGuide(slug, guide, errors) {
  const descriptionLength = guide.metaDescription?.length ?? 0;
  if (descriptionLength < 115 || descriptionLength > 165) {
    errors.push(slug + ": expected a search description between 115 and 165 characters");
  }
  if (!guide.privacy?.trim()) errors.push(slug + ": missing a tool-specific privacy statement");
  const words = typographyWordCount([
    guide.intro, guide.content, guide.whenToUse?.replace(relatedLink, "$1"), guide.privacy,
    ...guide.howTo.map((step) => typeof step === "string" ? step : step.step),
    ...guide.faqs.map(({ q }) => q),
  ].join(" "));
  if (words < 550 || words > 900) errors.push(slug + ": guide contains " + words + " visible words before headings (expected 550–900)");
}
