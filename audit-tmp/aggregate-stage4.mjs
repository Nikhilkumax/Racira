import fs from "fs";

const files = [
  "stage4-0-20.json",
  "stage4-20-40.json",
  "stage4-40-60.json",
  "stage4-60-80.json",
  "stage4-80-100.json",
  "stage4-100-120.json",
];
const all = files.flatMap((f) => JSON.parse(fs.readFileSync(`audit-tmp/${f}`, "utf8")));

const summary = {
  total: all.length,
  non200: all.filter((r) => r.status !== 200).map((r) => ({ slug: r.slug, status: r.status })),
  soft404: all.filter((r) => r.soft404).map((r) => r.slug),
  missingSsrH1OrSeo: all.filter((r) => !r.ssrHasH1AndSeo).map((r) => r.slug),
  consoleErrors: all.filter((r) => r.consoleErrors.length > 0).map((r) => ({ slug: r.slug, errors: r.consoleErrors })),
  pageErrors: all.filter((r) => r.pageErrors.length > 0).map((r) => ({ slug: r.slug, errors: r.pageErrors })),
  hydrationErrors: all.filter((r) => r.hydrationErrors.length > 0).map((r) => ({ slug: r.slug, errors: r.hydrationErrors })),
  mobileOverflow: all.filter((r) => r.mobileOverflowPx > 0).map((r) => ({ slug: r.slug, px: r.mobileOverflowPx })),
  colorFieldTotal: all.filter((r) => r.hasColorField).length,
  emptyAlertFailed: all.filter((r) => r.hasColorField && !r.emptyAlertWorks).map((r) => r.slug),
  invalidAlertFailed: all.filter((r) => r.hasColorField && !r.invalidAlertWorks).map((r) => r.slug),
  copyFailed: all.filter((r) => r.copyWorks === false).map((r) => r.slug),
  actionFailed: all.filter((r) => r.actionWorks === false).map((r) => r.slug),
  knownAnswersFailed: all.filter((r) => r.knownAnswer && !r.knownAnswer.pass).map((r) => r.knownAnswer),
  knownAnswersPassedCount: all.filter((r) => r.knownAnswer && r.knownAnswer.pass).length,
};

fs.writeFileSync("audit-tmp/stage4-all-120.json", JSON.stringify(all, null, 2));
fs.writeFileSync("audit-tmp/stage4-summary.json", JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
