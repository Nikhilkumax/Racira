import Link from "next/link";
import { notFound } from "next/navigation";
import { Twitter, Linkedin } from "lucide-react";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { PostCard } from "@/domains/finance/blog/post-card";
import { AuthorAvatar } from "@/domains/finance/blog/author-avatar";
import { listPosts } from "@/domains/finance/data/posts";
import { getAuthorBySlug } from "@/domains/finance/data/taxonomy";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import type { PostWithRelations } from "@/types/finance/db";

// ISR: 5-minute window so shared navigation refreshes when scheduled posts become due.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getAuthorBySlug(slug);
  if (!a) return {};
  return {
    title: `${a.name} — ${FINANCE_SITE.copyrightName}`,
    description: a.bio,
    openGraph: {
      title: `${a.name} — ${FINANCE_SITE.copyrightName}`,
      description: a.bio,
      ...(a.avatar_url ? { images: [a.avatar_url] } : {}),
      url: `/finance/authors/${slug}`,
    },
    alternates: {
      canonical: `/finance/authors/${slug}`,
    },
  };
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return notFound();
  const posts = await listPosts({ status: "published", authorSlug: slug });

  return (
    <PageShell>
      <section className="border-b border-border/60" style={{ background: "var(--gradient-hero)" }}>
        <FinanceContainer className="flex flex-col items-center gap-6 py-16 text-center">
          <AuthorAvatar name={author.name} src={author.avatar_url} size={96} />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-primary">{author.role}</div>
            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-5xl">{author.name}</h1>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{author.bio}</p>
          </div>
          <div className="flex gap-3">
            {author.twitter && <a href={`https://twitter.com/${author.twitter}`} className="text-muted-foreground hover:text-primary"><Twitter className="h-4 w-4" /></a>}
            {author.linkedin && <a href={`https://linkedin.com/in/${author.linkedin}`} className="text-muted-foreground hover:text-primary"><Linkedin className="h-4 w-4" /></a>}
          </div>
        </FinanceContainer>
      </section>
      <section className="py-12">
        <FinanceContainer>
          <h2 className="mb-8 font-display text-2xl font-semibold tracking-tight">Articles by {author.name.split(" ")[0]}</h2>
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p: PostWithRelations) => <PostCard key={p.id} post={p} />)}
          </div>
        </FinanceContainer>
      </section>
    </PageShell>
  );
}
