import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Single shared container for all Racira Finance public pages.
 * Aligns logo, nav, breadcrumb, hero, article grid, keep-reading grid,
 * and footer to the exact same left/right edges across all breakpoints.
 */
export function FinanceContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("racira-page-container", className)}>
      {children}
    </div>
  );
}
