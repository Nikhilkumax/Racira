import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { RelatedToolLink } from "@/types/finance/db";
import { isRetiredHref } from "@/lib/tools/retiredRoutes";

export function RelatedToolsCard({
  tools,
}: {
  tools?: RelatedToolLink[] | null;
}) {
  if (!tools || tools.length === 0) return null;

  const items = tools.filter((tool) => !isRetiredHref(tool.href)).slice(0, 2);
  if (items.length === 0) return null;

  return (
    <section
      aria-label="Related Racira tools"
      className="rounded-xl border border-slate-200 p-5 dark:border-slate-800"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
        Related Racira tools
      </p>
      <ul className="mt-3.5 space-y-3">
        {items.map((tool) => (
          <li key={tool.href}>
            <Link
              href={tool.href}
              className="group block rounded-lg border border-slate-200 p-3 transition-colors hover:border-emerald-700/60 hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:border-slate-800 dark:hover:border-emerald-500/50 dark:hover:bg-slate-900/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {tool.title}
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 dark:text-slate-400 dark:group-hover:text-emerald-400"
                  aria-hidden="true"
                />
              </div>
              {tool.description && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {tool.description}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
