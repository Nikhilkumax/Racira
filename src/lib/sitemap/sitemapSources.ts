import { LIVE_CALCULATORS, calculatorCategorySlug, calculatorSlugKey } from "@/domains/calculator/scope";
import { CATEGORY_SUMMARY } from "@/app/calculator/summaryData";
import { ALL_TOOLS as THREED_TOOLS, CATEGORIES as THREED_CATEGORIES } from "@/domains/3d/registry";
import { allTools as ANIMATOR_TOOLS, categories as ANIMATOR_CATEGORIES } from "@/domains/animator/registry";
import { allTools as AUDIO_TOOLS, categories as AUDIO_CATEGORIES } from "@/domains/audio/registry";
import { publicCadCategories } from "@/domains/cad/registry";
import { GDNT_CONCEPTS, GDNT_NOTATION, GDNT_SYMBOLS, gdtSymbolPath } from "@/domains/cad/components/tools/easy/gdnt-shared";
import { publicColorCategories } from "@/domains/colors/registry";
// Batch-rollout domains
import { categories as DESIGN_CATS, allTools as DESIGN_TOOLS } from "@/domains/design/registry";
import { categories as IMAGE_CATS } from "@/domains/image/registry";
import { CATEGORIES as PHOTO_CATS, ALL_TOOLS as PHOTO_TOOLS } from "@/domains/photo/registry";
import { CATEGORIES as SEO_CATS, TOOL_BY_SLUG as SEO_TOOL_MAP } from "@/domains/seo/registry";
import { publicWritingCategories } from "@/domains/writing/registry";
import { LIVE_PDF_SUBCATEGORIES, LIVE_PDF_TOOLS } from "@/domains/pdf/registry/tools";
import { TOOLS as VIDEO_TOOLS, CATEGORY_ORDER as VIDEO_CAT_ORDER } from "@/domains/video/registry";
import { publicTools as DEV_TOOLS, categories as DEV_CATS, categorySlug as devCategorySlug } from "@/domains/developers/registry";
import { CATEGORIES as PRODUCTIVITY_CATS } from "@/domains/productivity/registry";
import { categories as TYPOGRAPHY_CATS, allTools as TYPOGRAPHY_TOOLS } from "@/domains/typography/registry";
import { CATEGORIES as GAMES_CATS, slugify as gameSlugify } from "@/domains/games/registry";
import { CATEGORIES as VOICE_CATS } from "@/domains/voice/registry";
import { GAME_LIVE_SLUGS } from "@/lib/tools/gameLiveSlugs";
import { isLiveTool } from "@/lib/tools/liveToolFilters";
import { getCrossDomainCanonical, isHeldBack } from "@/lib/tools/indexability";
import { isAliasSlug } from "@/domains/calculator/canonicalSlugs";
import { toSlug } from "@/lib/utils/slug";
import crossDomainCanonical from "@/lib/tools/crossDomainCanonical.json";
import { isRetiredHref, isRetiredPath } from "@/lib/tools/retiredRoutes";

// Only genuinely-built tools are sitemapped. `isLiveTool` enforces status === "live"
// AND excludes the known calculator stub slugs (Value A/B template / no wired component).
// Games have no per-game status field, so the wired-component allowlist is used instead.
const gameLiveSlugs = new Set<string>(GAME_LIVE_SLUGS);
const MAX_URLS_PER_SITEMAP = 45000; // headroom under Google's 50k cap

// Use a fixed date unless Step 0 found real per-item date metadata.
const FALLBACK_LASTMOD = "2026-06-17";

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
}

export interface SitemapSource {
  key: string; // single word, no hyphens — used as /sitemap-{key}-{categorySlug}-{page}.xml
  getCategorySlugs: () => string[];
  getEntriesForCategory: (categorySlug: string) => SitemapUrlEntry[];
}

const baseUrl = "https://racira.com";

// Cross-domain non-canonical slugs should NOT appear in the non-canonical domain's
// sitemap. Build a lookup: { domain -> Set<slug> } for quick exclusion.
const crossDomainNonCanonicals: Record<string, Set<string>> = {};
for (const slug of Object.keys(crossDomainCanonical)) {
  const entry = getCrossDomainCanonical(slug);
  if (!entry) continue;
  for (const domain of entry.nonCanonicalDomains) {
    if (!crossDomainNonCanonicals[domain]) crossDomainNonCanonicals[domain] = new Set();
    crossDomainNonCanonicals[domain].add(slug);
  }
}
const isNonCanonical = (domain: string, slug: string) => crossDomainNonCanonicals[domain]?.has(slug) ?? false;

// Public sitemap keys — only these domains appear in the sitemap index.
// Hidden domains (3d, animator, design, image, photo, seo, video, productivity,
// games) are retired: their pages return 404 and should not be crawled.
const PUBLIC_SITEMAP_KEYS = new Set([
  "calculators",
  "audio",
  "cad",
  "colors",
  "writing",
  "pdf",
  "developers",
  "typography",
  "voice",
  "gdt",
]);

// Determine primary category for each calculator tool to avoid multi-category duplicates in sitemaps
const calcPrimaryCategory = new Map<string, string>();
for (const c of CATEGORY_SUMMARY) {
  const catSlug = calculatorCategorySlug(c.category);
  for (const calc of LIVE_CALCULATORS) {
    if (toSlug(((calc as any).category || "general").replace(/_/g, " ")) === catSlug) {
      const slugKey = calculatorSlugKey(calc as any);
      if (!calcPrimaryCategory.has(slugKey)) {
        calcPrimaryCategory.set(slugKey, catSlug);
      }
    }
  }
}

const allSources: SitemapSource[] = [
  {
    key: "calculators",
    getCategorySlugs: () =>
      CATEGORY_SUMMARY
        .filter(c => c.total > 0)
        .map(c => calculatorCategorySlug(c.category)),
    getEntriesForCategory: (categorySlug) => {
      const seen = new Set<string>();
      const entries: SitemapUrlEntry[] = [];
      for (const calc of LIVE_CALCULATORS) {
        const slug = calculatorSlugKey(calc as any);
        if (isNonCanonical("calculator", slug) || isHeldBack("calculator", slug)) continue;
        if (calcPrimaryCategory.get(slug) !== categorySlug) continue;
        if (toSlug(((calc as any).category || "general").replace(/_/g, " ")) !== categorySlug) continue;
        if (seen.has(slug)) continue;
        seen.add(slug);
        entries.push({
          loc: `${baseUrl}/calculator/${slug}`,
          lastmod: (calc as any).updatedAt || FALLBACK_LASTMOD,
        });
      }
      return entries;
    },
  },
  {
    key: "3d",
    getCategorySlugs: () => THREED_CATEGORIES.map(c => toSlug(c.title)),
    getEntriesForCategory: (categorySlug) =>
      THREED_TOOLS
        .filter(t => isLiveTool(t) && toSlug(t.category || "") === categorySlug)
        .map(t => ({
          loc: `${baseUrl}/3d/${t.slug}`,
          lastmod: FALLBACK_LASTMOD,
        })),
  },
  {
    key: "animator",
    getCategorySlugs: () => ANIMATOR_CATEGORIES.map(c => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) =>
      ANIMATOR_TOOLS
        .filter(t => isLiveTool(t) && toSlug(t.category || "") === categorySlug)
        .map(t => ({
          loc: `${baseUrl}/animator/${t.slug}`,
          lastmod: FALLBACK_LASTMOD,
        })),
  },
  {
    key: "audio",
    getCategorySlugs: () => AUDIO_CATEGORIES.filter(c => c.tools.some(t => isLiveTool(t, "audio"))).map(c => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) =>
      AUDIO_TOOLS
        .filter(t => isLiveTool(t) && !isHeldBack("audio", t.slug) && toSlug(t.category!) === categorySlug)
        .map(t => ({
          loc: `${baseUrl}/audio/${t.slug}`,
          lastmod: FALLBACK_LASTMOD,
        })),
  },
  {
    key: "cad",
    getCategorySlugs: () => publicCadCategories.map(c => c.key),
    getEntriesForCategory: (categorySlug) =>
      (publicCadCategories.find(c => c.key === categorySlug)?.tools ?? [])
        .filter(t => !isHeldBack("cad", t.slug))
        .map(t => ({
          loc: `${baseUrl}/cad/${t.slug}`,
          lastmod: FALLBACK_LASTMOD,
        })),
  },
  {
    key: "gdt",
    getCategorySlugs: () => ["reference"],
    getEntriesForCategory: (categorySlug) =>
      categorySlug === "reference"
        ? [
            ...GDNT_SYMBOLS.filter(s => s.guide).map(s => ({
              loc: `${baseUrl}${gdtSymbolPath(s.kind)}`,
              lastmod: FALLBACK_LASTMOD,
            })),
            ...GDNT_CONCEPTS.map(c => ({
              loc: `${baseUrl}${gdtSymbolPath(c.kind)}`,
              lastmod: FALLBACK_LASTMOD,
            })),
            ...GDNT_NOTATION.map(n => ({
              loc: `${baseUrl}${gdtSymbolPath(n.kind)}`,
              lastmod: FALLBACK_LASTMOD,
            })),
          ]
        : [],
  },
  {
    key: "colors",
    getCategorySlugs: () => publicColorCategories.map(({ slug }) => slug),
    getEntriesForCategory: (categorySlug) =>
      (publicColorCategories.find(({ slug }) => slug === categorySlug)?.tools ?? [])
        // Cross-domain non-canonicals: css-filter-generator's canonical is in /developers.
        .filter(t => !isNonCanonical("colors", t.slug) && !isHeldBack("colors", t.slug))
        .map(t => ({
          loc: `${baseUrl}/colors/${t.slug}`,
          lastmod: FALLBACK_LASTMOD,
        })),
  },
  // ── Batch rollout ─────────────────────────────────────────────────────────
  {
    key: "design",
    getCategorySlugs: () => DESIGN_CATS.map((c: any) => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) =>
      DESIGN_TOOLS
        .filter((t: any) => isLiveTool(t, "design") && toSlug(t.category || "") === categorySlug)
        .map((t: any) => ({ loc: `${baseUrl}/design/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
  },
  {
    key: "image",
    getCategorySlugs: () => IMAGE_CATS.map((c: any) => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) => {
      const cat = IMAGE_CATS.find((c: any) => toSlug(c.name) === categorySlug);
      return (cat?.tools ?? [])
        .filter((t: any) => isLiveTool(t))
        .map((t: any) => ({ loc: `${baseUrl}/image/${t.slug}`, lastmod: FALLBACK_LASTMOD }));
    },
  },
  {
    key: "photo",
    getCategorySlugs: () => PHOTO_CATS.map((c: any) => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) =>
      PHOTO_TOOLS
        .filter(t => isLiveTool(t, "photo") && toSlug((t as any).category) === categorySlug)
        .map(t => ({ loc: `${baseUrl}/photo/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
  },
  {
    key: "seo",
    getCategorySlugs: () => ARRAY_FROM_CATS(SEO_CATS).map((c: any) => c.slug),
    getEntriesForCategory: (categorySlug) =>
      Array.from(SEO_TOOL_MAP.values())
        .filter((t: any) => isLiveTool(t, "seo") && toSlug(t.category || "") === categorySlug)
        .map((t: any) => ({ loc: `${baseUrl}/seo/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
  },
  {
    key: "writing",
    getCategorySlugs: () => publicWritingCategories.map(({ name }) => toSlug(name)),
    getEntriesForCategory: (categorySlug) => {
      const category = publicWritingCategories.find(({ name }) => toSlug(name) === categorySlug);
      if (!category) return [];
      return [
        { loc: `${baseUrl}/writing/${categorySlug}`, lastmod: FALLBACK_LASTMOD },
        ...category.tools.filter(({ slug }) => !isHeldBack("writing", slug)).map(({ slug }) => ({
          loc: `${baseUrl}/writing/${slug}`, lastmod: FALLBACK_LASTMOD,
        })),
      ];
    },
  },
  {
    key: "pdf",
    getCategorySlugs: () => [...LIVE_PDF_SUBCATEGORIES.keys()],
    getEntriesForCategory: (categorySlug) =>
      LIVE_PDF_TOOLS
        .filter(t => t.subCategory && toSlug(t.subCategory) === categorySlug)
        .map(t => ({ loc: `${baseUrl}/pdf/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
  },
  {
    key: "video",
    getCategorySlugs: () => VIDEO_CAT_ORDER.map(c => toSlug(c)),
    getEntriesForCategory: (categorySlug) =>
      VIDEO_TOOLS
        .filter(t => isLiveTool(t) && toSlug(t.category || "") === categorySlug)
        .map(t => ({ loc: `${baseUrl}/video/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
  },
  {
    key: "developers",
    getCategorySlugs: () => DEV_CATS.map(c => devCategorySlug(c)),
    getEntriesForCategory: (categorySlug) => {
      if (!DEV_CATS.some(category => devCategorySlug(category) === categorySlug)) return [];
      return [
        { loc: `${baseUrl}/developers/${categorySlug}`, lastmod: FALLBACK_LASTMOD },
        ...DEV_TOOLS
        .filter(t => !isHeldBack("developers", t.slug) && devCategorySlug(t.category) === categorySlug)
        .map(t => ({ loc: `${baseUrl}/developers/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
      ];
    },
  },
  {
    key: "productivity",
    getCategorySlugs: () => PRODUCTIVITY_CATS.map((c: any) => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) => {
      const cat = PRODUCTIVITY_CATS.find((c: any) => toSlug(c.name) === categorySlug);
      return ((cat as any)?.tools ?? [])
        .filter((t: any) => isLiveTool(t, "productivity"))
        .map((t: any) => ({ loc: `${baseUrl}/productivity/${t.slug}`, lastmod: FALLBACK_LASTMOD }));
    },
  },
  {
    key: "typography",
    getCategorySlugs: () =>
      TYPOGRAPHY_CATS
        .filter((c: any) =>
          c.tools.some((t: any) => isLiveTool(t, "typography") && !isHeldBack("typography", t.slug))
        )
        .map((c: any) => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) =>
      TYPOGRAPHY_TOOLS
        .filter((t: any) => {
          const cat = TYPOGRAPHY_CATS.find((c: any) => c.tools.some((x: any) => x.slug === t.slug));
          return isLiveTool(t, "typography") && !isHeldBack("typography", t.slug) && cat && toSlug(cat.name) === categorySlug;
        })
        .map((t: any) => ({ loc: `${baseUrl}/typography/${t.slug}`, lastmod: FALLBACK_LASTMOD })),
  },
  {
    key: "games",
    getCategorySlugs: () => GAMES_CATS.map(c => gameSlugify(c.name)),
    getEntriesForCategory: (categorySlug) => {
      const cat = GAMES_CATS.find(c => gameSlugify(c.name) === categorySlug);
      if (!cat) return [];
      return cat.subcategories.flatMap(sub =>
        sub.games
          .map(name => gameSlugify(name))
          .filter(slug => gameLiveSlugs.has(slug))
          .map(slug => ({ loc: `${baseUrl}/games/${slug}`, lastmod: FALLBACK_LASTMOD })),
      );
    },
  },
  {
    key: "voice",
    getCategorySlugs: () => VOICE_CATS.map((c: any) => toSlug(c.name)),
    getEntriesForCategory: (categorySlug) =>
      VOICE_CATS.flatMap((c: any) =>
        toSlug(c.name) === categorySlug
          ? c.tools
              // Only genuinely-live voice tools belong here — without this a
              // soon/unbuilt voice tool would leak into the sitemap.
              .filter((t: any) => isLiveTool(t, "voice") && !isHeldBack("voice", t.slug))
              .map((t: any) => ({ loc: `${baseUrl}/voice/${t.slug}`, lastmod: FALLBACK_LASTMOD }))
          : []
      ),
  },
];

// Public domains only — hidden domains (3d, animator, design, image, photo, seo,
// video, productivity, games) return 404 and must not appear in the sitemap index.
export const sitemapSources: SitemapSource[] = allSources
  .filter(s => PUBLIC_SITEMAP_KEYS.has(s.key) && !isRetiredPath(`/${s.key}`))
  .map(source => ({
    ...source,
    getEntriesForCategory: (categorySlug: string) => source.getEntriesForCategory(categorySlug)
      .filter(entry => !isRetiredHref(entry.loc)),
  }));

// Helper: safely convert Map or Array to Array for SEO
function ARRAY_FROM_CATS(cats: any): any[] {
  return Array.isArray(cats) ? cats : [];
}

// Empty categories return [] — they must NOT produce a phantom single empty page.
export function paginate(entries: SitemapUrlEntry[]): SitemapUrlEntry[][] {
  if (entries.length === 0) return [];
  const pages: SitemapUrlEntry[][] = [];
  for (let i = 0; i < entries.length; i += MAX_URLS_PER_SITEMAP) {
    pages.push(entries.slice(i, i + MAX_URLS_PER_SITEMAP));
  }
  return pages;
}
