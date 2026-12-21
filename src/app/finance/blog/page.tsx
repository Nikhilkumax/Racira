import type { Metadata } from "next";
import { listPosts } from "@/domains/finance/data/posts";
import { listCategories } from "@/domains/finance/data/taxonomy";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { financeHref } from "@/domains/finance/site-config";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { BlogList } from "./blog-list";

// ISR replaces the Phase-5 force-dynamic: the published set is cached and
// re-rendered every 5 minutes, so newly published/scheduled posts surface
// automatically. No cron-based invalidation.
export const revalidate = 300;

export const metadata: Metadata = {
  title: `Blog — ${FINANCE_SITE.copyrightName}`,
  description: "All published articles, guides, and market analysis from Racira Finance.",
  openGraph: {
    title: `Blog — ${FINANCE_SITE.copyrightName}`,
    description: "All published articles, guides, and market analysis from Racira Finance.",
    url: financeHref("/blog"),
  },
  alternates: {
    canonical: financeHref("/blog"),
  },
};

export default async function BlogIndex() {
  const [posts, categories] = await Promise.all([
    listPosts({ status: "published" }),
    listCategories(),
  ]);
  return (
    <PageShell>
      <BlogList initialPosts={posts} categories={categories} />
    </PageShell>
  );
}
