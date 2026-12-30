import { test, expect } from "@playwright/test";

const locations = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);

test("all indexed production sitemaps are duplicate-free, with Finance hub owned by pages", async ({ request }, info) => {
  const index = await request.get("/sitemap.xml");
  expect(index.status()).toBe(200);
  const maps = locations(await index.text());
  expect(maps).toContain("https://racira.com/sitemap-finance.xml");
  const owners = new Map<string, string[]>();
  let financeUrls: string[] = [];
  for (const map of maps) {
    const pathname = new URL(map).pathname;
    const response = await request.get(pathname);
    expect(response.status(), pathname).toBe(200);
    const urls = locations(await response.text());
    if (pathname === "/sitemap-finance.xml") financeUrls = urls;
    for (const url of urls) owners.set(url, [...(owners.get(url) ?? []), pathname]);
  }
  expect(owners.get("https://racira.com/finance")).toEqual(["/sitemap-pages.xml"]);
  expect(financeUrls.length).toBeGreaterThan(0);
  expect(financeUrls).toContain("https://racira.com/finance/about");
  expect(financeUrls.every(url => url.startsWith("https://racira.com/finance/"))).toBe(true);
  const duplicates = [...owners].filter(([, sources]) => sources.length > 1);
  expect(duplicates).toEqual([]);
  await info.attach("full-sitemap-reconciliation.json", {
    body: JSON.stringify({ maps: maps.length, uniqueUrls: owners.size, financeUrls,
      financeOwner: owners.get("https://racira.com/finance"), duplicates }, null, 2),
    contentType: "application/json",
  });
});
