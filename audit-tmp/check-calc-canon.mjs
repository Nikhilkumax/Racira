const r = await fetch("http://127.0.0.1:3099/calculator/contrast-ratio-calculator");
const t = await r.text();
const m = t.match(/<link rel="canonical" href="([^"]+)"/);
const sm = await (await fetch("http://127.0.0.1:3099/sitemaps/calculators/technology/1")).text();
console.log({
  status: r.status,
  canonical: m ? m[1] : null,
  inCalculatorSitemap: sm.includes("contrast-ratio-calculator"),
});
