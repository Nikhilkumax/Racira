import { Metadata } from "next";
import Link from "next/link";
import { site as FINANCE_SITE } from "@/domains/finance/site";
import { PageShell } from "@/domains/finance/blog/page-shell";
import { FinanceContainer } from "@/domains/finance/blog/finance-container";
import { AuthorAvatar } from "@/domains/finance/blog/author-avatar";
import { listAuthors } from "@/domains/finance/data/taxonomy";
import { financeHref } from "@/domains/finance/site-config";

export const revalidate = 300;

export const metadata: Metadata = {
  title: `About — ${FINANCE_SITE.copyrightName}`,
  description: FINANCE_SITE.description,
  openGraph: {
    title: `About — ${FINANCE_SITE.copyrightName}`,
    description: "Racira Finance publishes long-form analysis on money, markets, and the economy.",
    url: "/finance/about",
  },
  alternates: {
    canonical: "/finance/about",
  },
};

export default async function About() {
  const authors = await listAuthors();
  return (
    <PageShell>
      <section className="border-b border-border/60" style={{ background: "var(--gradient-hero)" }}>
        <FinanceContainer className="py-20">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">About</div>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">Slow ideas about money.</h1>
          <p className="mt-5 text-lg text-muted-foreground">
            We started Racira because finance writing had two modes: shouty and incomprehensible. We thought there was room for a third — patient, evidence-driven, and respectful of the reader's time.
          </p>
        </FinanceContainer>
      </section>

      <section className="py-16">
        <FinanceContainer>
          <div className="prose-article">
            <h2>What we publish</h2>
            <p>Long-form analysis on investing, personal finance, markets, and the economy. We don't chase headlines. We try to write things that age well.</p>
            <h2>Our standards</h2>
            <ul>
              <li>Advertising never influences our coverage. Any sponsored or affiliate content is clearly labelled.</li>
              <li>Sources cited. Models shown. Mistakes corrected in public.</li>
              <li>Plain language. If we can't explain it clearly, we don't understand it well enough.</li>
            </ul>
            <p>
              <Link href={financeHref("/editorial-standards")} className="text-primary hover:underline">
                Read our full editorial standards
              </Link>
            </p>
          </div>
        </FinanceContainer>
      </section>

      {authors.length > 0 && (
        <section className="pb-20">
          <FinanceContainer>
            <h2 className="mb-8 font-display text-2xl font-semibold tracking-tight md:text-3xl">The team</h2>
            <div className="grid gap-8 md:grid-cols-3">
              {authors.map((a) => (
                <div key={a.id} className="rounded-2xl border border-border/60 bg-card p-6">
                  <AuthorAvatar name={a.name} src={a.avatar_url} size={64} />
                  <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">{a.role}</div>
                  <h3 className="mt-1 font-display text-xl font-semibold">{a.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{a.bio}</p>
                </div>
              ))}
            </div>
          </FinanceContainer>
        </section>
      )}
    </PageShell>
  );
}
