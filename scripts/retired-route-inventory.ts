import { RETIRED_CATEGORY_SLUGS } from "../src/lib/tools/retiredRoutes";
import { toSlug } from "../src/lib/utils/slug";
import { categories as design } from "../src/domains/design/registry";
import { categories as animator } from "../src/domains/animator/registry";
import { categories as image } from "../src/domains/image/registry";
import { CATEGORIES as productivity } from "../src/domains/productivity/registry";
import { CATEGORIES as photo } from "../src/domains/photo/registry";
import { CATEGORIES as threeD } from "../src/domains/3d/registry";
import { CATEGORIES as seo, TOOLS as seoTools } from "../src/domains/seo/registry";
import { TOOLS as video, CATEGORY_ORDER as videoCategories } from "../src/domains/video/registry";
import { CATEGORIES as games } from "../src/domains/games/registry";

/** Includes soon tools, category/subcategory pages and legacy tool URLs. */
export function retiredRegistryPaths(): string[] {
  const paths = new Set<string>(RETIRED_CATEGORY_SLUGS.map(domain => `/${domain}`));
  const addTools = (domain: string, tools: { slug: string }[]) => {
    for (const tool of tools) {
      paths.add(`/${domain}/${tool.slug}`);
      paths.add(`/${domain}/tool/${tool.slug}`);
    }
  };
  for (const [domain, categories] of Object.entries({ design, animator, image, productivity, photo, "3d": threeD })) {
    for (const category of categories as any[]) {
      paths.add(`/${domain}/${category.slug || category.key || toSlug(category.name || category.title)}`);
      addTools(domain, category.tools);
    }
  }
  for (const category of seo) paths.add(`/seo/${category.slug}`);
  addTools("seo", seoTools);
  for (const category of videoCategories) paths.add(`/video/${toSlug(category)}`);
  addTools("video", video);
  for (const category of games) {
    const categoryPath = `/games/${toSlug(category.name)}`;
    paths.add(categoryPath);
    for (const subcategory of category.subcategories) {
      paths.add(`${categoryPath}/${toSlug(subcategory.name)}`);
      for (const title of subcategory.games) {
        paths.add(`/games/${toSlug(title)}`);
        paths.add(`/games/game/${toSlug(title)}`);
      }
    }
  }
  return [...paths].sort();
}
