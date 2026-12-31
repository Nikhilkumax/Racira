import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { colorsInventory, checkColorsStatus } from "./check-colors-status.mjs";

test("repository inventory contains 74 live and 184 hidden Colors tools", () => {
  const { live, hidden } = colorsInventory();
  assert.equal(live.length, 74);
  assert.equal(hidden.length, 184);
  assert.equal(new Set([...live, ...hidden]).size, 258);
});

test("HTTP checker rebases sitemap hosts and rejects redirects, omissions and hidden entries", async () => {
  let broken = false;
  const server = createServer((req, res) => {
    if (req.url === "/colors/hidden") { res.writeHead(broken ? 302 : 404); res.end(); return; }
    if (req.url === "/sitemap.xml") { res.end('<sitemapindex><sitemap><loc>https://example.invalid/child.xml</loc></sitemap></sitemapindex>'); return; }
    if (req.url === "/child.xml") {
      const paths = broken ? ["/colors", "/colors/hidden"] : ["/colors", "/colors/live"];
      res.end(`<urlset>${paths.map(path => `<url><loc>https://example.invalid${path}</loc></url>`).join("")}</urlset>`); return;
    }
    res.end("live tool");
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const inventory = { live: ["live"], hidden: ["hidden"] };
  try {
    const good = await checkColorsStatus(base, inventory);
    assert.deepEqual(good.errors, []);
    assert.equal(good.live200, 1); assert.equal(good.hidden404, 1); assert.equal(good.colorsSitemapUrls, 2);
    assert.equal(good.liveSitemapTools, 1); assert.equal(good.hiddenSitemapTools, 0);
    broken = true;
    const bad = await checkColorsStatus(base, inventory);
    assert(bad.errors.some(error => error.includes("received 302")));
    assert(bad.errors.some(error => error.includes("/colors/live: expected once")));
    assert(bad.errors.some(error => error.includes("Unexpected Colors sitemap entry: /colors/hidden")));
    await assert.rejects(checkColorsStatus(`${base}/path`, inventory), /origin/);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
