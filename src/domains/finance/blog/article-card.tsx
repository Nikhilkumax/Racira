import Image from "next/image";
import Link from "next/link";
import { financeHref } from "@/domains/finance/site-config";
import { cn } from "@/lib/utils";
import type { PostWithRelations } from "@/types/finance/db";

export type ArticleCardVariant = "standard" | "featured" | "compact";

function formatCardDate(d: string): string {
  return new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isOptimizableHost(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    const host = new URL(url).hostname;
    return host === "racira.com" || host.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ArticleCard({
  post,
  variant = "standard",
  className,
}: {
  post: PostWithRelations;
  variant?: ArticleCardVariant;
  className?: string;
}) {
  const href = financeHref(`/blog/${post.slug}`);
  const alt = post.hero_alt || post.cover_image_alt || post.title;
  const dateLabel = formatCardDate(post.published_at);

  if (variant === "compact") {
    return (
      <article className={className}>
        <Link href={href} className={cn("group block rounded-xl py-2", FOCUS_RING)}>
          <div className="flex items-center justify-between gap-2 text-xs">
            {post.category && (
              <span className="font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {post.category.name}
              </span>
            )}
            <time dateTime={post.published_at} className="text-slate-600 dark:text-slate-400">
              {dateLabel}
            </time>
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-base font-semibold leading-snug tracking-tight text-foreground group-hover:underline decoration-2 underline-offset-4">
            {post.title}
          </h3>
        </Link>
      </article>
    );
  }

  if (variant === "featured") {
    return (
      <article className={className}>
        <Link
          href={href}
          className={cn(
            "group grid gap-6 overflow-hidden rounded-xl border border-slate-200 bg-card transition-colors hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 md:grid-cols-2",
            FOCUS_RING,
          )}
        >
          {post.cover_url && (
            <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800 md:aspect-auto md:min-h-[280px]">
              <Image
                src={post.cover_url}
                alt={alt}
                fill
                unoptimized={!isOptimizableHost(post.cover_url)}
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
          )}
          <div className="flex flex-col justify-center p-6 md:p-8">
            <div className="flex items-center justify-between gap-3 text-xs">
              {post.category && (
                <span className="font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {post.category.name}
                </span>
              )}
              <time dateTime={post.published_at} className="text-slate-600 dark:text-slate-400">
                {dateLabel}
              </time>
            </div>
            <h3 className="mt-3 line-clamp-3 font-display text-2xl font-semibold leading-tight tracking-tight text-foreground group-hover:underline decoration-2 underline-offset-4 md:text-3xl">
              {post.title}
            </h3>
            {post.excerpt && (
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {post.excerpt}
              </p>
            )}
          </div>
        </Link>
      </article>
    );
  }

  // Standard variant (Keep reading, blog index, category grids)
  return (
    <article className={className}>
      <Link href={href} className={cn("group block rounded-xl", FOCUS_RING)}>
        {post.cover_url && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100 ring-1 ring-black/5 dark:bg-slate-800 dark:ring-white/10">
            <Image
              src={post.cover_url}
              alt={alt}
              fill
              unoptimized={!isOptimizableHost(post.cover_url)}
              sizes="(min-width: 768px) 360px, 85vw"
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </div>
        )}
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {post.category && (
            <span className="font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {post.category.name}
            </span>
          )}
          <time dateTime={post.published_at} className="text-slate-600 dark:text-slate-400">
            {dateLabel}
          </time>
        </div>
        <h3 className="mt-2 line-clamp-3 text-xl font-semibold leading-snug tracking-tight text-foreground group-hover:underline decoration-2 underline-offset-4">
          {post.title}
        </h3>
      </Link>
    </article>
  );
}
