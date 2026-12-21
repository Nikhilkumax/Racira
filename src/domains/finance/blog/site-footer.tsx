import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { site } from "@/domains/finance/site";
import { listCategories } from "@/domains/finance/data/taxonomy";
import { financeHref } from "@/domains/finance/site-config";
import { FinanceContainer } from "./finance-container";

const FOCUS_LINK =
  "rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export async function SiteFooter() {
  const cats = await listCategories();

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
      <FinanceContainer className="py-12">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link
              href={financeHref("")}
              className={`inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-foreground ${FOCUS_LINK}`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[hsl(var(--tool-icon-bg))]">
                <TrendingUp
                  className="h-[18px] w-[18px] text-emerald-700 dark:text-emerald-400"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </span>
              <span>
                Racira{" "}
                <span className="text-emerald-700 dark:text-emerald-400">Finance</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {site.tagline}
            </p>
            <p className="mt-4">
              <Link
                href="/"
                className={`text-xs font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 ${FOCUS_LINK}`}
              >
                Part of Racira
              </Link>
            </p>
          </div>

          {/* Sections column */}
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Sections
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {cats.map((c) => (
                <li key={c.id}>
                  <Link href={financeHref(`/category/${c.slug}`)} className={FOCUS_LINK}>
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={financeHref("/blog")} className={FOCUS_LINK}>
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Company column (only existing routes) */}
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Company
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href={financeHref("/about")} className={FOCUS_LINK}>
                  About
                </Link>
              </li>
              <li>
                <Link href={financeHref("/contact")} className={FOCUS_LINK}>
                  Contact
                </Link>
              </li>
              <li>
                <Link href={financeHref("/editorial-standards")} className={FOCUS_LINK}>
                  Editorial standards
                </Link>
              </li>
              <li>
                <Link href={financeHref("/admin/login")} rel="nofollow" className={FOCUS_LINK}>
                  Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal column (only existing routes) */}
          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Legal
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href={financeHref("/privacy")} className={FOCUS_LINK}>
                  Privacy
                </Link>
              </li>
              <li>
                <Link href={financeHref("/terms")} className={FOCUS_LINK}>
                  Terms
                </Link>
              </li>
              <li>
                <Link href={financeHref("/disclaimer")} className={FOCUS_LINK}>
                  Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </FinanceContainer>

      <div className="border-t border-slate-200 dark:border-slate-800">
        <FinanceContainer className="flex flex-col items-start justify-between gap-3 py-6 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Racira. All rights reserved.</p>
          <p>
            Educational content, not financial advice. Editorial independence — advertising never influences our coverage.
          </p>
        </FinanceContainer>
      </div>
    </footer>
  );
}
