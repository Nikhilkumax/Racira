import fs from "fs";
import path from "path";
import zlib from "zlib";

import { isLiveTool } from "@/lib/tools/liveToolFilters";
import {
  LIVE_CALCULATORS,
  SHOW_SUBCATEGORIES,
  calculatorCategorySlug,
  calculatorSlugKey,
  getLiveCalculatorsForSubcategory,
  hasCalculatorCategoryPage,
} from "@/domains/calculator/scope";
import { NON_REGISTRY_PUBLIC_CATEGORIES, PUBLIC_CATEGORY_SLUGS } from "@/lib/tools/publicCategories";
import { toSlug } from "@/lib/utils/slug";

// Domain registries
import { calculatorRegistry } from "@/domains/calculator/registry";
import { CALCULATOR_ALLOWLIST } from "@/domains/calculator/allowlist";
import { CATEGORY_SUMMARY } from "@/app/calculator/summaryData";
import { DEVELOPER_ALLOWLIST } from "@/domains/developers/allowlist";
import { tools as devTools, publicTools as devPublicTools, categories as devCategories, categorySlug as devCategorySlug } from "@/domains/developers/registry";
import { TOOLS_BY_SLUG as colorToolsMap, publicColorTools, publicColorCategories } from "@/domains/colors/registry";
import { COLORS_ALLOWLIST } from "@/domains/colors/allowlist";
import { allTools as audioTools, audioInventory, categories as audioCategories } from "@/domains/audio/registry";
import { AUDIO_ALLOWLIST } from "@/domains/audio/allowlist";
import { hasAudioToolImplementation } from "@/domains/audio/components/tools/implemented";
import { allTools as writingAllTools, publicWritingCategories } from "@/domains/writing/registry";
import { WRITING_ALLOWLIST } from "@/domains/writing/allowlist";
import { categories as typoCategories, allToolsWithComponents as typoToolsWithComponents } from "@/domains/typography/registry";
import { TYPOGRAPHY_ALLOWLIST } from "@/domains/typography/allowlist";
import { LIVE_PDF_SUBCATEGORIES, LIVE_PDF_TOOLS, validatePdfAllowlist } from "@/domains/pdf/registry/tools";
import { CAD_ALLOWLIST } from "@/domains/cad/allowlist";
import { TOOLS_BY_SLUG as cadToolsBySlug, publicCadTools, publicCadCategories } from "@/domains/cad/registry";
import { CATEGORIES as gamesCategories, slugify as gameSlugify } from "@/domains/games/registry";
import { GAME_LIVE_SLUGS } from "@/lib/tools/gameLiveSlugs";
import { ALL_TOOLS as photoTools, CATEGORIES as photoCategories } from "@/domains/photo/registry";
import { ALL_TOOLS as d3Tools, CATEGORIES as d3Categories } from "@/domains/3d/registry";
import { TOOLS as seoTools, CATEGORIES as seoCategories } from "@/domains/seo/registry";
import { categories as designCategories, allTools as designAllTools } from "@/domains/design/registry";

export interface DomainManifest {
  tools: string[];
  categories: string[];
}

export type LiveManifest = Record<string, DomainManifest>;

export function generateLiveManifest(): LiveManifest {
  const manifest: LiveManifest = {};

  // 1. Calculator
  const calcLiveTools = Array.from(
    new Set(LIVE_CALCULATORS.map((t) => calculatorSlugKey(t as any)))
  ).sort();
  const calculatorSlugs = new Set(CALCULATOR_ALLOWLIST);
  if (calculatorSlugs.size !== CALCULATOR_ALLOWLIST.length ||
      calcLiveTools.length !== calculatorSlugs.size ||
      calcLiveTools.some(slug => !calculatorSlugs.has(slug))) {
    throw new Error("The Calculator allow-list and live registry must contain the same unique slugs.");
  }

  const calcCats: string[] = [];
  for (const c of CATEGORY_SUMMARY) {
    if (hasCalculatorCategoryPage(c.category)) {
      calcCats.push(calculatorCategorySlug(c.category));
    }

    if (SHOW_SUBCATEGORIES) {
      for (const sub of c.subcategories) {
        if (getLiveCalculatorsForSubcategory(c.category, sub.name).length > 0) {
          calcCats.push(toSlug(sub.name));
        }
      }
    }
  }
  manifest["calculator"] = {
    tools: calcLiveTools,
    categories: Array.from(new Set(calcCats)).sort(),
  };

  // 2. Developers
  const devBySlug = new Map(devTools.map((tool) => [tool.slug, tool]));
  if (new Set(DEVELOPER_ALLOWLIST).size !== DEVELOPER_ALLOWLIST.length) {
    throw new Error("The Developer allow-list contains duplicate slugs.");
  }
  for (const slug of DEVELOPER_ALLOWLIST) {
    if (!isLiveTool(devBySlug.get(slug), "developers")) {
      throw new Error(`Developer allow-list slug "${slug}" must be a live registry entry.`);
    }
  }
  manifest.developers = {
    tools: devPublicTools.map((tool) => tool.slug).sort(),
    categories: devCategories.map(devCategorySlug).sort(),
  };

  // 3. Colors
  if (new Set(COLORS_ALLOWLIST).size !== COLORS_ALLOWLIST.length) {
    throw new Error("The Colors allow-list contains duplicate slugs.");
  }
  for (const slug of COLORS_ALLOWLIST) {
    const tool = colorToolsMap[slug];
    if (!isLiveTool(tool, "colors") || !tool?.component) {
      throw new Error(`Colors allow-list slug "${slug}" must exist and have a live implementation.`);
    }
  }
  manifest.colors = {
    tools: publicColorTools.map(({ slug }) => slug).sort(),
    categories: publicColorCategories.map(({ slug }) => slug).sort(),
  };

  // 4. Audio
  const audioBySlug = new Map(audioInventory.flatMap(({ tools }) => tools.map((tool) => [tool.slug, tool])));
  if (new Set(AUDIO_ALLOWLIST).size !== AUDIO_ALLOWLIST.length) {
    throw new Error("The Audio allow-list contains duplicate slugs.");
  }
  for (const slug of AUDIO_ALLOWLIST) {
    if (!isLiveTool(audioBySlug.get(slug), "audio") || !hasAudioToolImplementation(slug)) {
      throw new Error(`Audio allow-list slug "${slug}" must exist and have a live implementation.`);
    }
  }
  manifest["audio"] = {
    tools: audioTools.map((tool) => tool.slug).sort(),
    categories: audioCategories.map(({ name }) => toSlug(name)).sort(),
  };

  // 5. Writing
  if (WRITING_ALLOWLIST.length !== 40) {
    throw new Error("The Writing allow-list must contain exactly 40 slugs.");
  }
  if (new Set(WRITING_ALLOWLIST).size !== WRITING_ALLOWLIST.length) {
    throw new Error("The Writing allow-list contains duplicate slugs.");
  }
  const writingBySlug = new Map(writingAllTools.map((tool) => [tool.slug, tool]));
  for (const slug of WRITING_ALLOWLIST) {
    if (!isLiveTool(writingBySlug.get(slug), "writing")) {
      throw new Error(`Writing allow-list slug "${slug}" must be a live registry entry.`);
    }
  }
  manifest.writing = {
    tools: [...WRITING_ALLOWLIST].sort(),
    categories: publicWritingCategories.map(({ name }) => toSlug(name)).sort(),
  };

  // 6. Typography
  if (new Set(TYPOGRAPHY_ALLOWLIST).size !== TYPOGRAPHY_ALLOWLIST.length) {
    throw new Error("The Typography allow-list contains duplicate slugs.");
  }
  const typoBySlug = new Map(typoToolsWithComponents.map((t) => [t.slug, t]));
  for (const slug of TYPOGRAPHY_ALLOWLIST) {
    const tool = typoBySlug.get(slug);
    if (!tool || tool.status !== "live" || !tool.component) {
      throw new Error(`Typography allow-list slug "${slug}" must exist, be live, and have a wired component.`);
    }
  }
  const typoLiveTools = Array.from(new Set(
    typoCategories
      .flatMap((c) => c.tools)
      .filter((t) => isLiveTool(t, "typography"))
      .map((t) => t.slug)
  )).sort();
  const typoCats: string[] = [];
  for (const cat of typoCategories) {
    const slug = cat.slug || toSlug(cat.name);
    const hasLive = cat.tools.some((t) => isLiveTool(t, "typography"));
    if (hasLive) typoCats.push(slug);
  }
  manifest["typography"] = {
    tools: typoLiveTools,
    categories: Array.from(new Set(typoCats)).sort(),
  };

  // 7. PDF
  validatePdfAllowlist();
  manifest.pdf = {
    tools: LIVE_PDF_TOOLS.map(tool => tool.slug).sort(),
    categories: [...LIVE_PDF_SUBCATEGORIES.keys()].sort(),
  };

  // 8. CAD
  if (CAD_ALLOWLIST.length !== 16 || new Set(CAD_ALLOWLIST).size !== 16) {
    throw new Error("The CAD allow-list must contain exactly 16 distinct slugs.");
  }
  for (const slug of CAD_ALLOWLIST) {
    if (!isLiveTool(cadToolsBySlug.get(slug), "cad")) {
      throw new Error(`CAD allow-list slug "${slug}" must be a live registry entry.`);
    }
  }
  manifest["cad"] = {
    tools: publicCadTools.map(({ slug }) => slug).sort(),
    categories: [...publicCadCategories.map(({ key }) => key), "gdt"].sort(),
  };

  // 9. Games
  const gameLiveSet = new Set(GAME_LIVE_SLUGS);
  const gamesLiveTools = Array.from(new Set(GAME_LIVE_SLUGS)).sort();
  const gameCats: string[] = [];
  for (const cat of gamesCategories) {
    const catSlug = gameSlugify(cat.name);
    const hasLiveInCat = cat.subcategories.some((sub) =>
      sub.games.some((g) => gameLiveSet.has(gameSlugify(g)))
    );
    if (hasLiveInCat) gameCats.push(catSlug);

    for (const sub of cat.subcategories) {
      const subSlug = gameSlugify(sub.name);
      const hasLiveInSub = sub.games.some((g) => gameLiveSet.has(gameSlugify(g)));
      if (hasLiveInSub) gameCats.push(subSlug);
    }
  }
  manifest["games"] = {
    tools: gamesLiveTools,
    categories: Array.from(new Set(gameCats)).sort(),
  };

  // 10. Photo
  const photoLiveTools = Array.from(new Set(
    photoTools.filter((t) => isLiveTool(t, "photo")).map((t) => t.slug)
  )).sort();
  const photoCats: string[] = [];
  for (const cat of photoCategories) {
    const slug = cat.slug || toSlug(cat.name);
    const hasLive = cat.tools.some((t) => isLiveTool(t, "photo"));
    if (hasLive) photoCats.push(slug);
  }
  manifest["photo"] = {
    tools: photoLiveTools,
    categories: Array.from(new Set(photoCats)).sort(),
  };

  // 11. 3D
  const d3LiveTools = Array.from(new Set(
    d3Tools.filter((t) => isLiveTool(t, "3d")).map((t) => t.slug)
  )).sort();
  const d3Cats: string[] = [];
  for (const cat of d3Categories) {
    const slug = cat.key || toSlug(cat.name || cat.title);
    const hasLive = cat.tools.some((t) => isLiveTool(t, "3d"));
    if (hasLive) d3Cats.push(slug);
  }
  manifest["3d"] = {
    tools: d3LiveTools,
    categories: Array.from(new Set(d3Cats)).sort(),
  };

  // 12. SEO
  const seoLiveTools = Array.from(new Set(
    seoTools.filter((t) => isLiveTool(t, "seo")).map((t) => t.slug)
  )).sort();
  const seoCats: string[] = [];
  for (const cat of seoCategories) {
    const slug = toSlug((cat as any).category || cat.name);
    const hasLive = cat.tools.some(([name, desc, icon, isLive]: any) => isLive);
    if (hasLive) seoCats.push(slug);
  }
  manifest["seo"] = {
    tools: seoLiveTools,
    categories: Array.from(new Set(seoCats)).sort(),
  };

  // 13. Design
  const designLiveTools = Array.from(new Set(
    designAllTools.filter((t) => isLiveTool(t, "design")).map((t) => (t as any).slug)
  )).sort();
  const designCats: string[] = [];
  for (const cat of designCategories) {
    const slug = toSlug(cat.name);
    const hasLive = cat.tools.some((t) => isLiveTool(t, "design"));
    if (hasLive) designCats.push(slug);
  }
  manifest["design"] = {
    tools: designLiveTools,
    categories: Array.from(new Set(designCats)).sort(),
  };

  // 14. Animator (0 tools)
  manifest["animator"] = { tools: [], categories: [] };

  // 15. Image (0 tools)
  manifest["image"] = { tools: [], categories: [] };

  // 16. Productivity (0 tools)
  manifest["productivity"] = { tools: [], categories: [] };

  // 17. Video (0 tools)
  manifest["video"] = { tools: [], categories: [] };

  // Validation: Fail if any PUBLIC category that uses a registry has zero live tools
  const nonRegistrySet = new Set<string>(NON_REGISTRY_PUBLIC_CATEGORIES);
  const registryPublicCategories = PUBLIC_CATEGORY_SLUGS.filter((slug) => !nonRegistrySet.has(slug));
  for (const pubCat of registryPublicCategories) {
    const entry = manifest[pubCat];
    if (!entry || entry.tools.length === 0) {
      console.error(`FATAL: Public category "${pubCat}" has 0 live tools in generated manifest!`);
      process.exit(1);
    }
  }

  return manifest;
}

function main() {
  const isCheckMode = process.argv.includes("--check");
  const manifest = generateLiveManifest();
  const jsonString = JSON.stringify(manifest, null, 2) + "\n";
  const rawBytes = Buffer.byteLength(jsonString);
  const gzipBytes = zlib.gzipSync(Buffer.from(jsonString)).length;

  console.log("=== LIVE MANIFEST SUMMARY ===");
  console.log("Domain live tool & category counts:");
  for (const [domain, entry] of Object.entries(manifest)) {
    console.log(
      `  - ${domain.padEnd(14)}: ${entry.tools.length.toString().padStart(4)} live tools, ${entry.categories.length.toString().padStart(3)} categories`
    );
  }
  console.log(`\nManifest size: ${(rawBytes / 1024).toFixed(2)} KB raw (${rawBytes} bytes), ${(gzipBytes / 1024).toFixed(2)} KB gzip (${gzipBytes} bytes)`);

  const targetPath = path.join(process.cwd(), "src/generated/live-manifest.json");

  if (isCheckMode) {
    if (!fs.existsSync(targetPath)) {
      console.error(`FAIL: ${targetPath} does not exist. Run "npm run predev" or "npx tsx scripts/generate-live-manifest.ts" first.`);
      process.exit(1);
    }
    const existing = fs.readFileSync(targetPath, "utf8");
    if (existing !== jsonString) {
      console.error(`FAIL: live-manifest.json is out of date! Run "npx tsx scripts/generate-live-manifest.ts" to regenerate.`);
      process.exit(1);
    }
    console.log("PASS: live-manifest.json is up to date.");
    return;
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, jsonString, "utf8");
  console.log(`Successfully written to ${targetPath}`);
}

if (require.main === module) {
  main();
}
