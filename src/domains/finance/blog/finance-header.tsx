"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Moon,
  Search,
  Sun,
  TrendingUp,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";
import {
  getHeaderCategories,
  groupVisibleCategories,
} from "@/domains/finance/data/category-nav";
import { financeHref } from "@/domains/finance/site-config";
import { FinanceContainer } from "./finance-container";
import type { Category } from "@/types/finance/db";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function FinanceHeader({ categories }: { categories: Category[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [openMobileGroups, setOpenMobileGroups] = useState<Record<string, boolean>>({});
  const pathname = usePathname() || "";
  const { theme, toggleTheme } = useTheme();

  const topicsContainerRef = useRef<HTMLDivElement>(null);
  const topicsButtonRef = useRef<HTMLButtonElement>(null);

  const headerCategories = useMemo(
    () => getHeaderCategories(categories, 4),
    [categories],
  );
  const groups = useMemo(
    () => groupVisibleCategories(categories),
    [categories],
  );
  const hasVisibleCategories = groups.length > 0;

  useEffect(() => {
    setTopicsOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!topicsOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        topicsContainerRef.current &&
        !topicsContainerRef.current.contains(event.target as Node)
      ) {
        setTopicsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setTopicsOpen(false);
        topicsButtonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [topicsOpen]);

  function toggleMobileGroup(label: string) {
    setOpenMobileGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-background/90 backdrop-blur-xl dark:border-slate-800/80">
      <FinanceContainer className="flex h-16 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4 xl:gap-7">
          <Link
            href={financeHref("")}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg py-1",
              FOCUS_RING,
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--tool-icon-bg))]">
              <TrendingUp
                className="h-[18px] w-[18px] text-emerald-700 dark:text-emerald-400"
                strokeWidth={2.5}
              />
            </span>
            <span className="whitespace-nowrap text-lg font-bold tracking-tight text-foreground">
              Racira{" "}
              <span className="text-emerald-700 dark:text-emerald-400">
                Finance
              </span>
            </span>
          </Link>

          {hasVisibleCategories && (
            <nav
              aria-label="Finance topics"
              className="hidden flex-nowrap items-center gap-1 lg:flex"
            >
              {headerCategories.map((c) => {
                const href = financeHref(`/category/${c.slug}`);
                const active =
                  pathname === href || pathname.startsWith(`${href}/`);
                const label = c.nav_label?.trim() || c.name;
                return (
                  <Link
                    key={c.id}
                    href={href}
                    className={cn(
                      "whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3",
                      FOCUS_RING,
                      active
                        ? "text-foreground"
                        : "text-slate-600 hover:text-foreground dark:text-slate-400 dark:hover:text-foreground",
                    )}
                  >
                    {label}
                  </Link>
                );
              })}

              <div ref={topicsContainerRef} className="relative">
                <button
                  ref={topicsButtonRef}
                  type="button"
                  onClick={() => setTopicsOpen((o) => !o)}
                  aria-expanded={topicsOpen}
                  aria-haspopup="true"
                  aria-controls="finance-topics-panel"
                  className={cn(
                    "inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors xl:px-3",
                    FOCUS_RING,
                    topicsOpen || pathname === financeHref("/topics")
                      ? "bg-muted text-foreground"
                      : "text-slate-600 hover:text-foreground dark:text-slate-400 dark:hover:text-foreground",
                  )}
                >
                  <span>Topics</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-150",
                      topicsOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                {topicsOpen && (
                  <div
                    id="finance-topics-panel"
                    role="region"
                    aria-label="All finance topics"
                    className="absolute left-0 top-full z-50 mt-2 w-[620px] max-w-[calc(100vw-3rem)] rounded-xl border border-slate-200 bg-background p-5 shadow-xl dark:border-slate-800"
                  >
                    <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                      {groups.map((group) => (
                        <div key={group.label} className="min-w-0">
                          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {group.label}
                          </h3>
                          <ul className="space-y-1">
                            {group.categories.map((c) => {
                              const href = financeHref(`/category/${c.slug}`);
                              const active =
                                pathname === href ||
                                pathname.startsWith(`${href}/`);
                              return (
                                <li key={c.id}>
                                  <Link
                                    href={href}
                                    onClick={() => setTopicsOpen(false)}
                                    className={cn(
                                      "block rounded-md px-2 py-1 text-sm transition-colors",
                                      FOCUS_RING,
                                      active
                                        ? "bg-muted font-medium text-foreground"
                                        : "text-slate-700 hover:bg-muted hover:text-foreground dark:text-slate-300 dark:hover:text-foreground",
                                    )}
                                  >
                                    {c.name}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                      <Link
                        href={financeHref("/topics")}
                        onClick={() => setTopicsOpen(false)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50 hover:text-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300",
                          FOCUS_RING,
                        )}
                      >
                        <span>All topics</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </nav>
          )}
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link
            href={financeHref("/blog")}
            aria-label="Search articles"
            title="Search articles"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-muted hover:text-foreground dark:text-slate-400 dark:hover:text-foreground",
              FOCUS_RING,
            )}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="whitespace-nowrap rounded-lg border-slate-300 text-foreground hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
          >
            <Link href="/#categories">Explore Tools</Link>
          </Button>
          <button
            type="button"
            onClick={toggleTheme}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-muted hover:text-foreground dark:text-slate-400 dark:hover:text-foreground",
              FOCUS_RING,
            )}
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <button
          type="button"
          className={cn(
            "grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-foreground dark:border-slate-800 lg:hidden",
            FOCUS_RING,
          )}
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-controls="finance-mobile-nav"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </FinanceContainer>

      {mobileOpen && (
        <div
          id="finance-mobile-nav"
          className="border-t border-slate-200 bg-background dark:border-slate-800 lg:hidden"
        >
          <FinanceContainer className="flex flex-col gap-1 py-3">
            {hasVisibleCategories && (
              <div className="space-y-1">
                {groups.map((group) => {
                  const isExpanded = Boolean(openMobileGroups[group.label]);
                  return (
                    <div
                      key={group.label}
                      className="rounded-lg border border-slate-200/70 dark:border-slate-800/70"
                    >
                      <button
                        type="button"
                        onClick={() => toggleMobileGroup(group.label)}
                        aria-expanded={isExpanded}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted/60",
                          FOCUS_RING,
                        )}
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform duration-150",
                            isExpanded && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                      {isExpanded && (
                        <div className="flex flex-col gap-0.5 border-t border-slate-200/70 px-2 py-1.5 dark:border-slate-800/70">
                          {group.categories.map((c) => (
                            <Link
                              key={c.id}
                              href={financeHref(`/category/${c.slug}`)}
                              onClick={() => setMobileOpen(false)}
                              className={cn(
                                "rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-muted hover:text-foreground dark:text-slate-300",
                                FOCUS_RING,
                              )}
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                <Link
                  href={financeHref("/topics")}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40",
                    FOCUS_RING,
                  )}
                >
                  <span>All topics</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}

            <Link
              href={financeHref("/blog")}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-muted hover:text-foreground dark:text-slate-300",
                FOCUS_RING,
              )}
            >
              <span>Search articles</span>
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="mt-2 flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="flex-1 justify-center rounded-lg"
              >
                <Link href="/#categories" onClick={() => setMobileOpen(false)}>
                  Explore Tools
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setMobileOpen(false);
                }}
                aria-label="Toggle theme"
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-muted dark:border-slate-800 dark:text-slate-300",
                  FOCUS_RING,
                )}
              >
                {theme === "light" ? (
                  <>
                    <Moon className="h-4 w-4" aria-hidden="true" /> Dark
                  </>
                ) : (
                  <>
                    <Sun className="h-4 w-4" aria-hidden="true" /> Light
                  </>
                )}
              </button>
            </div>
          </FinanceContainer>
        </div>
      )}
    </header>
  );
}
