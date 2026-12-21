import Link from "next/link";
import type { ReactNode } from "react";
import { PageShell } from "./page-shell";
import { FinanceContainer } from "./finance-container";
import { FINANCE_CONTACT_EMAIL } from "@/domains/finance/site-config";

export type Block = string | { list: string[] };

export interface LegalSection {
  heading: string;
  body?: Block[];
}

export interface LegalPageProps {
  title: string;
  updated: string;
  summary?: string;
  highlight?: { title: string; body: string };
  sections: LegalSection[];
  contactNote?: boolean;
}

/**
 * Parses simple [label](href) tokens inside plain text into safe React nodes.
 * href starting with "/" renders next/link <Link>
 * href starting with "mailto:" renders <a>
 * anything else is rendered as plain text (label)
 */
function renderInlineTokens(text: string): ReactNode {
  const tokenRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const href = match[2];
    const key = `link-${match.index}`;

    if (href.startsWith("/")) {
      nodes.push(
        <Link
          key={key}
          href={href}
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          {label}
        </Link>
      );
    } else if (href.startsWith("mailto:")) {
      nodes.push(
        <a
          key={key}
          href={href}
          className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
        >
          {label}
        </a>
      );
    } else {
      nodes.push(label);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  if (nodes.length === 0) return text;
  if (nodes.length === 1) return nodes[0];
  return <>{nodes}</>;
}

function slugify(heading: string, seen: Set<string>): string {
  const base = heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  let slug = base || "section";
  let count = 2;
  while (seen.has(slug)) {
    slug = `${base}-${count}`;
    count++;
  }
  seen.add(slug);
  return slug;
}

export function LegalPage({
  title,
  updated,
  summary,
  highlight,
  sections,
  contactNote = true,
}: LegalPageProps) {
  const seenSlugs = new Set<string>();
  const sectionsWithSlugs = sections.map((s, index) => ({
    ...s,
    slug: slugify(s.heading, seenSlugs),
    num: String(index + 1).padStart(2, "0"),
  }));

  return (
    <PageShell>
      {/* Hero section */}
      <section
        className="border-b border-border/60"
        style={{ background: "var(--gradient-hero)" }}
      >
        <FinanceContainer className="py-16 lg:py-20">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            Legal
          </div>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {title}
          </h1>
          <div className="mt-4">
            <span className="inline-flex items-center rounded-full border border-border/60 bg-muted/30 px-3 py-1 text-xs text-muted-foreground">
              Last updated: {updated}
            </span>
          </div>
          {summary && (
            <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
              {renderInlineTokens(summary)}
            </p>
          )}
          {highlight && (
            <div className="mt-8 max-w-2xl rounded-2xl border border-primary/30 bg-primary/5 p-5">
              <p className="font-semibold text-foreground">{highlight.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {renderInlineTokens(highlight.body)}
              </p>
            </div>
          )}
        </FinanceContainer>
      </section>

      {/* Two-column layout */}
      <FinanceContainer className="py-12 lg:py-16">
        <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-16 xl:gap-20">
          {/* Sticky Table of Contents (hidden on mobile, hidden on print) */}
          <aside className="hidden lg:block print:hidden">
            <nav className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pr-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                On this page
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {sectionsWithSlugs.map((s) => (
                  <li key={s.slug}>
                    <a
                      href={`#${s.slug}`}
                      className="block text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Main article body */}
          <div className="max-w-[70ch]">
            <div className="space-y-12">
              {sectionsWithSlugs.map((s, index) => (
                <section
                  key={s.slug}
                  id={s.slug}
                  className={`scroll-mt-28 ${
                    index > 0 ? "border-t border-border/60 pt-10" : ""
                  }`}
                >
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {s.num}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground">
                    {s.heading}
                  </h2>
                  <div className="mt-4 space-y-4">
                    {s.body?.map((block, bIndex) => {
                      if (typeof block === "string") {
                        return (
                          <p
                            key={bIndex}
                            className="text-base leading-7 text-muted-foreground"
                          >
                            {renderInlineTokens(block)}
                          </p>
                        );
                      }
                      if (block && typeof block === "object" && "list" in block) {
                        return (
                          <ul
                            key={bIndex}
                            className="list-disc space-y-2 pl-6 text-base leading-7 text-muted-foreground marker:text-primary"
                          >
                            {block.list.map((item, lIndex) => (
                              <li key={lIndex}>{renderInlineTokens(item)}</li>
                            ))}
                          </ul>
                        );
                      }
                      return null;
                    })}
                  </div>
                </section>
              ))}
            </div>

            {/* Questions about this page card */}
            {contactNote && (
              <div className="mt-14 rounded-2xl border border-border/60 bg-card p-6">
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Questions about this page?
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  If you have questions, corrections, or concerns about anything on this page, email our editorial desk at{" "}
                  <a
                    href={`mailto:${FINANCE_CONTACT_EMAIL}`}
                    className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    {FINANCE_CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </FinanceContainer>
    </PageShell>
  );
}
