"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { ArticleSourceLink } from "@/types/finance/db";

export function SourcesAccordion({
  sources,
}: {
  sources?: ArticleSourceLink[] | null;
}) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOpen(window.matchMedia("(min-width: 1024px)").matches);
    }
  }, []);

  if (!sources || sources.length === 0) return null;

  return (
    <details
      open={open}
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
      className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl">
        <span>Sources &amp; further reading</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </summary>
      <ol className="space-y-2 border-t border-slate-200 px-5 py-4 text-sm dark:border-slate-800">
        {sources.map((s, idx) => (
          <li key={`${s.url}-${idx}`} className="flex items-start gap-2">
            <span className="mt-0.5 text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
              {idx + 1}.
            </span>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 underline underline-offset-[3px] hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <span>{s.label}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
