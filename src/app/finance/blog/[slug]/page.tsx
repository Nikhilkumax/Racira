import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { AuthorAvatar } from "@/domains/finance/blog/author-avatar";
import { ShareCluster } from "@/domains/finance/blog/share-cluster";
import { ArticleToc } from "@/domains/finance/blog/article-toc";
import { RelatedToolsCard } from "@/domains/finance/blog/related-tools-card";
import { SourcesAccordion } from "@/domains/finance/blog/sources-accordion";
import { ArticleCard } from "@/domains/finance/blog/article-card";
import { getPostBySlug, getRelated } from "@/domains/finance/data/posts";
import { resolveExplicitDescription } from "@/domains/finance/lib/content-sanitizer";
import { stripHiddenDeveloperLinks } from "@/domains/developers/public-links";
import { renderMarkdownWithMeta } from "@/domains/finance/lib/markdown";
import { financeHref } from "@/domains/finance/site-config";
import type { PostWithRelations, Tag } from "@/types/finance/db";

// ISR: post pages re-render at most every 5 minutes so scheduled posts and shared navigation stay fresh.
export const revalidate = 300;

const SITE_ORIGIN = "https://racira.com";

const HERO_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSI5Ij48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iI2UyZjVmMCIvPjwvc3ZnPg==";

const NIKHIL_AUTHOR_CARD_BIO =
  "Nikhil Kumar founded Racira and edits Racira Finance. Each article starts with one question, uses primary sources and plain language, and is corrected publicly when it's wrong.";

function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function isOptimizableImageHost(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    const host = new URL(url).hostname;
    return host === "racira.com" || host.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  const description = resolveExplicitDescription(post.meta_description, post.excerpt);
  const title = post.meta_title || post.title;
  const canonicalPath = financeHref(`/blog/${slug}`);

  return {
    title,
    description,
    openGraph: {
      title: post.title,
      description,
      ...(post.cover_url ? { images: [post.cover_url] } : {}),
      url: canonicalPath,
      type: "article",
      ...(post.author ? { authors: [post.author.name] } : {}),
      publishedTime: post.published_at,
      modifiedTime: post.updated_at || post.published_at,
      ...(post.category ? { section: post.category.name } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      ...(post.cover_url ? { images: [post.cover_url] } : {}),
    },
    alternates: {
      canonical: canonicalPath,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post || post.status !== "published") return notFound();

  const related = await getRelated(post, 3);
  const { html, headings } = renderMarkdownWithMeta(post.content);

  const publishedDateLabel = formatLongDate(post.published_at);
  const updatedDateLabel = post.updated_at ? formatLongDate(post.updated_at) : null;
  const showUpdated = Boolean(updatedDateLabel && updatedDateLabel !== publishedDateLabel);
  const lastUpdatedLabel = updatedDateLabel || publishedDateLabel;

  const canonicalPath = financeHref(`/blog/${slug}`);
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const description = resolveExplicitDescription(post.meta_description, post.excerpt);
  const heroAlt = post.hero_alt || post.cover_image_alt || post.title;
  const hasCaption = Boolean(post.hero_caption || post.hero_credit);

  const authorCardBio = post.author
    ? post.author.slug === "nikhil-kumar"
      ? NIKHIL_AUTHOR_CARD_BIO
      : post.author.bio
    : "";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description,
    ...(post.cover_url ? { image: [post.cover_url] } : {}),
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    ...(post.author
      ? {
          author: {
            "@type": "Person",
            name: post.author.name,
            url: `${SITE_ORIGIN}${financeHref(`/authors/${post.author.slug}`)}`,
          },
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: "Racira Finance",
      url: `${SITE_ORIGIN}${financeHref("")}`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/racira-logo-icon.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    ...(post.category ? { articleSection: post.category.name } : {}),
    ...(post.tags.length > 0
      ? { keywords: post.tags.map((t: Tag) => t.name).join(", ") }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Blog",
        item: `${SITE_ORIGIN}${financeHref("/blog")}`,
      },
      ...(post.category
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: post.category.name,
              item: `${SITE_ORIGIN}${financeHref(`/category/${post.category.slug}`)}`,
            },
          ]
        : []),
    ],
  };

  const safeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />

      <article>
        {/* Hero section — gradient backdrop without any bottom rule crossing the image */}
        <header style={{ background: "var(--gradient-hero)" }}>
          <FinanceContainer className="pt-6 sm:pt-8 md:pt-10 xl:pt-14">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >
              <Link
                href={financeHref("/blog")}
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Blog
              </Link>
              {post.category && (
                <>
                  <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                    /
                  </span>
                  <Link
                    href={financeHref(`/category/${post.category.slug}`)}
                    className="rounded-sm text-emerald-700 transition-colors hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    {post.category.name}
                  </Link>
                </>
              )}
            </nav>

            {/* Single page H1 */}
            <h1
              className="mt-4 max-w-[1000px] text-balance font-display font-bold leading-[1.1] tracking-[-0.02em] text-slate-900 dark:text-slate-50 xl:mt-6"
              style={{ fontSize: "clamp(2rem, 1.4rem + 1.6vw, 3.5rem)" }}
            >
              {post.title}
            </h1>

            {/* Deck */}
            {post.excerpt && (
              <p className="article-deck mt-4 max-w-[760px] text-slate-700 dark:text-slate-300 xl:mt-5">
                {post.excerpt}
              </p>
            )}

            {/* Byline + share row */}
            <div className="mt-5 flex max-w-[960px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:mt-7">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                {post.author && (
                  <>
                    <Link
                      href={financeHref(`/authors/${post.author.slug}`)}
                      className="rounded-sm font-medium text-foreground underline-offset-4 hover:text-emerald-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:hover:text-emerald-400"
                    >
                      {post.author.name}
                    </Link>
                    <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                      ·
                    </span>
                  </>
                )}
                <time dateTime={post.published_at}>{publishedDateLabel}</time>
                {showUpdated && (
                  <>
                    <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                      ·
                    </span>
                    <span>Updated {updatedDateLabel}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{post.reading_time} min read</span>
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* TODO: Listen / TTS audio player slot */}
                <ShareCluster url={canonicalUrl} title={post.title} />
              </div>
            </div>

            {/* Hero image */}
            {post.cover_url && (
              <figure className="mt-6 max-w-[960px] md:mt-8">
                <div className="overflow-hidden rounded-xl bg-slate-100 ring-1 ring-black/5 dark:bg-slate-800 dark:ring-white/10">
                  <Image
                    src={post.cover_url}
                    alt={heroAlt}
                    width={2240}
                    height={1260}
                    priority
                    unoptimized={!isOptimizableImageHost(post.cover_url)}
                    sizes="(min-width:1024px) 960px, 100vw"
                    placeholder="blur"
                    blurDataURL={HERO_BLUR_DATA_URL}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                {hasCaption && (
                  <figcaption className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                    {post.hero_caption}
                    {post.hero_caption && post.hero_credit ? " " : ""}
                    {post.hero_credit && (
                      <span className="text-slate-500 dark:text-slate-500">
                        {post.hero_credit}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            )}
          </FinanceContainer>
        </header>

        {/* Main 2-column article layout */}
        <FinanceContainer className={related.length > 0 ? "pt-7 md:pt-10" : "pt-7 pb-20 md:pt-10"}>
          <div className="max-w-[1120px] lg:grid lg:grid-cols-[minmax(640px,1fr)_280px] lg:gap-10 xl:grid-cols-[720px_336px] xl:gap-16">
            {/* Article column (720px max) */}
            <div className="min-w-0 max-w-[720px]">
              {/* Optional Key Points box */}
              {post.key_points && post.key_points.length > 0 && (
                <section
                  aria-label="Key points"
                  className="mb-8 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Key points
                  </p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-800 marker:text-emerald-700 dark:text-slate-200 dark:marker:text-emerald-400">
                    {post.key_points.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Mobile collapsible TOC (< lg only) */}
              <ArticleToc headings={headings} variant="mobile" />

              {/* Article body prose */}
              <div
                className="article-prose"
                dangerouslySetInnerHTML={{ __html: stripHiddenDeveloperLinks(html) }}
              />

              {/* Mobile Related Racira tools (< lg only; desktop lives in sticky rail) */}
              {post.related_tools && post.related_tools.length > 0 && (
                <div className="mt-10 lg:hidden">
                  <RelatedToolsCard tools={post.related_tools} />
                </div>
              )}

              {/* End-of-article stack */}
              <div className="mt-8 md:mt-10">
                {/* 1. Sources & further reading (hidden when absent) */}
                {post.sources && post.sources.length > 0 && (
                  <div className="mb-8 md:mb-10">
                    <SourcesAccordion sources={post.sources} />
                  </div>
                )}

                {/* 2. Tags and share row */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-4 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.tags.length > 0 ? (
                      post.tags.map((t: Tag) => (
                        <Link
                          key={t.id}
                          href={financeHref(`/tag/${t.slug}`)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-700/50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300"
                        >
                          {t.name}
                        </Link>
                      ))
                    ) : post.category ? (
                      <Link
                        href={financeHref(`/category/${post.category.slug}`)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-700/50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:text-emerald-300"
                      >
                        {post.category.name}
                      </Link>
                    ) : null}
                  </div>
                  <ShareCluster url={canonicalUrl} title={post.title} />
                </div>

                {/* 3. Disclaimer line */}
                <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 dark:text-slate-400 md:mt-8">
                  <Link
                    href={financeHref("/disclaimer")}
                    className="rounded-sm underline underline-offset-[3px] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Educational content, not financial advice.
                  </Link>
                  <span aria-hidden="true">·</span>
                  <span>Last updated {lastUpdatedLabel}</span>
                  <span aria-hidden="true">·</span>
                  <Link
                    href={financeHref("/contact")}
                    className="rounded-sm underline underline-offset-[3px] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Report a correction
                  </Link>
                </p>

                {/* 4. Author block (compact, 720px column width) */}
                {post.author && (
                  <section
                    aria-label="About the author"
                    className="mt-6 max-w-[720px] border-t border-slate-200 pt-6 dark:border-slate-800 md:mt-8"
                  >
                    <div className="flex items-start gap-4">
                      <AuthorAvatar
                        name={post.author.name}
                        src={post.author.avatar_url}
                        size={48}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                          Written and edited by
                        </p>
                        <Link
                          href={financeHref("/about")}
                          className="mt-0.5 inline-block rounded-sm font-display text-base font-semibold text-foreground hover:text-emerald-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:hover:text-emerald-400"
                        >
                          {post.author.name}
                        </Link>
                        <p className="mt-1 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {authorCardBio}
                        </p>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            </div>

            {/* Sticky right rail (desktop lg+ only) */}
            <aside aria-label="Article sidebar" className="hidden lg:block">
              <div className="sticky top-24 space-y-6">
                <ArticleToc headings={headings} variant="sidebar" />
                <RelatedToolsCard tools={post.related_tools} />
              </div>
            </aside>
          </div>
        </FinanceContainer>

        {/* Keep Reading section (full container) */}
        {related.length > 0 && (
          <section aria-label="Keep reading" className="mt-16 pb-20">
            <FinanceContainer>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-[28px] font-bold tracking-tight text-foreground md:text-[30px]">
                  Keep reading
                </h2>
                <Link
                  href={financeHref("/blog")}
                  className="rounded-sm text-sm font-medium text-emerald-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:text-emerald-400"
                >
                  View all
                </Link>
              </div>
              <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
                {related.map((p: PostWithRelations) => (
                  <ArticleCard
                    key={p.id}
                    post={p}
                    variant="standard"
                    className="w-[280px] shrink-0 snap-start md:w-auto"
                  />
                ))}
              </div>
            </FinanceContainer>
          </section>
        )}
      </article>
    </PageShell>
  );
}
