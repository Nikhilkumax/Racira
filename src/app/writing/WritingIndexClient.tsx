"use client";

import Header from "@/components/Header";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, PenLine } from "lucide-react";
import { publicWritingCategories, totalToolCount } from "@/domains/writing/registry";

export default function Index({ children }: { children?: React.ReactNode }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return publicWritingCategories;
    return publicWritingCategories
      .map((c) => ({
        ...c,
        tools: c.tools.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q),
        ),
      }))
      .filter((c) => c.tools.length > 0);
  }, [query]);

  return (
    <div className="min-h-screen bg-background">
      <Header mode="category" categoryName="Writing" />

      <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="racira-page-container">
          <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
            Free Writing Tools —{" "}
            <span className="hero-gradient-text">Proofread, Count & Format</span>
          </h1>
          <p className="text-base text-muted-foreground mb-6">
            Find proofreading checks, word counters, formatters and drafting tools. No signup required.
          </p>
          <div className="relative w-full">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground pointer-events-none" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                type="text"
                spellCheck={false}
                autoComplete="off"
                placeholder={`Search ${totalToolCount} writing tools...`}
                className="w-full h-11 pl-10 pr-3 rounded-lg border border-border bg-card text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/40 transition-shadow"
                aria-label="Search Writing Tools"
              />
            </div>
          </div>
        </div>
      </section>

      <main className="racira-page-container pb-24">
        {filtered.length === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            No tools match "{query}".
          </p>
        )}

        <div className="space-y-14">
          {filtered.map((cat) => (
            <section key={cat.name}>
              <div className="mb-5 flex items-end justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {cat.name}
                </h2>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {cat.tools.length} tool{cat.tools.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cat.tools.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/writing/${t.slug}`}
                    className="tool-card group"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {t.icon ? <t.icon className="h-5 w-5" /> : <PenLine className="h-5 w-5" />}
                    </div>
                    <h3 className="font-semibold text-foreground leading-snug">
                      {t.name}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {t.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
        {children}
      </main>

      <footer className="border-t border-border/70 py-8 text-sm text-muted-foreground">
        <div className="racira-page-container">{totalToolCount} writing tools</div>
      </footer>
    </div>
  );
}
