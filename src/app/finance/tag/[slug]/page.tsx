import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { PostCard } from "@/domains/finance/blog/post-card";
import { listPosts } from "@/domains/finance/data/posts";
import { getTagBySlug } from "@/domains/finance/data/taxonomy";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import type { PostWithRelations } from "@/types/finance/db";

// ISR: 5-minute window; scheduled posts with this tag surface on re-render.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await getTagBySlug(slug);
  if (!t) return {};
  return {
    title: `#${t.name} — ${FINANCE_SITE.copyrightName}`,
    description: `Articles tagged ${t.name} on ${FINANCE_SITE.copyrightName}.`,
    openGraph: {
      title: `#${t.name} — ${FINANCE_SITE.copyrightName}`,
      url: `/finance/tag/${slug}`,
    },
    alternates: {
      canonical: `/finance/tag/${slug}`,
    },
  };
}

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return notFound();
  const posts = await listPosts({ status: "published", tagSlug: slug });

  return (
    <PageShell>
      <section className="border-b border-border/60" style={{ background: "var(--gradient-hero)" }}>
        <FinanceContainer className="py-14">
          <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">#{tag.name}</h1>
          <p className="mt-3 text-muted-foreground">{posts.length} article{posts.length === 1 ? "" : "s"}</p>
        </FinanceContainer>
      </section>
      <section className="py-12">
        <FinanceContainer>
          {posts.length === 0 ? (
            <p className="text-muted-foreground">No articles with this tag yet.</p>
          ) : (
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p: PostWithRelations) => <PostCard key={p.id} post={p} />)}
            </div>
          )}
        </FinanceContainer>
      </section>
    </PageShell>
  );
}
