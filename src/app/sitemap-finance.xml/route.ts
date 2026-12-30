import { listPosts } from "@/domains/finance/data/posts";
import { listVisibleCategories } from "@/domains/finance/data/taxonomy";
import { financeHref } from "@/domains/finance/site-config";

export const revalidate = 300;

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: "daily" | "weekly" | "monthly";
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = "https://racira.com";
  const [posts, visibleCategories] = await Promise.all([
    listPosts({ status: "published" }),
    listVisibleCategories(),
  ]);

  const entries = new Map<string, SitemapEntry>();

  const addEntry = (path: string, entry: Omit<SitemapEntry, "loc">) => {
    const loc = `${baseUrl}${path}`;
    if (!entries.has(loc)) {
      entries.set(loc, { loc, ...entry });
    }
  };

  // Public category hubs, including /finance, belong to sitemap-pages.xml.
  for (const path of ["/about", "/contact", "/privacy", "/terms", "/disclaimer", "/editorial-standards"]) {
    addEntry(financeHref(path), { changefreq: "monthly", priority: "0.5" });
  }

  addEntry(financeHref("/topics"), {
    changefreq: "weekly",
    priority: "0.7",
  });

  for (const cat of visibleCategories) {
    if (cat.slug) {
      addEntry(financeHref(`/topics/${cat.slug}`), {
        changefreq: "weekly",
        priority: "0.7",
      });
    }
  }

  for (const post of posts) {
    if (!post.slug) continue;
    const lastmod = post.updated_at || post.published_at || undefined;
    addEntry(financeHref(`/${post.slug}`), {
      lastmod,
      changefreq: "weekly",
      priority: "0.8",
    });

    if (post.category?.slug) {
      addEntry(financeHref(`/topics/${post.category.slug}`), {
        changefreq: "weekly",
        priority: "0.7",
      });
    }

    for (const tag of post.tags ?? []) {
      if (tag?.slug) {
        addEntry(financeHref(`/tag/${tag.slug}`), {
          changefreq: "weekly",
          priority: "0.6",
        });
      }
    }

    if (post.author?.slug) {
      addEntry(financeHref(`/authors/${post.author.slug}`), {
        changefreq: "monthly",
        priority: "0.6",
      });
    }
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

  for (const entry of entries.values()) {
    xml += `\n  <url>\n    <loc>${escapeXml(entry.loc)}</loc>`;
    if (entry.lastmod) {
      xml += `\n    <lastmod>${escapeXml(new Date(entry.lastmod).toISOString())}</lastmod>`;
    }
    xml += `\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
  }

  xml += `\n</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
