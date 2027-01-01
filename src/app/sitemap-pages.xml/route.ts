import { publicCadCategories } from "@/domains/cad/registry";
import { PUBLIC_CATEGORY_SLUGS } from "@/lib/tools/publicCategories";

export async function GET() {
  const baseUrl = "https://racira.com";
  
  const trustPages = [
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms-of-service",
    "/disclaimer"
  ];

  const pages = [
    "",
    ...PUBLIC_CATEGORY_SLUGS.map(slug => `/${slug}`),
    ...publicCadCategories.map(({ key }) => `/cad/${key}`),
    "/cad/gdt",
    ...trustPages
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  pages.forEach(page => {
    xml += `
  <url>
    <loc>${baseUrl}${page}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>${page === "" ? "daily" : "weekly"}</changefreq>
    <priority>${page === "" ? "1.0" : "0.8"}</priority>
  </url>`;
  });

  xml += `
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
