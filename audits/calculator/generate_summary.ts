import fs from "fs";

const progressLines = fs
  .readFileSync("audits/calculator/audit_progress.jsonl", "utf8")
  .split(/\r?\n/)
  .filter(Boolean);

const bySlug = new Map<string, any>();
for (const l of progressLines) {
  const row = JSON.parse(l);
  bySlug.set(row.slug, row);
}
const rows = [...bySlug.values()];

const classification = JSON.parse(
  fs.readFileSync("audits/calculator/classification_summary.json", "utf8")
);
const heldBackCheck = JSON.parse(
  fs.readFileSync("audits/calculator/held_back_leak_check.json", "utf8")
);
const templatedComp = JSON.parse(
  fs.readFileSync("audits/calculator/content_comparison_templated.json", "utf8")
);

// Counts by bucket (prefix before " — ")
const bucketCounts = new Map<string, number>();
const severityCounts = new Map<string, number>();
const priorityCounts = new Map<string, number>();
const notTestedCounts: Record<string, number> = {
  test_default: 0,
  test_typical_realistic: 0,
  test_zero: 0,
  test_blank: 0,
  test_negative: 0,
  test_very_large: 0,
  test_long_decimal: 0,
};

const failurePatternCounts = new Map<string, number>();

for (const r of rows) {
  const bucket = (r.suggested_bucket || "").split(" — ")[0].trim() || "unknown";
  bucketCounts.set(bucket, (bucketCounts.get(bucket) || 0) + 1);

  const sev = r.severity || "none";
  severityCounts.set(sev, (severityCounts.get(sev) || 0) + 1);

  const prio = r.priority || "P4";
  priorityCounts.set(prio, (priorityCounts.get(prio) || 0) + 1);

  for (const col of Object.keys(notTestedCounts)) {
    if (String(r[col] || "").startsWith("NOT_TESTED")) {
      notTestedCounts[col]++;
    }
  }

  if (r.failure_detail) {
    for (const part of String(r.failure_detail).split("; ")) {
      const normalized = part
        .replace(/^[a-z_]+:\s*/, "")
        .replace(/\(.*?\)/g, "")
        .trim()
        .slice(0, 80);
      if (normalized) {
        failurePatternCounts.set(normalized, (failurePatternCounts.get(normalized) || 0) + 1);
      }
    }
  }
}

const totalNotTestedCells = Object.values(notTestedCounts).reduce((a, b) => a + b, 0);
const templatedRepeatedCount = Object.values(templatedComp as Record<string, any>).filter(
  (v) => v.repeatedCount > 0
).length;

const criticalRows = rows
  .filter((r) => r.severity === "critical")
  .sort((a, b) => {
    const pOrder: Record<string, number> = { P1: 1, P2: 2, P3: 3, P4: 4 };
    return (pOrder[a.priority] || 9) - (pOrder[b.priority] || 9) || a.slug.localeCompare(b.slug);
  });

const internalLeakFiles = new Map<string, number>();
for (const l of heldBackCheck.internalLinkLeaks || []) {
  internalLeakFiles.set(l.file, (internalLeakFiles.get(l.file) || 0) + 1);
}

const md: string[] = [];
md.push("# Calculator Domain Read-Only Audit Summary");
md.push("");
md.push(`- **Total \`status: "live"\` registry entries:** ${classification.total}`);
md.push(`- **Classification:** ${classification.counts.real} real (${rows.length} unique slugs), ${classification.counts.alias} alias (HTTP 301), ${classification.counts.stub} stub, ${classification.counts["held-back"]} held-back (61 HTTP 410, 35 HTTP 200 \`noindex\`)`);
md.push(`- **GSC Data:** \`audits/calculator/gsc.csv\` not provided (0 \`P1\` entries; GSC columns left blank)`);
md.push(`- **Templated Content Comparison:** ${templatedRepeatedCount} of ${rows.length} unique real calculators share ≥1 templated paragraph (after replacing calculator names & numbers with placeholders)`);
md.push("");

md.push("## Counts by Suggested Bucket");
md.push("| Bucket | Count |");
md.push("|---|---|");
for (const [k, v] of [...bucketCounts.entries()].sort((a, b) => b[1] - a[1])) {
  md.push(`| ${k} | ${v} |`);
}
md.push("");

md.push("## Counts by Severity");
md.push("| Severity | Count |");
md.push("|---|---|");
for (const k of ["critical", "medium", "minor", "none"]) {
  md.push(`| ${k} | ${severityCounts.get(k) || 0} |`);
}
md.push("");

md.push("## Counts by Priority");
md.push("| Priority | Count |");
md.push("|---|---|");
for (const k of ["P1", "P2", "P3", "P4"]) {
  md.push(`| ${k} | ${priorityCounts.get(k) || 0} |`);
}
md.push("");

md.push("## `NOT_TESTED` Counts");
md.push(`Total \`NOT_TESTED\` test cells: **${totalNotTestedCells}**`);
md.push("");
md.push("| Test Column | `NOT_TESTED` Count |");
md.push("|---|---|");
for (const [col, cnt] of Object.entries(notTestedCounts)) {
  md.push(`| ${col} | ${cnt} |`);
}
md.push("");

md.push("## Common Failures");
md.push("| Failure Pattern | Occurrences |");
md.push("|---|---|");
for (const [pat, cnt] of [...failurePatternCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
  md.push(`| ${pat.replace(/\|/g, "\\|")} | ${cnt} |`);
}
md.push("");

md.push("## Held-Back Leak Check (96 Held-Back Slugs)");
md.push(`- **Sitemaps checked:** ${heldBackCheck.checkedSitemaps} calculator sitemaps`);
md.push(`- **Sitemap leaks:** ${heldBackCheck.sitemapLeaks?.length ?? 0}`);
md.push(`- **Internal link / manifest leaks:** ${heldBackCheck.internalLinkLeaks?.length ?? 0}`);
if (internalLeakFiles.size > 0) {
  md.push("");
  md.push("| File | Held-Back Slug References |");
  md.push("|---|---|");
  for (const [f, cnt] of [...internalLeakFiles.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    md.push(`| \`${f}\` | ${cnt} |`);
  }
}
md.push("");

md.push(`## Critical Failures (${criticalRows.length} total, sorted by Priority P1→P4)`);
if (criticalRows.length === 0) {
  md.push("No critical failures observed.");
} else {
  md.push("| Priority | Slug | Category | Loads | Failure Detail |");
  md.push("|---|---|---|---|---|");
  for (const r of criticalRows) {
    md.push(
      `| ${r.priority} | \`${r.slug}\` | ${r.category} | ${String(r.loads).replace(/\|/g, "\\|")} | ${String(r.failure_detail).replace(/\|/g, "\\|")} |`
    );
  }
}
md.push("");

fs.writeFileSync("audits/calculator/summary.md", md.join("\n"), "utf8");
console.log("Wrote audits/calculator/summary.md");
console.log("Buckets:", Object.fromEntries(bucketCounts));
console.log("Severities:", Object.fromEntries(severityCounts));
console.log("Priorities:", Object.fromEntries(priorityCounts));
console.log("Critical count:", criticalRows.length);
