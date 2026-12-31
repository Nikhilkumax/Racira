export function safeDownloadName(name: string): string {
  const base = name.split(/[\\/]/).pop()!.replace(/[\x00-\x1f\x7f<>:"|?*]/g, "_").trim();
  return base && base !== "." && base !== ".." ? base : "racira-download.pdf";
}

/** file-saver owns and revokes the download URL; only preview URLs are owned here. */
export function savePdfResult(result: { data?: Uint8Array; type: string; filename?: string }, fallback: string, save: (blob: Blob, filename: string) => void): void {
  if (!result.data?.byteLength) throw new Error("There is no completed file to download. Process the input again.");
  try { save(new Blob([result.data as BlobPart], { type: result.type }), safeDownloadName(result.filename || fallback)); }
  catch { throw new Error("The browser could not start the download. Try again or allow downloads for this page."); }
}

export function pdfPreviewUrl(bytes: Uint8Array, urls = URL): { url: string; dispose(): void } {
  const url = urls.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
  let disposed = false;
  return { url, dispose() { if (!disposed) { disposed = true; urls.revokeObjectURL(url); } } };
}
