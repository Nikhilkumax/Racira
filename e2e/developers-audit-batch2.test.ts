import { test, expect } from "@playwright/test";
import { BREADCRUMBS } from "./developers-audit-batch2.fixtures";
import { categories, categorySlug } from "@/domains/developers/registry";
import { DEVELOPER_ALLOWLIST } from "@/domains/developers/allowlist";

test.use({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1.25 });
const categorySlugs = categories.map(categorySlug);
const errors: string[] = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
});
test.afterEach(() => expect(errors).toEqual([]));

test("all 26 breadcrumb links use current categories, resolve, and fit 375px", async ({ page, request }, info) => {
  let checked = 0;
  const records = [];
  for (const { slug, label, href } of BREADCRUMBS) {
    const response = await page.goto(`/calculator/${slug}`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await page.waitForFunction(() => {
      const input = document.querySelector('.tool-wrapper input');
      return input && Object.keys(input).some(key => key.startsWith('__reactProps'));
    });
    const links = page.locator('main > div > .racira-page-container.pt-3.pb-0 nav[aria-label="breadcrumb"] a').filter({ hasText: label });
    await expect(links).toHaveCount(2);
    for (const link of await links.all()) await expect(link).toHaveAttribute("href", href);
    await expect(page.locator('a[href="/calculator#financial"],a[href="/calculator#automobile"]')).toHaveCount(0);
    expect((await request.get(href)).status()).toBe(200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    const parent = links.filter({ visible: true });
    await expect(parent).toBeVisible();
    const count = await links.count();
    records.push({ slug, label, href, links: count, scrollWidth: 375 });
    checked += count;
    await parent.click();
    await expect(page).toHaveURL(new RegExp(href + '$'));
    await expect(page.locator('h1')).toBeVisible();
  }
  expect(checked).toBe(26);
  await info.attach("breadcrumb-checks.json", { body: JSON.stringify(records, null, 2), contentType: "application/json" });
});

test("developer XML sitemaps cover the hub, 10 categories, and 34 tools without duplicates", async ({ request }) => {
  const index = await request.get("/sitemap.xml");
  expect(index.status()).toBe(200);
  const maps = [...(await index.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  const developerMaps = maps.filter(path => path.startsWith("/sitemaps/developers/"));
  expect(developerMaps).toHaveLength(10);
  const urls: string[] = [];
  for (const path of ["/sitemap-pages.xml", ...developerMaps]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    urls.push(...[...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]).filter(url => new URL(url).pathname.startsWith("/developers")));
  }
  const expected = ["", ...categorySlugs.map(slug => "/" + slug), ...DEVELOPER_ALLOWLIST.map(slug => "/" + slug)]
    .map(path => "https://racira.com/developers" + path);
  expect(urls).toHaveLength(45);
  expect(new Set(urls).size).toBe(45);
  expect([...urls].sort()).toEqual(expected.sort());
  for (const url of urls) expect((await request.get(new URL(url).pathname)).status()).toBe(200);
});

test("listed pages share the platform left edge and full grids across every required viewport", async ({ page }, info) => {
  const records = [];
  for (const path of ["/developers", ...categorySlugs.map(slug => "/developers/" + slug), "/about"]) {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1536, 1366, 1024, 768, 390, 375]) {
      await page.setViewportSize({ width, height: 812 });
      const positions = await page.evaluate(() => {
        const header = document.querySelector<HTMLElement>("header .racira-page-container")!;
        const heading = document.querySelector<HTMLElement>("h1")!;
        const main = heading.closest<HTMLElement>(".racira-page-container")!;
        const footerLink = document.querySelector<HTMLElement>("footer a")!;
        const description = main.querySelector<HTMLElement>("p");
        const search = main.querySelector<HTMLElement>('input[placeholder^="Search"]');
        const grids = [...document.querySelectorAll<HTMLElement>('.racira-page-container .grid[class*="grid-cols-"]')]
          .filter(grid => !grid.closest("header, footer"));
        return { width: innerWidth, dpr: devicePixelRatio, scrollWidth: document.documentElement.scrollWidth,
          headerLeft: header.getBoundingClientRect().left + parseFloat(getComputedStyle(header).paddingLeft),
          headingLeft: heading.getBoundingClientRect().left, footerLeft: footerLink.getBoundingClientRect().left,
          mainLeft: main.getBoundingClientRect().left + parseFloat(getComputedStyle(main).paddingLeft),
          mainWidth: main.getBoundingClientRect().width, padding: parseFloat(getComputedStyle(main).paddingLeft),
          descriptionLeft: description?.getBoundingClientRect().left, searchLeft: search?.getBoundingClientRect().left,
          grids: grids.map(grid => ({ left: grid.getBoundingClientRect().left, width: grid.getBoundingClientRect().width })) };
      });
      const left = Math.max(0, (width - 1280) / 2) + 24;
      for (const x of [positions.headerLeft, positions.headingLeft, positions.footerLeft, positions.mainLeft, positions.descriptionLeft, positions.searchLeft]) {
        if (x !== undefined) expect(x, `${path} at ${width}`).toBeCloseTo(left, 1);
      }
      expect(positions.padding).toBe(24);
      expect(positions.mainWidth).toBe(Math.min(width, 1280));
      for (const grid of positions.grids) {
        expect(grid.left).toBeCloseTo(left, 1);
        expect(grid.width).toBeCloseTo(Math.min(width, 1280) - 48, 1);
      }
      expect(positions.scrollWidth, `${path} overflow at ${width}`).toBe(width);
      records.push({ path, ...positions });
      if (width === 375) await page.screenshot({ path: info.outputPath(path.replaceAll("/", "_") + "-375.png"), fullPage: true });
    }
  }
  await info.attach("margin-checks.json", { body: JSON.stringify(records, null, 2), contentType: "application/json" });
});

test("all 34 public developer tool footers stay aligned and fit at 375px", async ({ page }, info) => {
  const records = [];
  for (const slug of DEVELOPER_ALLOWLIST) {
    const response = await page.goto(`/developers/${slug}`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const position = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      footerLeft: document.querySelector("footer a")!.getBoundingClientRect().left,
      footerWidth: document.querySelector("footer .racira-page-container")!.getBoundingClientRect().width,
    }));
    expect(position.width, slug).toBe(375);
    expect(position.footerLeft, slug).toBe(24);
    expect(position.footerWidth, slug).toBe(375);
    records.push({ slug, ...position });
  }
  await info.attach("tool-footer-checks.json", { body: JSON.stringify(records, null, 2), contentType: "application/json" });
});
