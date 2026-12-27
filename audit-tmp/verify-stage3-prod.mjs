import { chromium } from "playwright";
import fs from "fs";

const BASE = "http://127.0.0.1:3099";

const REDIRECTS_12 = {
  "wcag-21-aa-checker": "/colors/contrast-checker",
  "wcag-21-aaa-checker": "/colors/contrast-checker",
  "large-text-contrast-checker": "/colors/contrast-checker",
  "contrast-ratio-calculator": "/colors/contrast-checker",
  "deuteranopia-simulator": "/colors/color-blindness-simulator",
  "protanopia-simulator": "/colors/color-blindness-simulator",
  "tritanopia-simulator": "/colors/color-blindness-simulator",
  "deuteranomaly-simulator": "/colors/color-blindness-simulator",
  "protanomaly-simulator": "/colors/color-blindness-simulator",
  "achromatopsia-simulator": "/colors/color-blindness-simulator",
  "color-blindness-test": "/colors/color-blindness-test-ishihara",
  "nearest-named-color-finder": "/colors/color-name-lookup",
};

async function main() {
  // 1. All 12 redirects
  const redirectChecks = [];
  for (const [from, to] of Object.entries(REDIRECTS_12)) {
    const r = await fetch(`${BASE}/colors/${from}`, { redirect: "manual" });
    redirectChecks.push({
      from: `/colors/${from}`,
      status: r.status,
      location: r.headers.get("location"),
      ok: r.status === 307 && (r.headers.get("location") || "").endsWith(to),
    });
  }

  // 2. Fake camera stream test on webcam-color-picker (start, pick, stop)
  const b = await chromium.launch({
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
  });
  const ctx = await b.newContext({ permissions: ["camera"] });
  const p = await ctx.newPage();
  const camErrors = [];
  p.on("pageerror", (e) => camErrors.push(e.message));
  await p.goto(`${BASE}/colors/webcam-color-picker`, { waitUntil: "load" });
  await p.waitForTimeout(200);
  await p.getByRole("button", { name: "Start Camera" }).click();
  await p.waitForTimeout(600);
  const stopVisible = await p.getByRole("button", { name: "Stop Camera" }).isVisible();
  let pickedHex = null;
  if (stopVisible) {
    await p.getByRole("button", { name: "Capture Snapshot" }).click();
    await p.waitForTimeout(200);
    const canvas = p.locator("canvas").first();
    const box = await canvas.boundingBox();
    if (box) {
      await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await p.waitForTimeout(150);
      pickedHex = (await p.locator(".racira-page-container > .rounded-xl").innerText()).match(/#[0-9A-F]{6}/i)?.[0] || null;
    }
    await p.getByRole("button", { name: "Stop Camera" }).click();
    await p.waitForTimeout(150);
  }
  const stoppedCleanly = await p.getByRole("button", { name: "Start Camera" }).isVisible();
  await b.close();

  const result = {
    redirectsCount: redirectChecks.length,
    all12RedirectsOk: redirectChecks.every((x) => x.ok),
    redirectChecks,
    webcamFakeStream: { stopVisible, pickedHex, stoppedCleanly, camErrors },
  };
  fs.writeFileSync("audit-tmp/stage3-prod-verify.json", JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
