import Link from "next/link";
import { ArrowRight, Clock, TrendingUp } from "lucide-react";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { PostCard } from "@/domains/finance/blog/post-card";
import { AuthorAvatar } from "@/domains/finance/blog/author-avatar";

import { Button } from "@/components/ui/button";
import { listPosts, getFeaturedPost } from "@/domains/finance/data/posts";
import { listVisibleCategories } from "@/domains/finance/data/taxonomy";
import { sortCategoriesFeaturedFirst } from "@/domains/finance/data/category-nav";
import { financeHref } from "@/domains/finance/site-config";

// ISR: scheduled posts surface on their own as this window lapses —
// the published_at filter is evaluated at re-render time. No cron.
export const revalidate = 300;

export const metadata = {
  title: FINANCE_SITE.title,
  description: "Long-form analysis on investing, personal finance, markets, and the economy. Written by former practitioners.",
  openGraph: {
    title: FINANCE_SITE.title,
    description: "Long-form analysis on investing, personal finance, markets, and the economy.",
    url: "/finance",
  },
  alternates: {
    canonical: "/finance",
  },
};

export default async function Index() {
  const featured = await getFeaturedPost();
  const latest = (await listPosts({ status: "published" })).filter((p) => p.id !== featured?.id).slice(0, 6);
  const pillCats = sortCategoriesFeaturedFirst(await listVisibleCategories()).slice(0, 6);

  return (
    <PageShell advertisingPath={featured || latest.length > 0 ? financeHref("") : undefined}>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <FinanceContainer className="py-20 lg:py-28">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <TrendingUp className="h-3.5 w-3.5" /> The week in finance
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Slow ideas about money,<br />
            <span className="text-primary">in a fast market.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Racira publishes long-form, evidence-driven writing on investing, the economy, and personal finance — for readers who'd rather understand than react.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/finance">
              <Button size="lg" className="font-medium">
                Read the latest <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href={financeHref("/editorial-standards")}>
              <Button size="lg" variant="outline" className="font-medium">Our standards</Button>
            </Link>
          </div>
        </FinanceContainer>
      </section>

      {/* Featured article */}
      {featured && (
        <section className="py-16">
          <FinanceContainer>
            <div className="mb-8 flex items-end justify-between">
              <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">Featured</h2>
              <Link href="/finance" className="text-sm font-medium text-primary hover:underline">All articles →</Link>
            </div>
            <Link
              href={`/finance/${featured.slug}`}
              className="group grid gap-8 overflow-hidden rounded-2xl border border-border/60 bg-card md:grid-cols-2"
            >
              {featured.cover_url && (
                <div className="aspect-[4/3] overflow-hidden md:aspect-auto">
                  <img src={featured.cover_url} alt={featured.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
              )}
              <div className="flex flex-col justify-center p-6 md:p-10">
                {featured.category && (
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                    {featured.category.name}
                  </div>
                )}
                <h3 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
                  {featured.title}
                </h3>
                <p className="mt-4 text-muted-foreground">{featured.excerpt}</p>
                <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
                  {featured.author && (
                    <>
                      <AuthorAvatar name={featured.author.name} src={featured.author.avatar_url} size={32} />
                      <span className="font-medium text-foreground">{featured.author.name}</span>
                      <span>·</span>
                    </>
                  )}
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {featured.reading_time} min</span>
                </div>
              </div>
            </Link>
          </FinanceContainer>
        </section>
      )}

      {/* Categories strip */}
      {pillCats.length > 0 && (
        <section className={latest.length > 0 ? undefined : "pb-10"}>
          <FinanceContainer>
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
              {pillCats.map((c) => (
                <Link
                  key={c.id}
                  href={financeHref(`/topics/${c.slug}`)}
                  className="shrink-0 whitespace-nowrap rounded-full border border-border/60 bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {c.name}
                </Link>
              ))}
              <Link
                href={financeHref("/topics")}
                className="shrink-0 whitespace-nowrap rounded-full border border-emerald-700/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:border-emerald-700 hover:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-400 dark:hover:border-emerald-400"
              >
                All topics →
              </Link>
            </div>
          </FinanceContainer>
        </section>
      )}

      {/* Latest */}
      {latest.length > 0 && (
        <section className="py-16">
          <FinanceContainer>
            <h2 className="mb-8 font-display text-2xl font-semibold tracking-tight md:text-3xl">Latest</h2>
            <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
              {latest.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          </FinanceContainer>
        </section>
      )}

    </PageShell>
  );
}
