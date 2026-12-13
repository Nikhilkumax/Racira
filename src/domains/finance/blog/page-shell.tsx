// Finance PageShell with navigation bar
import { Toaster } from "sonner";
import Header from "@/components/Header";
import { SiteFooter } from "./site-footer";
import type { ReactNode } from "react";
import Link from "next/link";
import { listCategories } from "@/domains/finance/data/taxonomy";

/**
 * Navigation bar for Finance public pages.
 * Uses the cookie‑free read client (listCategories) so page can be statically rendered.
 */
async function FinanceNav() {
  const categories = await listCategories();
  return (
    <nav aria-label="Finance navigation" className="border-b border-border/60 bg-muted/30">
      <ul className="mx-auto flex max-w-7xl gap-4 overflow-x-auto px-4 py-2 text-sm">
        <li>
          <Link href="/finance" className="hover:text-foreground" aria-current="page">
            Home
          </Link>
        </li>
        <li>
          <Link href="/finance/blog" className="hover:text-foreground">
            Blog
          </Link>
        </li>
        <li>
          <Link href="/finance/about" className="hover:text-foreground">
            About
          </Link>
        </li>
        <li>
          <Link href="/finance/contact" className="hover:text-foreground">
            Contact
          </Link>
        </li>
        {/* Categories scrollable row */}
        {categories.map((c) => (
          <li key={c.id} className="whitespace-nowrap">
            <Link href={`/finance/category/${c.slug}`} className="hover:text-foreground">
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header mode="category" categoryName="Finance" />
      {/* Finance navigation row */}
      <FinanceNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <Toaster richColors position="bottom-right" />
    </div>
  );
}
