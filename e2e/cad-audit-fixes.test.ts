import { test, expect } from "@playwright/test";

const BASE = "http://localhost:3002";

const ELEVEN_SLUGS = [
  "2d-cad-sketch-tool",
  "scale-bar-tool",
  "scale-paper-tool",
  "cad-grid-planner",
  "arc-length-calculator",
  "coordinate-input-tool",
  "tolerance-stack-up-analyzer",
  "true-position-calculator",
  "hole-and-slot-dimensioner",
  "parts-list-bom-builder",
  "drawing-title-block-generator",
];

test.describe("CAD 11-tool audit bug reproductions", () => {
  test.setTimeout(120_000);

  test("scale-bar-tool: SVG export has mm units matching viewBox, and <=0 manual row blocks all exports", async ({ page }) => {
    await page.goto(`${BASE}/cad/scale-bar-tool`, { waitUntil: "networkidle" });

    const [svgDl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "↓ SVG" }).click(),
    ]);
    const stream = await svgDl.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(Buffer.from(c));
    const svg = Buffer.concat(chunks).toString("utf8");
    expect(svg).toMatch(/width="[\d.]+mm"/);
    expect(svg).toMatch(/height="[\d.]+mm"/);

    await page.getByTestId("radio-stepMode-manual").click();
    const row0 = page.locator('[data-testid="step-row-0"] input[type="number"]');
    await row0.fill("-5");
    await expect(page.getByRole("button", { name: "↓ SVG" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "↓ PNG" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "↓ PDF" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "↓ DXF (CAD)" })).toBeDisabled();
  });

  test("scale-paper-tool: 8R has no Imp. Quarto label and duplicate-name pairs are both labeled by size", async ({ page }) => {
    await page.goto(`${BASE}/cad/scale-paper-tool`, { waitUntil: "networkidle" });
    await page.getByTestId("in-base").click();
    const listboxText = await page.getByRole("listbox").innerText();
    expect(listboxText).toContain("8R (8 × 10 in)");
    expect(listboxText).not.toContain("Imp. Quarto");
    expect(listboxText).toContain("Royal (20 × 25 in)");
    expect(listboxText).toContain("Royal (19 × 27.5 in)");
    expect(listboxText).toContain("Imperial (22 × 30 in)");
    expect(listboxText).toContain("Imperial (23 × 31 in)");
  });

  test("2d-cad-sketch-tool: circle at bottom is not clipped in exported SVG", async ({ page }) => {
    await page.goto(`${BASE}/cad/2d-cad-sketch-tool`, { waitUntil: "networkidle" });
    const canvas = page.locator("canvas");
    const box = await canvas.boundingBox();
    expect(box).toBeTruthy();
    await page.getByRole("button", { name: "Circle" }).click();
    // Center at (200, 300), drag to (200, 400) -> radius = 100px = 50mm -> bottom = 400px = 200mm
    await page.mouse.move(box!.x + 200, box!.y + 300);
    await page.mouse.down();
    await page.mouse.move(box!.x + 200, box!.y + 400);
    await page.mouse.up();

    const [svgDl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /SVG/i }).click(),
    ]);
    const stream = await svgDl.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(Buffer.from(c));
    const svg = Buffer.concat(chunks).toString("utf8");
    const hMatch = svg.match(/height="([\d.]+)mm"/);
    expect(hMatch).toBeTruthy();
    // Circle bottom is at (300 + 100) * 0.5 = 200mm, plus 4mm pad = 204mm
    expect(parseFloat(hMatch![1])).toBeGreaterThanOrEqual(200);
  });

  test("cad-grid-planner: caps rendered grid lines on extreme inputs and shows message", async ({ page }) => {
    await page.goto(`${BASE}/cad/cad-grid-planner`, { waitUntil: "networkidle" });
    await page.getByTestId("in-width").fill("10000");
    await page.getByTestId("in-height").fill("10000");
    await page.getByTestId("in-spacing").fill("1");
    await expect(page.getByTestId("grid-cap-note")).toBeVisible();
  });

  test("true-position-calculator: tolerance <= 0 shows error instead of PASS/FAIL", async ({ page }) => {
    await page.goto(`${BASE}/cad/true-position-calculator`, { waitUntil: "networkidle" });
    await page.getByTestId("in-tol").fill("-0.5");
    await expect(page.getByTestId("res-status")).toHaveText("—");
    await page.getByTestId("in-tol").fill("0");
    await expect(page.getByTestId("res-status")).toHaveText("—");
  });

  test("tolerance-stack-up-analyzer: rejects negative tolerances and handles all-zero cleanly", async ({ page }) => {
    await page.goto(`${BASE}/cad/tolerance-stack-up-analyzer`, { waitUntil: "networkidle" });
    await page.getByTestId("in-tol0").fill("-0.3");
    await expect(page.getByTestId("res-wc-spread")).toHaveText("—");
    await page.getByTestId("in-tol0").fill("0");
    await page.getByTestId("in-tol1").fill("0");
    await page.getByTestId("in-tol2").fill("0");
    await expect(page.getByTestId("res-saving")).toContainText("0%");
  });

  test("parts-list-bom-builder: rejects negative quantities", async ({ page }) => {
    await page.goto(`${BASE}/cad/parts-list-bom-builder`, { waitUntil: "networkidle" });
    await page.getByTestId("in-qty0").fill("-5");
    await expect(page.getByTestId("res-total")).toHaveText("—");
  });

  test("coordinate-input-tool: rejects negative polar radius", async ({ page }) => {
    await page.goto(`${BASE}/cad/coordinate-input-tool`, { waitUntil: "networkidle" });
    await page.getByTestId("in-mode").selectOption("polar");
    await page.getByTestId("in-r").fill("-50");
    await expect(page.getByTestId("res-x")).toHaveText("—");
  });

  test("all 11 tools have tool-specific OG/Twitter tags, single footer, and SEO H2/H3 in SSR HTML", async ({ page }) => {
    for (const slug of ELEVEN_SLUGS) {
      await page.goto(`${BASE}/cad/${slug}`, { waitUntil: "domcontentloaded" });
      const title = await page.title();
      const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
      const twTitle = await page.locator('meta[name="twitter:title"]').getAttribute("content");
      expect(ogTitle, `${slug} og:title`).toBe(title);
      expect(twTitle, `${slug} twitter:title`).toBe(title);
      expect(await page.locator("footer").count(), `${slug} footer count`).toBe(1);
      expect(await page.locator("h2").count(), `${slug} h2 count`).toBeGreaterThanOrEqual(5);
      expect(await page.locator("h3").count(), `${slug} h3 count`).toBeGreaterThanOrEqual(3);
    }
  });

  test("AdSenseVerification: no AdSense script on 404s or held-back tools when NEXT_PUBLIC_ADSENSE_VERIFY is enabled", async ({ page }) => {
    const verifyMode = process.env.NEXT_PUBLIC_ADSENSE_VERIFY;
    test.skip(verifyMode !== "snippet" && verifyMode !== "meta", "Run with NEXT_PUBLIC_ADSENSE_VERIFY=snippet");

    // 1. Live CAD tool should render verification tag
    await page.goto(`${BASE}/cad/scale-bar-tool`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    expect(await page.locator('[data-adsense-verify="true"]').count()).toBe(1);

    // 2. Soon / hidden CAD 404 pages, generic 404, and held-back calculator pages must NOT render AdSense tag or request adsbygoogle
    for (const route of [
      "/cad/floor-plan-drawer",
      "/cad/line-weight-manager",
      "/this-route-does-not-exist-404",
      "/calculator/0-60-mph-acceleration-estimator",
    ]) {
      const adRequests: string[] = [];
      const onReq = (req: import("@playwright/test").Request) => {
        if (req.url().includes("googlesyndication") || req.url().includes("adsbygoogle")) {
          adRequests.push(req.url());
        }
      };
      page.on("request", onReq);
      await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      page.off("request", onReq);
      expect(await page.locator('[data-adsense-verify="true"]').count(), `${route} adsense tag`).toBe(0);
      expect(adRequests, `${route} ad requests`).toEqual([]);
    }
  });

  test("scale-bar PNG has 384 DPI pHYs chunk (104 mm wide at 4x)", async ({ page }) => {
    await page.goto(`${BASE}/cad/scale-bar-tool`, { waitUntil: "networkidle" });
    const [dl] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "↓ PNG" }).click(),
    ]);
    const stream = await dl.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(Buffer.from(c));
    const buf = Buffer.concat(chunks);
    const w = buf.readUInt32BE(16);
    expect(buf.slice(37, 41).toString("ascii")).toBe("pHYs");
    const ppux = buf.readUInt32BE(41);
    const unit = buf.readUInt8(49);
    expect(unit).toBe(1);
    expect(ppux).toBe(Math.round(384 / 0.0254));
    expect((w / ppux) * 1000).toBeCloseTo(104, 0);
  });

  for (const dpr of [1, 2]) {
    test(`2d-cad-sketch PNG has pHYs chunk so 200 CSS px = 100 mm at DPR=${dpr}`, async ({ browser }) => {
      const ctx = await browser.newContext({ deviceScaleFactor: dpr, acceptDownloads: true });
      const page = await ctx.newPage();
      await page.goto(`${BASE}/cad/2d-cad-sketch-tool`, { waitUntil: "networkidle" });
      const canvas = page.locator("canvas");
      const box = await canvas.boundingBox();
      await page.mouse.move(box!.x + 100, box!.y + 100);
      await page.mouse.down();
      await page.mouse.move(box!.x + 300, box!.y + 100);
      await page.mouse.up();

      const [dl] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: /PNG/i }).click(),
      ]);
      const stream = await dl.createReadStream();
      const chunks: Buffer[] = [];
      for await (const c of stream) chunks.push(Buffer.from(c));
      const buf = Buffer.concat(chunks);
      expect(buf.slice(37, 41).toString("ascii")).toBe("pHYs");
      const ppux = buf.readUInt32BE(41);
      expect(ppux).toBe(2000 * dpr);
      expect(((200 * dpr) / ppux) * 1000).toBeCloseTo(100, 1);
      await ctx.close();
    });
  }

  test("/cad/gdt has twitter tags, footer with legal links, and is in sitemap-pages.xml", async ({ page, request }) => {
    await page.goto(`${BASE}/cad/gdt`, { waitUntil: "domcontentloaded" });
    const tw = await page.locator('meta[name="twitter:title"]').getAttribute("content");
    expect(tw).toContain("GD&T Symbol Library");
    expect(await page.locator("footer").count()).toBe(1);
    expect(await page.locator('a[href="/privacy-policy"]').count()).toBeGreaterThan(0);
    const sm = await (await request.get(`${BASE}/sitemap-pages.xml`)).text();
    expect(sm).toContain("https://racira.com/cad/gdt");
  });

  test("4 subcategory pages each have unique 150-250 word intro", async ({ page }) => {
    const subs = [
      "/cad/2d-drafting",
      "/cad/measurement-and-geometry",
      "/cad/cnc-and-fabrication",
      "/cad/cad-utilities",
    ];
    for (const s of subs) {
      await page.goto(`${BASE}${s}`, { waitUntil: "domcontentloaded" });
      const intro = await page.getByTestId("subcategory-intro").innerText();
      const words = intro.trim().split(/\s+/).filter(Boolean).length;
      expect(words, `${s} intro words`).toBeGreaterThanOrEqual(150);
      expect(words, `${s} intro words`).toBeLessThanOrEqual(250);
    }
  });
});
