import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { GET as getPagesSitemap } from "@/app/sitemap-pages.xml/route";

const root = path.resolve(__dirname, "../../../..");
function checkFinanceXml(xml: string | null) {
  const temporaryRoot = path.resolve(tmpdir());
  const directory = mkdtempSync(path.join(temporaryRoot, "racira-finance-sitemap-"));
  const file = path.join(directory, "finance.xml");
  if (xml !== null) writeFileSync(file, xml);
  try {
    const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/check-sitemaps.ts", "--finance-xml", file], {
      cwd: root, encoding: "utf8", timeout: 120000,
    });
    assert.ifError(result.error);
    return { status: result.status, output: result.stdout + result.stderr };
  } finally {
    assert.equal(path.dirname(path.resolve(directory)), temporaryRoot);
    assert.ok(path.basename(directory).startsWith("racira-finance-sitemap-"));
    rmSync(directory, { recursive: true, force: true });
  }
}
const xml = (urls: string[]) => `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${url}</loc></url>`).join("")}</urlset>`;

test("the public pages sitemap owns the Finance hub exactly once", async () => {
  const response = await getPagesSitemap();
  const urls = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(urls.filter(url => url === "https://racira.com/finance").length, 1);
});

test("the real sitemap checker rejects the original cross-sitemap Finance hub duplicate", () => {
  const result = checkFinanceXml(xml(["https://racira.com/finance", "https://racira.com/finance/about"]));
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, /Duplicate <loc> found.*https:\/\/racira\.com\/finance.*sitemap-pages\.xml.*sitemap-finance\.xml/);
});

test("the checker counts Finance children and detects duplicates within Finance", () => {
  const valid = checkFinanceXml(xml(["https://racira.com/finance/about", "https://racira.com/finance/topics"]));
  assert.equal(valid.status, 0, valid.output);
  assert.match(valid.output, /sitemap-finance\.xml: 2/);
  const duplicate = checkFinanceXml(xml(["https://racira.com/finance/about", "https://racira.com/finance/about"]));
  assert.equal(duplicate.status, 1, duplicate.output);
  assert.match(duplicate.output, /Duplicate <loc> found.*https:\/\/racira\.com\/finance\/about/);
});

test("the checker cannot silently skip empty or out-of-domain Finance output", () => {
  const empty = checkFinanceXml(xml([]));
  assert.equal(empty.status, 1, empty.output);
  assert.match(empty.output, /Finance sitemap XML is empty/);
  const other = checkFinanceXml(xml(["https://racira.com/developers"]));
  assert.equal(other.status, 1, other.output);
  assert.match(other.output, /Non-Finance URL/);
});

test("the checker fails when the Finance XML snapshot is missing", () => {
  const missing = checkFinanceXml(null);
  assert.equal(missing.status, 1, missing.output);
  assert.match(missing.output, /Finance sitemap XML not found/);
});
