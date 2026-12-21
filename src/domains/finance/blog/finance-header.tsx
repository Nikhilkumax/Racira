"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Moon, Search, Sun, TrendingUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";
import { financeHref } from "@/domains/finance/site-config";
import { FinanceContainer } from "./finance-container";
import type { Category } from "@/types/finance/db";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function FinanceHeader({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "";
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-background/90 backdrop-blur-xl dark:border-slate-800/80">
      <FinanceContainer className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-4 lg:gap-8">
          <Link
            href={financeHref("")}
            className={cn("flex shrink-0 items-center gap-2.5 rounded-lg py-1", FOCUS_RING)}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--tool-icon-bg))]">
              <TrendingUp className="h-[18px] w-[18px] text-emerald-700 dark:text-emerald-400" strokeWidth={2.5} />
            </span>
            <span className="whitespace-nowrap text-lg font-bold tracking-tight text-foreground">
              Racira{" "}
              <span className="text-emerald-700 dark:text-emerald-400">Finance</span>
            </span>
          </Link>

          <nav aria-label="Finance topics" className="hidden items-center gap-1 md:flex">
            {categories.map((c) => {
              const href = financeHref(`/category/${c.slug}`);
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={c.id}
                  href={href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium transition-colors lg:px-3",
                    FOCUS_RING,
                    active
                      ? "text-foreground"
                      : "text-slate-600 hover:text-foreground dark:text-slate-400 dark:hover:text-foreground",
                  )}
                >
                  {c.name}
                </Link>
              );
            })}
            <Link
              href={financeHref("/blog")}
              className={cn(
                "hidden whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:inline-block",
                FOCUS_RING,
                pathname === financeHref("/blog")
                  ? "text-foreground"
                  : "text-slate-600 hover:text-foreground dark:text-slate-400 dark:hover:text-foreground",
              )}
            >
              Blog
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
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
            className="rounded-lg border-slate-300 text-foreground hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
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
            "grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-foreground dark:border-slate-800 md:hidden",
            FOCUS_RING,
          )}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="finance-mobile-nav"
          aria-label="Toggle navigation menu"
        >
          {open ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </FinanceContainer>

      {open && (
        <div
          id="finance-mobile-nav"
          className="border-t border-slate-200 bg-background dark:border-slate-800 md:hidden"
        >
          <FinanceContainer className="flex flex-col gap-1 py-3">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={financeHref(`/category/${c.slug}`)}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-muted hover:text-foreground dark:text-slate-300",
                  FOCUS_RING,
                )}
              >
                {c.name}
              </Link>
            ))}
            <Link
              href={financeHref("/blog")}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-muted hover:text-foreground dark:text-slate-300",
                FOCUS_RING,
              )}
            >
              <span>Blog &amp; Search</span>
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="mt-2 flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="flex-1 justify-center rounded-lg"
              >
                <Link href="/#categories" onClick={() => setOpen(false)}>
                  Explore Tools
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setOpen(false);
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
