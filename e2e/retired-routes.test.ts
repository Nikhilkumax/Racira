import { test, expect } from "@playwright/test";
import { RETIRED_CATEGORY_SLUGS, isRetiredHref } from "../src/lib/tools/retiredRoutes";
import { retiredRegistryPaths } from "../scripts/retired-route-inventory";

test("every retired registry URL returns a first-response 404", async ({ request }) => {
  test.setTimeout(600_000);
  for (const path of retiredRegistryPaths()) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
    expect(response.headers().location, path).toBeUndefined();
    await response.dispose();
  }
});

for (const domain of RETIRED_CATEGORY_SLUGS) {
  test(`${domain}: document, RSC, HEAD and slash variants are unavailable`, async ({ page, request }) => {
    for (const path of [`/${domain}`, `/${domain}/unknown/deep`, `/${domain.toUpperCase()}`, `/%${domain.charCodeAt(0).toString(16)}${domain.slice(1)}`]) {
      const response = await request.get(path, { headers: { RSC: "1", "Next-Router-Prefetch": "1" }, maxRedirects: 0 });
      expect(response.status(), path).toBe(404);
      expect(response.headers()["content-type"]).toContain("text/html");
      expect((await request.head(path, { maxRedirects: 0 })).status(), `HEAD ${path}`).toBe(404);
    }
    const slash = await request.get(`/${domain}/`, { maxRedirects: 0 });
    expect([308, 404]).toContain(slash.status());
    expect((await request.get(`/${domain}/`)).status()).toBe(404);
    const response = await page.goto(`/${domain}`);
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("404 - Page Not Found");
    await expect(page.locator('script[src*="googlesyndication"], link[rel="canonical"], script[type="application/ld+json"]')).toHaveCount(0);
    for (const href of await page.locator("a[href]").evaluateAll(links => links.map(link => link.getAttribute("href")!))) {
      expect(isRetiredHref(href), href).toBe(false);
    }
  });

  test(`${domain}: client navigation also replaces the page with a real 404`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean((window as any).next?.router?.push));
    const response = page.waitForResponse(res => new URL(res.url()).pathname === `/${domain}` && res.status() === 404);
    await page.evaluate(path => (window as any).next.router.push(path), `/${domain}`);
    expect((await response).status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("404 - Page Not Found");
    await expect(page.locator('script[src*="googlesyndication"], link[rel="canonical"], script[type="application/ld+json"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("homepage navigation, footer and expanded category cards never link to retired routes", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const more = page.getByRole("button", { name: /view all|show more|all categories/i }).first();
  if (await more.isVisible()) await more.click();
  for (const href of await page.locator("a[href]").evaluateAll(links => links.map(link => link.getAttribute("href")!))) {
    expect(isRetiredHref(href), href).toBe(false);
  }
});
