/** Reject the entire selection so no dropped file is silently discarded. */
export function pdfFileSelectionError(existingCount: number, incomingCount: number, multiFile: boolean): string | null {
  if (!multiFile && incomingCount > 0 && existingCount + incomingCount > 1) {
    return "This tool accepts one main file at a time. Remove the current file or choose just one file; no new files were added.";
  }
  return null;
}
