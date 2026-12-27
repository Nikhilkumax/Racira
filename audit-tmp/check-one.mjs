import { chromium } from "playwright";

const b = await chromium.launch();
const p = await b.newPage();
p.on("pageerror", (e) => console.log("PAGEERROR:", e.message));

for (const slug of ["color-picker", "color-format-converter", "css-hsl-color-generator"]) {
  await p.goto(`http://127.0.0.1:3099/colors/${slug}`, { waitUntil: "load" });
  await p.waitForTimeout(300);
  const info = await p.evaluate(() => ({
    title: document.title,
    desc: document.querySelector('meta[name="description"]')?.getAttribute("content"),
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    seoCount: document.querySelectorAll('[data-seo-content="tool"]').length,
    seoWidth: document.querySelector('[data-seo-content="tool"]')?.getBoundingClientRect().width,
    cardWidth: document.querySelector('.racira-page-container > .rounded-xl')?.getBoundingClientRect().width,
    seoBorder: (() => {
      const el = document.querySelector('[data-seo-content="tool"]');
      if (!el) return null;
      const cs = getComputedStyle(el);
      return `${cs.borderTopWidth} ${cs.borderRightWidth} ${cs.borderBottomWidth} ${cs.borderLeftWidth}`;
    })(),
  }));
  console.log(slug, JSON.stringify(info));
}
await b.close();
