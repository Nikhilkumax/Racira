import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3098";

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error" || /hydrat/i.test(m.text())) errs.push(m.text()); });
  p.on("pageerror", (e) => errs.push(e.message));

  // 1. Webcam Color Picker (test denied permission handling)
  await p.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        getUserMedia: async () => {
          const e = new Error("Permission denied");
          e.name = "NotAllowedError";
          throw e;
        },
      },
      configurable: true,
    });
  });
  await p.goto(`${BASE}/colors/webcam-color-picker`, { waitUntil: "load" });
  await p.waitForTimeout(200);
  await p.getByRole("button", { name: "Start Camera" }).click();
  await p.waitForTimeout(150);
  const camErr = await p.locator("p[role=alert]").innerText();

  // 2. Ishihara Test (complete all 6 plates)
  await p.goto(`${BASE}/colors/color-blindness-test-ishihara`, { waitUntil: "load" });
  await p.waitForTimeout(300);
  const noticeText = await p.locator(".racira-page-container > .rounded-xl").innerText();
  const hasCanvas = (await p.locator(".racira-page-container > .rounded-xl canvas").count()) > 0;
  for (const ans of ["12", "8", "29", "5", "74", "6"]) {
    await p.locator("#ishihara-input").fill(ans);
    await p.getByRole("button", { name: "Submit" }).click();
    await p.waitForTimeout(100);
  }
  const resultsText = await p.locator(".racira-page-container > .rounded-xl").innerText();

  console.log(JSON.stringify({
    errs,
    camErr,
    hasMedicalNotice: /not a medical diagnosis/i.test(noticeText),
    hasCanvas,
    score6of6: resultsText.includes("Score: 6 / 6"),
  }, null, 2));
  await b.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
