/**
 * Generates src/lib/tools/guide-tiers.json from a calculator measurement CSV
 * (default: C:\tmp\calculator_crawl_v2.csv).
 *
 * Usage:
 *   npx tsx scripts/build-guide-tiers.ts
 *   npx tsx scripts/build-guide-tiers.ts --csv C:\tmp\calculator_crawl_v2.csv
 *   npx tsx scripts/build-guide-tiers.ts --csv C:\tmp\recheck.csv --slugs slug-a,slug-b
 */
import fs from "fs";
import path from "path";
import {
  HIDE_BELOW,
  HOLDBACK_BELOW,
  EXCEPTION_TOTAL_WORDS_MIN,
  classifyGuideTier,
} from "../src/lib/tools/guideTiers";

interface Row {
  slug: string;
  category: string;
  status: number;
  totalWords: number;
  guideWords: number;
}

function parseArgs(argv: string[]) {
  let csvPath = "C:\\tmp\\calculator_crawl_v2.csv";
  let slugsArg: string | null = null;
  let outDir = "C:\\tmp";
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--csv" && argv[i + 1]) csvPath = argv[++i];
    else if (argv[i] === "--slugs" && argv[i + 1]) slugsArg = argv[++i];
    else if (argv[i] === "--out-dir" && argv[i + 1]) outDir = argv[++i];
  }
  const slugsFilter = slugsArg
    ? new Set(slugsArg.split(",").map((s) => s.trim()).filter(Boolean))
    : null;
  return { csvPath, slugsFilter, outDir };
}

function readCsv(csvPath: string): Row[] {
  const raw = fs.readFileSync(csvPath, "utf8");
  const lines = raw.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error(`CSV is empty: ${csvPath}`);
  const header = lines[0].split(",").map((h) => h.trim());
  const idx = {
    slug: header.indexOf("slug"),
    category: header.indexOf("category"),
    status: header.indexOf("status"),
    totalWords: header.indexOf("total_words"),
    guideWords: header.indexOf("guide_words"),
  };
  if (idx.slug < 0 || idx.totalWords < 0 || idx.guideWords < 0) {
    throw new Error(`CSV missing required columns (slug, total_words, guide_words): ${header.join(",")}`);
  }
  const rows: Row[] = [];
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    const slug = cols[idx.slug]?.trim();
    if (!slug) continue;
    rows.push({
      slug,
      category: idx.category >= 0 ? cols[idx.category]?.trim() || "" : "",
      status: idx.status >= 0 ? Number(cols[idx.status]) : 200,
      totalWords: Number(cols[idx.totalWords]),
      guideWords: Number(cols[idx.guideWords]),
    });
  }
  return rows;
}

function toCsv(rows: Row[]): string {
  const header = "slug,category,guide_words,total_words";
  const body = rows.map((r) => `${r.slug},${r.category},${r.guideWords},${r.totalWords}`);
  return [header, ...body].join("\n") + "\n";
}

function countByCategory(rows: Row[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const r of rows) {
    const k = r.category || "Unknown";
    counts[k] = (counts[k] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

function run() {
  const { csvPath, slugsFilter, outDir } = parseArgs(process.argv.slice(2));
  const tiersPath = path.resolve(__dirname, "../src/lib/tools/guide-tiers.json");
  const rows = readCsv(csvPath);

  let hiddenSet: Set<string>;
  let holdbackSet: Set<string>;
  const existingSnapshot = fs.existsSync(tiersPath)
    ? JSON.parse(fs.readFileSync(tiersPath, "utf8"))
    : { hidden: { calculator: [] }, holdback: { calculator: [] } };

  if (slugsFilter) {
    // Incremental update of only the specified slugs
    hiddenSet = new Set<string>(existingSnapshot.hidden?.calculator || []);
    holdbackSet = new Set<string>(existingSnapshot.holdback?.calculator || []);
    const rowBySlug = new Map(rows.map((r) => [r.slug, r]));
    for (const slug of slugsFilter) {
      const row = rowBySlug.get(slug);
      if (!row) {
        console.warn(`Warning: --slugs entry "${slug}" not found in ${csvPath}; skipping.`);
        continue;
      }
      hiddenSet.delete(slug);
      holdbackSet.delete(slug);
      const tier = classifyGuideTier(row.guideWords, row.totalWords);
      if (tier === "hidden") hiddenSet.add(slug);
      else if (tier === "holdback") holdbackSet.add(slug);
      console.log(`Updated ${slug}: guideWords=${row.guideWords}, totalWords=${row.totalWords} -> ${tier}`);
    }
  } else {
    hiddenSet = new Set<string>();
    holdbackSet = new Set<string>();
    const hiddenRows: Row[] = [];
    const holdbackRows: Row[] = [];
    const keptReviewRows: Row[] = [];

    for (const r of rows) {
      const tier = classifyGuideTier(r.guideWords, r.totalWords);
      if (tier === "hidden") {
        hiddenSet.add(r.slug);
        hiddenRows.push(r);
      } else if (tier === "holdback") {
        holdbackSet.add(r.slug);
        holdbackRows.push(r);
        if (r.guideWords < HIDE_BELOW && r.totalWords >= EXCEPTION_TOTAL_WORDS_MIN) {
          keptReviewRows.push(r);
        }
      } else {
        // Keep borderline/reference-heavy indexed calculators (200-249 guide words or >=150 UI/table words) in review sheet
        if (r.guideWords < 250 || r.totalWords - r.guideWords >= 150) {
          keptReviewRows.push(r);
        }
      }
    }

    if (hiddenSet.size > 250) {
      throw new Error(`Safety stop: ${hiddenSet.size} calculators would be hidden (> 250). Aborting without writing.`);
    }

    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "hidden.csv"), toCsv(hiddenRows), "utf8");
    fs.writeFileSync(path.join(outDir, "holdback.csv"), toCsv(holdbackRows), "utf8");
    fs.writeFileSync(path.join(outDir, "kept-reference-review.csv"), toCsv(keptReviewRows), "utf8");

    console.log("Hidden count:", hiddenRows.length, "by category:", JSON.stringify(countByCategory(hiddenRows)));
    console.log("Holdback count:", holdbackRows.length, "by category:", JSON.stringify(countByCategory(holdbackRows)));
    console.log("Kept reference review rows:", keptReviewRows.length);
    console.log("Final tier totals:", {
      indexed: rows.length - hiddenRows.length - holdbackRows.length,
      holdback: holdbackRows.length,
      hidden: hiddenRows.length,
    });
  }

  const nextSnapshot = {
    thresholds: {
      hideBelow: HIDE_BELOW,
      holdbackBelow: HOLDBACK_BELOW,
      exceptionTotalWordsMin: EXCEPTION_TOTAL_WORDS_MIN,
    },
    measuredAt: new Date().toISOString(),
    hidden: {
      calculator: Array.from(hiddenSet).sort(),
    },
    holdback: {
      calculator: Array.from(holdbackSet).sort(),
    },
  };

  fs.writeFileSync(tiersPath, JSON.stringify(nextSnapshot, null, 2) + "\n", "utf8");
  console.log(`Wrote ${tiersPath} (hidden=${nextSnapshot.hidden.calculator.length}, holdback=${nextSnapshot.holdback.calculator.length})`);
}

run();
