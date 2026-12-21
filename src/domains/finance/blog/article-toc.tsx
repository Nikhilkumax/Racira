"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HeadingItem } from "@/domains/finance/lib/markdown";

const FOCUS_LINK =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ArticleToc({
  headings,
  variant,
}: {
  headings: HeadingItem[];
  variant: "sidebar" | "mobile";
}) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (variant !== "sidebar" || headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings, variant]);

  if (headings.length === 0) return null;

  if (variant === "mobile") {
    return (
      <details className="mb-8 rounded-xl border border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/50 lg:hidden">
        <summary
          className={cn(
            "flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300",
            FOCUS_LINK,
          )}
        >
          <span>In this article</span>
          <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
        </summary>
        <nav aria-label="In this article" className="border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <ul className="space-y-2 text-sm">
            {headings.map((h) => (
              <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                <a
                  href={`#${h.id}`}
                  className={cn(
                    "block py-0.5 text-slate-700 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-400",
                    FOCUS_LINK,
                  )}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    );
  }

  return (
    <nav
      aria-label="In this article"
      className="rounded-xl border border-slate-200 bg-background p-5 dark:border-slate-800"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
        In this article
      </p>
      <ul className="mt-3.5 space-y-1 border-l border-slate-200 dark:border-slate-800">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "-ml-px block border-l-2 py-1.5 text-sm leading-snug transition-colors",
                  h.level === 3 ? "pl-6" : "pl-3.5",
                  FOCUS_LINK,
                  isActive
                    ? "border-emerald-700 font-medium text-emerald-800 dark:border-emerald-400 dark:text-emerald-300"
                    : "border-transparent text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100",
                )}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
