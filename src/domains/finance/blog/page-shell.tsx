import { Toaster } from "sonner";
import type { ReactNode } from "react";
import { listVisibleCategories } from "@/domains/finance/data/taxonomy";
import { FinanceHeader } from "./finance-header";
import { SiteFooter } from "./site-footer";

export async function PageShell({ children, advertisingPath }: { children: ReactNode; advertisingPath?: string }) {
  const categories = await listVisibleCategories();

  return (
    <div className="flex min-h-screen flex-col">
      <FinanceHeader categories={categories} />
      <main className="flex-1" data-advertising-path={advertisingPath}>{children}</main>
      <SiteFooter />
      <Toaster richColors position="bottom-right" />
    </div>
  );
}
