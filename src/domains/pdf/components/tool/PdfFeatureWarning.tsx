import React from "react";

const REBUILDS_PAGES = new Set([
  "extract-pages", "split-every-n", "split-odd-even", "insert-pdf-at", "replace-page",
  "insert-blank-pages", "rotate-custom", "n-up-layout", "create-booklet",
]);

export default function PdfFeatureWarning({ slug }: { slug: string }) {
  if (!REBUILDS_PAGES.has(slug)) return null;
  return (
    <p role="note" className="mt-4 rounded-lg border border-border bg-muted/50 p-3 text-sm text-muted-foreground">
      This tool rebuilds pages and does not retain interactive form fields. Annotations may also be lost.
      Flatten a copy first if you need filled-in values to remain visible as page content.
    </p>
  );
}
