import { expect, test } from "@playwright/test";
import { COLORS_HOLD_SLUGS } from "../src/domains/colors/hold";
import { COLORS_ALLOWLIST } from "../src/domains/colors/allowlist";

test("Webcam Picker samples a local browser stream and stops the camera", async ({ page }) => {
  await page.addInitScript(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d")!;
    const draw = () => {
      context.fillStyle = "#ff0000";
      context.fillRect(0, 0, 32, 32);
    };
    draw();
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      configurable: true,
      value: async ({ audio }: MediaStreamConstraints) => {
        if (audio !== false) throw new Error("Camera picker requested audio");
        const stream = canvas.captureStream(15);
        const track = stream.getVideoTracks()[0];
        Object.assign(window, { colorRecoveryTrack: track });
        requestAnimationFrame(draw);
        return stream;
      },
    });
  });
  await page.goto("/colors/webcam-color-picker");
  await page.getByRole("button", { name: "Start Camera" }).click();
  await expect(page.getByRole("button", { name: "Capture Snapshot" })).toBeEnabled();
  await page.getByRole("button", { name: "Capture Snapshot" }).click();
  await page.locator("canvas:visible").click();
  await expect(page.getByText(/^#ff0000$/i)).toBeVisible();
  await page.getByRole("button", { name: "Stop Camera" }).click();
  await expect.poll(() => page.evaluate(() =>
    (window as unknown as { colorRecoveryTrack: MediaStreamTrack }).colorRecoveryTrack.readyState,
  )).toBe("ended");
});

test("Webcam Picker reports refused browser permission", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      configurable: true,
      value: async () => { throw new DOMException("Denied", "NotAllowedError"); },
    });
  });
  await page.goto("/colors/webcam-color-picker");
  await page.getByRole("button", { name: "Start Camera" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Camera permission was denied");
});

test("Ishihara demo draws six plates, scores known answers and resets", async ({ page }) => {
  await page.goto("/colors/color-blindness-test-ishihara");
  await expect(page.getByText("not a medical diagnosis", { exact: true })).toBeVisible();
  await expect.poll(() => page.locator("canvas").evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    return canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data.some(value => value > 0);
  })).toBe(true);
  const input = page.getByLabel("What number do you see?");
  for (const answer of ["12", "8", "29", "5", "74", "6"]) {
    await input.fill(answer);
    await page.getByRole("button", { name: "Submit" }).click();
  }
  await expect(page.getByText("Score: 6 / 6")).toBeVisible();
  await page.getByRole("button", { name: "Retake Test" }).click();
  await expect(input).toHaveValue("");
});

test("Relative Luminance calculates red luminance and its anchor contrasts", async ({ page }) => {
  await page.goto("/colors/relative-luminance-calculator");
  await page.locator("main input.font-mono").first().fill("#FF0000");
  await expect(page.getByText("0.2126", { exact: true })).toBeVisible();
  await expect(page.getByText("4.00:1", { exact: true })).toBeVisible();
  await expect(page.getByText("5.25:1", { exact: true })).toBeVisible();
});

test("Material UI Exporter generates the expected primary theme tokens", async ({ page }) => {
  await page.goto("/colors/material-ui-color-exporter");
  await page.locator("main input.font-mono").first().fill("#FF0000");
  const code = page.locator("main pre").first();
  await expect(code).toContainText('import { createTheme } from "@mui/material/styles"');
  for (const [name, value] of Object.entries({
    main: "#FF0000", light: "#FF5745", dark: "#CA0000", contrastText: "#000000",
  })) {
    await expect(code).toContainText(`${name}: "${value}"`);
  }
});

test("the converter accepts eight-digit alpha while the contrast checker keeps RGB-only validation", async ({ page }) => {
  await page.goto("/colors/color-format-converter");
  const input = page.locator("main input.font-mono").first();
  await input.fill("#FF000080");
  await expect(page.getByText("rgba(255, 0, 0, 0.5)", { exact: true })).toBeVisible();
  await expect(page.getByText("oklch(0.628 0.2577 29.2 / 0.502)", { exact: true })).toBeVisible();
  await input.clear();
  await expect(page.locator("main").getByRole("alert")).toContainText("Enter a hex color");
  await page.goto("/colors/contrast-checker");
  await input.fill("#FF000080");
  await expect(page.locator("main").getByRole("alert")).toContainText("use 3 or 6-digit HEX");
});

test("the 21 held Colors pages stay public with no ad verification", async ({ request, page }) => {
  const allowed = new Set(COLORS_ALLOWLIST);
  expect(COLORS_HOLD_SLUGS.size).toBe(21);
  for (const slug of COLORS_HOLD_SLUGS) {
    expect(allowed.has(slug), slug).toBe(true);
    const response = await request.get(`/colors/${slug}`, { maxRedirects: 0 });
    expect(response.status(), slug).toBe(200);
    const html = await response.text();
    expect(html).toContain('data-no-ads="true"');
    expect(html).not.toMatch(/<script[^>]+src="[^"]*adsbygoogle|<meta[^>]+name="google-adsense-account"/);
  }
  await page.route("https://pagead2.googlesyndication.com/**", route =>
    route.fulfill({ contentType: "application/javascript", body: "" }),
  );
  await page.goto("/colors/color-format-converter");
  const verification = page.locator('script[src*="adsbygoogle"], meta[name="google-adsense-account"]');
  if (["meta", "snippet"].includes(process.env.NEXT_PUBLIC_ADSENSE_VERIFY ?? "")) {
    await expect(verification).toHaveCount(1);
  }
  await page.waitForFunction(() => Boolean(
    (window as Window & { next?: { router?: unknown } }).next?.router,
  ));
  await page.evaluate(() => {
    const next = (window as Window & { next?: { router?: { push: (path: string) => void } } }).next;
    Object.assign(window, { colorRecoveryPreviousPage: true });
    next?.router?.push("/colors/tailwind-color-reference");
  });
  await expect(page.getByRole("heading", { name: "Tailwind Color Reference", exact: true })).toBeVisible();
  await expect(verification).toHaveCount(0);
  if (process.env.NEXT_PUBLIC_ADSENSE_VERIFY === "snippet") {
    await page.waitForFunction(() => !("colorRecoveryPreviousPage" in window));
  }
});
