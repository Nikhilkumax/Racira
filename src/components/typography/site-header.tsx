



import { TYPOGRAPHY_SITE } from "@/domains/typography/site";
import { copyrightLine } from "@/lib/site-identity";

export function SiteFooter() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="racira-page-container py-10 text-sm text-muted-foreground flex flex-wrap items-center justify-between gap-4">
        <p>{copyrightLine(TYPOGRAPHY_SITE)}</p>
        <p>No signup required.</p>
      </div>
    </footer>
  );
}