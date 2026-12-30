import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { listVisibleCategories } from "@/domains/finance/data/taxonomy";
import { groupVisibleCategories } from "@/domains/finance/data/category-nav";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { financeHref } from "@/domains/finance/site-config";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `Topics — ${FINANCE_SITE.copyrightName}`,
  description:
    "Browse all Racira Finance coverage areas by topic, from markets and investing to personal finance and fintech.",
  openGraph: {
    title: `Topics — ${FINANCE_SITE.copyrightName}`,
    description:
      "Browse all Racira Finance coverage areas by topic, from markets and investing to personal finance and fintech.",
    url: financeHref("/topics"),
  },
  alternates: {
    canonical: financeHref("/topics"),
  },
};

export default async function TopicsPage() {
  const categories = await listVisibleCategories();
  const groups = groupVisibleCategories(categories);

  return (
    <PageShell advertisingPath={categories.length > 0 ? financeHref("/topics") : undefined}>
      <section
        className="border-b border-border/60"
        style={{ background: "var(--gradient-hero)" }}
      >
        <FinanceContainer className="py-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            Directory
          </div>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            All topics
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Explore our published coverage across markets, household money, and
            the broader economy.
          </p>
        </FinanceContainer>
      </section>

      <section className="py-12">
        <FinanceContainer>
          {groups.length === 0 ? (
            <div className="rounded-xl border border-border/60 bg-card p-8">
              <p className="text-muted-foreground">
                No published topics are available yet.
              </p>
              <Link
                href={financeHref("")}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                <span>Browse articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-12">
              {groups.map((group) => (
                <div key={group.label}>
                  <h2 className="mb-5 font-display text-2xl font-semibold tracking-tight">
                    {group.label}
                  </h2>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {group.categories.map((c) => (
                      <Link
                        key={c.id}
                        href={financeHref(`/topics/${c.slug}`)}
                        className="group flex flex-col justify-between rounded-xl border border-border/60 bg-card p-6 transition-colors hover:border-emerald-700/50 dark:hover:border-emerald-400/50"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="font-display text-xl font-semibold tracking-tight text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                              {c.name}
                            </h3>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:group-hover:text-emerald-400"
                              aria-hidden="true"
                            />
                          </div>
                          {c.description && (
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                              {c.description}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </FinanceContainer>
      </section>
    </PageShell>
  );
}
