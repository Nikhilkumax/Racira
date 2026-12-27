for (const slug of ["json-formatter", "source-map-decoder"]) {
  const r = await fetch(`http://localhost:3099/developers/${slug}`);
  const html = await r.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1];
  const metaDesc = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1]
    || html.match(/<meta[^>]+content="([^"]*)"[^>]+name="description"/i)?.[1];
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const seoStart = html.indexOf('<div class="seo-prose">');
  const seoSlice = seoStart >= 0 ? html.slice(seoStart, html.indexOf("</section>", seoStart)) : "";
  console.log(`\n=== ${slug} ===`);
  console.log("Title:", title);
  console.log("Meta:", metaDesc);
  console.log("H1:", h1);
  console.log("seo-prose len:", seoSlice.length);
  const headings = [...seoSlice.matchAll(/<(h[23])[^>]*>([\s\S]*?)<\/\1>/gi)].map(m => `${m[1].toUpperCase()}: ${m[2].replace(/<[^>]+>/g, "").trim()}`);
  console.log("Headings:", headings);
}
