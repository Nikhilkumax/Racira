import Link from "next/link";
import { site } from "@/domains/finance/site";
import { listCategories } from "@/domains/finance/data/taxonomy";
import { financeHref } from "@/domains/finance/site-config";

export async function SiteFooter() {
  const cats = await listCategories();
  return (
    <footer className="mt-24 border-t border-border/60 bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 font-display text-xl font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary">
              <span className="text-base font-bold text-primary-foreground">R</span>
            </span>
            {site.copyrightName}
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{site.tagline}</p>
        </div>
        {/* Sections column */}
        <div>
          {cats.length > 0 && (
            <h4 className="mb-3 text-sm font-semibold">Sections</h4>
          )}
          <ul className="space-y-2 text-sm text-muted-foreground">
            {cats.map((c) => (
              <li key={c.id}>
                <Link href={financeHref(`/category/${c.slug}`)} className="hover:text-foreground">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={financeHref("/blog")} className="hover:text-foreground">Blog</Link>
            </li>
          </ul>
        </div>
        {/* Company column */}
        <div>
          <h4 className="mb-3 text-sm font-semibold">Company</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href={financeHref("/about")} className="hover:text-foreground">About</Link>
            </li>
            <li>
              <Link href={financeHref("/contact")} className="hover:text-foreground">Contact</Link>
            </li>
            <li>
              <Link href={financeHref("/admin/login")} rel="nofollow" className="hover:text-foreground">Admin</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {site.copyrightName}. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={financeHref("/privacy")} className="hover:text-foreground">
              Privacy
            </Link>
            <Link href={financeHref("/terms")} className="hover:text-foreground">
              Terms
            </Link>
            <Link href={financeHref("/disclaimer")} className="hover:text-foreground">
              Disclaimer
            </Link>
            <Link href={financeHref("/editorial-standards")} className="hover:text-foreground">
              Editorial standards
            </Link>
          </div>
          <p>Editorial independence. Advertising never influences our coverage.</p>
        </div>
      </div>
    </footer>
  );
}
