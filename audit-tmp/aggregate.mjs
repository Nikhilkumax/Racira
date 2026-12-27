import fs from "fs";

const inventory = JSON.parse(fs.readFileSync("audit-tmp/inventory.json", "utf8"));
const batchFiles = fs.readdirSync("audit-tmp").filter((f) => f.startsWith("batch-") && f.endsWith(".json"));
const allResults = [];
for (const f of batchFiles) {
  const arr = JSON.parse(fs.readFileSync(`audit-tmp/${f}`, "utf8"));
  allResults.push(...arr);
}
allResults.sort((a, b) => a.idx - b.idx);

const titles = new Map();
const descs = new Map();
const h1s = new Map();
const canonicals = new Map();

for (const r of allResults) {
  titles.set(r.title, (titles.get(r.title) || 0) + 1);
  descs.set(r.description, (descs.get(r.description) || 0) + 1);
  h1s.set(r.h1, (h1s.get(r.h1) || 0) + 1);
  canonicals.set(r.canonical, (canonicals.get(r.canonical) || 0) + 1);
}

const stats = {
  totalTested: allResults.length,
  non200: allResults.filter((r) => r.status !== 200).map((r) => ({ slug: r.slug, status: r.status })),
  withConsoleErrors: allResults.filter((r) => r.consoleErrors.length > 0).map((r) => ({ slug: r.slug, errors: r.consoleErrors })),
  withPageErrors: allResults.filter((r) => r.pageErrors.length > 0).map((r) => ({ slug: r.slug, errors: r.pageErrors })),
  withHydrationErrors: allResults.filter((r) => r.hydrationErrors.length > 0).map((r) => ({ slug: r.slug, errors: r.hydrationErrors })),
  withNetworkCalls: allResults.filter((r) => r.networkCalls.length > 0).map((r) => ({ slug: r.slug, calls: r.networkCalls })),
  dupTitles: [...titles.entries()].filter(([, c]) => c > 1),
  dupDescs: [...descs.entries()].filter(([, c]) => c > 1),
  dupH1s: [...h1s.entries()].filter(([, c]) => c > 1),
  dupCanonicals: [...canonicals.entries()].filter(([, c]) => c > 1),
  missingTitle: allResults.filter((r) => !r.title).map((r) => r.slug),
  missingDesc: allResults.filter((r) => !r.description).map((r) => r.slug),
  missingH1: allResults.filter((r) => !r.h1).map((r) => r.slug),
  missingCanonical: allResults.filter((r) => !r.canonical).map((r) => r.slug),
  seoMissing: allResults.filter((r) => !r.seoPresent).map((r) => r.slug),
  seoWidthMismatch: allResults.filter((r) => r.seoPresent && !r.seoWidthMatch).map((r) => ({ slug: r.slug, diff: r.seoWidthDiff })),
  seoHasBorder: allResults.filter((r) => r.seoHasBorder).map((r) => r.slug),
  mobileOverflow: allResults.filter((r) => r.mobileOverflowPx > 0).map((r) => ({ slug: r.slug, px: r.mobileOverflowPx })),
  hasColorInputCount: allResults.filter((r) => r.hasColorInput).length,
  hex8RejectedCount: allResults.filter((r) => r.hasColorInput && !r.hex8Works).length,
  emptyCrash: allResults.filter((r) => r.emptyInputCrash).map((r) => r.slug),
  invalidCrash: allResults.filter((r) => r.invalidInputCrash).map((r) => r.slug),
  copyBtnTested: allResults.filter((r) => r.copyButtonTested).length,
  copyBtnFailed: allResults.filter((r) => r.copyButtonTested && !r.copyButtonWorks).map((r) => r.slug),
  actionBtnTested: allResults.filter((r) => r.actionButtonTested).length,
  actionBtnFailed: allResults.filter((r) => r.actionButtonTested && !r.actionButtonWorks).map((r) => r.slug),
};

fs.writeFileSync("audit-tmp/all-258.json", JSON.stringify(allResults, null, 2));
fs.writeFileSync("audit-tmp/summary-stats.json", JSON.stringify(stats, null, 2));
console.log(JSON.stringify(stats, null, 2));
