import { expect, test } from "@playwright/test";
import { WRITING_ALLOWLIST, isWritingAllowed } from "../src/domains/writing/allowlist";
import { categories, publicWritingCategories } from "../src/domains/writing/registry";
import { toSlug } from "../src/lib/utils/slug";

const publicSections = publicWritingCategories.map(({ name }) => toSlug(name));
const hiddenSlugs = [
  ...categories.flatMap(({ tools }) => tools.map(({ slug }) => slug)).filter((slug) => !isWritingAllowed(slug)),
  ...categories.map(({ name }) => toSlug(name)).filter((slug) => !publicSections.includes(slug)),
];
const hiddenPaths = new Set(hiddenSlugs.map((slug) => `/writing/${slug}`));

test("Writing exposes exactly the approved tools and sections", async ({ request }) => {
  expect(WRITING_ALLOWLIST).toHaveLength(40);

  const routes = [
    ...WRITING_ALLOWLIST.map((slug) => ({ slug, status: 200 })),
    ...publicSections.map((slug) => ({ slug, status: 200 })),
    ...hiddenSlugs.map((slug) => ({ slug, status: 404 })),
  ];
  for (let offset = 0; offset < routes.length; offset += 12) {
    await Promise.all(routes.slice(offset, offset + 12).map(async ({ slug, status }) => {
      const response = await request.get(`/writing/${slug}`, { maxRedirects: 0 });
      expect(response.status(), slug).toBe(status);
      if (status === 404) {
        expect(await response.text()).not.toMatch(/rel="canonical"|application\/ld\+json|adsbygoogle|google-adsense-account/);
      }
    }));
  }
});

test("Writing sitemap lists the hub, public tools, and non-empty sections", async ({ request }) => {
  const readLocations = async (path: string) => {
    const response = await request.get(path);
    expect(response.ok(), path).toBeTruthy();
    const xml = await response.text();
    return Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (match) => new URL(match[1]).pathname);
  };

  const index = await readLocations("/sitemap.xml");
  const writingSitemaps = index.filter((path) => path.startsWith("/sitemaps/writing/"));
  const sectionsAndTools = (await Promise.all(writingSitemaps.map(readLocations))).flat();
  expect(sectionsAndTools.sort()).toEqual(
    [...WRITING_ALLOWLIST, ...publicSections].map((slug) => `/writing/${slug}`).sort(),
  );
  expect((await readLocations("/sitemap-pages.xml")).filter((path) => path === "/writing")).toHaveLength(1);
});

test("Writing hub and public sections only link approved tools", async ({ page }) => {
  await page.goto("/writing");
  await expect(page.getByRole("searchbox").or(page.getByRole("textbox", { name: "Search Writing Tools" })))
    .toHaveAttribute("placeholder", "Search 40 writing tools...");
  const toolLinks = page.locator("main a[href^='/writing/']");
  await expect(toolLinks).toHaveCount(40);
  const paths = await toolLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(paths.sort()).toEqual(WRITING_ALLOWLIST.map((slug) => `/writing/${slug}`).sort());
  await page.getByRole("textbox", { name: "Search Writing Tools" }).fill("grammar checker");
  await expect(toolLinks).toHaveCount(0);

  for (const section of publicSections) {
    await page.goto(`/writing/${section}`);
    const links = await page.locator("main a[href^='/writing/']").evaluateAll(
      (anchors) => anchors.map((anchor) => anchor.getAttribute("href") ?? ""),
    );
    expect(links.some((path) => hiddenPaths.has(path)), section).toBe(false);
  }
});

const draftInputs = [
  { slug: "distraction-free-writing-editor", selector: "main textarea" },
  { slug: "writing-goal-tracker", selector: "[data-testid='in-draft']" },
  { slug: "writing-sprint-timer", selector: "[data-testid='in-draft']" },
  { slug: "meeting-summary-formatter", selector: "[data-testid='in-notes']" },
];

for (const { slug, selector } of draftInputs) {
  test(`${slug} retains a draft through two save and refresh cycles`, async ({ page }) => {
    await page.goto(`/writing/${slug}`);
    const input = page.locator(selector);
    for (const text of ["Decision: First draft stays saved.", "Decision: First draft stays saved. Action: Add the second draft."]) {
      await input.fill(text);
      await expect.poll(() => page.evaluate((value) =>
        Object.values(localStorage).some((item) => item.includes(value)), text)).toBe(true);
      await page.reload();
      await expect(input).toHaveValue(text);
    }
  });
}

test("reference-list-generator retains previous and new entries across refreshes", async ({ page }) => {
  await page.goto("/writing/reference-list-generator");
  const first = page.getByTestId("in-title-1");
  await first.fill("Saved First Reference");
  await page.reload();
  await expect(first).toHaveValue("Saved First Reference");
  await page.getByTestId("btn-add").click();
  const second = page.getByTestId("in-title-2");
  await second.fill("Saved Second Reference");
  await page.reload();
  await expect(first).toHaveValue("Saved First Reference");
  await expect(second).toHaveValue("Saved Second Reference");
});

test("client navigation removes AdSense on Writing 404s", async ({ page }) => {
  await page.route("https://pagead2.googlesyndication.com/**", (route) =>
    route.fulfill({ contentType: "application/javascript", body: "" }),
  );
  const verification = page.locator('script[src*="adsbygoogle"], meta[name="google-adsense-account"]');
  const validPath = "/writing/word-count-tool";
  await page.goto(validPath);
  try {
    await verification.waitFor({ state: "attached", timeout: 5000 });
  } catch {
    test.skip(true, "Run a build with NEXT_PUBLIC_ADSENSE_VERIFY=snippet to check script removal");
  }

  for (const path of [`/writing/${hiddenSlugs[0]}`, "/writing/visibility-test-missing-page"]) {
    await page.goto(validPath);
    await expect(verification).toHaveCount(1);
    await page.waitForFunction(() => Boolean(
      (window as Window & { next?: { router?: unknown } }).next?.router,
    ));
    await page.evaluate((destination) => {
      const next = (window as Window & { next?: { router?: { push: (path: string) => void } } }).next;
      next?.router?.push(destination);
    }, path);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { name: /404/ })).toBeVisible();
    await expect(verification).toHaveCount(0);
    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
  }
});
