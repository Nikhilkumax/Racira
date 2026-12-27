import { chromium } from "playwright";

const BASE = "http://127.0.0.1:3098";

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error" || /hydrat/i.test(m.text())) errs.push(m.text()); });
  p.on("pageerror", (e) => errs.push(e.message));

  // 1. Relative Luminance Calculator
  await p.goto(`${BASE}/colors/relative-luminance-calculator`, { waitUntil: "load" });
  await p.waitForTimeout(300);
  const lumInput = p.locator(".racira-page-container > .rounded-xl input.font-mono").first();
  await lumInput.fill("#FFFFFF");
  await p.waitForTimeout(100);
  const lumWhite = await p.locator(".racira-page-container > .rounded-xl").innerText();
  await lumInput.fill("#000000");
  await p.waitForTimeout(100);
  const lumBlack = await p.locator(".racira-page-container > .rounded-xl").innerText();
  await lumInput.fill("#FF0000");
  await p.waitForTimeout(100);
  const lumRed = await p.locator(".racira-page-container > .rounded-xl").innerText();

  // 2. Material UI Color Exporter
  await p.goto(`${BASE}/colors/material-ui-color-exporter`, { waitUntil: "load" });
  await p.waitForTimeout(300);
  await p.locator(".racira-page-container > .rounded-xl input.font-mono").first().fill("#FF0000");
  await p.waitForTimeout(100);
  const muiText = await p.locator(".racira-page-container > .rounded-xl").innerText();

  console.log(JSON.stringify({
    errs,
    lumWhiteOk: lumWhite.includes("1.0000"),
    lumBlackOk: lumBlack.includes("0.0000"),
    lumRedOk: lumRed.includes("0.2126") && lumRed.includes("5.25:1"),
    muiHasCreateTheme: muiText.includes("createTheme(") && muiText.includes("@mui/material/styles") && muiText.includes('main: "#FF0000"'),
  }, null, 2));
  await b.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
