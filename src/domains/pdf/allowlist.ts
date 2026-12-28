export const PDF_LIVE_SLUGS = [
  "extract-pages",
  "split-every-n",
  "split-odd-even",
  "insert-pdf-at",
  "replace-page",
  "insert-blank-pages",
  "crop-pages",
  "rotate-custom",
  "image-to-pdf",
  "svg-to-pdf",
  "pdf-to-png",
  "pdf-to-text",
  "pdf-to-markdown",
  "pdf-to-html",
  "add-page-numbers",
  "add-watermark",
  "add-text",
  "add-stamps",
  "headers-footers",
  "add-margin",
  "background-color",
  "add-initials",
  "n-up-layout",
  "create-booklet",
  "uniform-page-size",
  "scale-content",
  "view-metadata",
  "metadata-editor",
  "remove-metadata",
  "flatten-forms",
  "pdf-statistics",
] as const;

const liveSlugs = new Set<string>(PDF_LIVE_SLUGS);

export function isPdfAllowed(slug: string): boolean {
  return liveSlugs.has(slug);
}

export function isHiddenPdfPreviewEnabled(host: string): boolean {
  return process.env.NODE_ENV === "development"
    && process.env.NEXT_PUBLIC_SHOW_HIDDEN_PDF_TOOLS === "true"
    && /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
}
