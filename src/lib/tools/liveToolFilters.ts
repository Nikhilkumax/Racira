import { CALCULATOR_STUB_SLUGS } from "./calculatorStubSlugs";
import { isAliasSlug } from "@/domains/calculator/canonicalSlugs";
import { isCalculatorAllowed } from "@/domains/calculator/allowlist";
import { isDeveloperAllowed } from "@/domains/developers/allowlist";
import { isColorAllowed } from "@/domains/colors/allowlist";
import { isCadAllowed } from "@/domains/cad/allowlist";
import { isTypographyAllowed } from "@/domains/typography/allowlist";
import { isTierHidden } from "./guideTiers";

const stubSlugs = new Set<string>(CALCULATOR_STUB_SLUGS);

/**
 * Domains whose registry "live" flags do NOT correspond to rendered tools.
 * Every [slug] page in a domain listed here requires a wired component to
 * render anything, so a `live` flag without one is a lie and the tools must
 * stay out of sitemaps and grids.
 *
 * (productivity: its only live-tagged slug (deep-work-session-planner) had no
 *  component anywhere in the repo, so the flag was corrected to "soon" and the
 *  domain stays gated until a component lands;
 *  photo / design / seo: un-gated 2026-10 — app/photo|design|seo/[slug]/page.tsx
 *  now resolve live slugs through wired components (photo's TOOL_COMPONENTS map
 *  via a client ToolRenderer, design's GridSystemBuilder, seo's
 *  KeywordDensityChecker), so their live flags are real;
 *  cad: un-gated 2026-09 — 2d-cad-sketch-tool now has a wired component in
 *  app/cad/[slug]/page.tsx via the TOOL_COMPONENTS map; its live flag is real;
 *  writing: un-gated 2026-09 (batch B1) — app/writing/[slug]/page.tsx now
 *  resolves every live slug through the per-tool component map in
 *  src/domains/writing/components/tools/registry.tsx, and a slug is only
 *  flagged live once it has a wired component. The writing reconcile gate
 *  (_scripts/writing-reconcile.mjs) enforces that pairing.)
 */
const COMPONENT_GATED_DOMAINS = new Set([
  "productivity",
]);

/**
 * Domains whose [slug] ToolView renders the "Coming soon" template for every
 * tool (no status check, no component) — i.e. all tool pages are coming-soon.
 * NOTE: "developers" was removed from both sets because it now has a real
 * ToolPageClient wired into [slug]/page.tsx (Phase 1 unblock).
 */
const ALWAYS_COMING_SOON_DOMAINS = new Set([
  ...COMPONENT_GATED_DOMAINS,
  "image",
  "video",
]);

/**
 * A tool is "discoverable" (sitemap + grids) only if it is genuinely built:
 * - registry status is "live", AND
 * - it is not one of the known calculator stub slugs (live-tagged but rendering
 *   "Value A" template UI or with no wired component), AND
 * - it is not a canonical ALIAS slug (duplicate-content slug that renders the
 *   same component as its canonical sibling — canonical tag instead of sitemap),
 * - its domain is not component-gated (no tool in those domains actually renders).
 * `domain` is the URL route segment (e.g. "photo", "3d", "calculator").
 */
export function isLiveTool(
  tool: { status?: string; slug?: string; component?: unknown } | undefined | null,
  domain?: string
): boolean {
  if (!tool) return false;
  if (tool.status !== "live") return false;
  if (tool.slug && stubSlugs.has(tool.slug)) return false;
  if (domain === "developers" && !isDeveloperAllowed(tool.slug)) return false;
  if (domain === "colors" && !isColorAllowed(tool.slug)) return false;
  if (domain === "cad" && !isCadAllowed(tool.slug)) return false;
  if (domain === "typography" && !isTypographyAllowed(tool.slug)) return false;
  if (domain === "calculator") {
    if (isAliasSlug(tool.slug)) return false;
    if (tool.slug && isTierHidden("calculator", tool.slug)) return false;
    if (!isCalculatorAllowed(tool.slug)) return false;
  }
  if (domain && COMPONENT_GATED_DOMAINS.has(domain)) return false;
  return true;
}

/** Filter an array of tools down to genuinely-live entries (safe on any domain). */
export function onlyLive<T extends { status?: string; slug?: string }>(
  tools: T[] | undefined | null,
  domain?: string
): T[] {
  if (!tools) return [];
  return tools.filter((t) => isLiveTool(t, domain));
}

/** True when no tool in the domain genuinely renders (all pages are "coming soon"). */
export function isComponentGatedDomain(domain?: string): boolean {
  return !!domain && COMPONENT_GATED_DOMAINS.has(domain);
}

/**
 * Whether the tool's [slug] page renders a "coming soon" template instead of a
 * real tool. Kept for the domains that still gate their metadata on it (colors,
 * voice); every domain with Coming Soon pages derives its soon metadata from
 * `hasComingSoonPage` + `buildSoonMetadata` instead, so the visitable-page
 * decision and the card-linking decision stay in sync.
 * `domain` is the URL route segment (e.g. "photo", "3d", "calculator").
 */
export function isComingSoonToolPage(
  tool: { status?: string; component?: unknown } | undefined | null,
  domain?: string
): boolean {
  if (!tool) return true;
  if (domain && ALWAYS_COMING_SOON_DOMAINS.has(domain)) return true;
  if (tool.status !== "live") return true;
  return false;
}
