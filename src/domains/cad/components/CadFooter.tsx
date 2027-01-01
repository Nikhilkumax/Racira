import { copyrightLine } from "@/lib/site-identity";
import { CAD_SITE } from "@/domains/cad/site";
import { totalCount } from "@/domains/cad/registry";

export function CadFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card/40">
      <div className="racira-page-container py-8 text-xs text-muted-foreground">
        <p>{copyrightLine(CAD_SITE)} · {totalCount} public CAD tools</p>
      </div>
    </footer>
  );
}
