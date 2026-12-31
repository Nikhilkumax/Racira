import {
  PDFArray, PDFDict, PDFDocument, PDFInvalidObject, PDFName, PDFRef, PDFStream,
  type PDFObject, type PDFFont,
} from "pdf-lib";

export const EMPTY_FILE_MESSAGE = "The selected file is empty. Choose a non-empty file.";
export const EMPTY_PDF_MESSAGE = "The PDF has no pages. Choose a PDF with at least one page.";
export const INVALID_PDF_MESSAGE = "This PDF is damaged or invalid. Choose a valid PDF and try again.";
export const ENCRYPTED_PDF_MESSAGE = "Encrypted or password-protected PDFs are not supported. Choose an unencrypted PDF.";
export const FONT_LIMIT_MESSAGE = "Only Latin letters, numbers and common Western European symbols are supported by this tool. Remove unsupported characters such as Cyrillic or emoji.";

/** Load normally; optional unresolved PDF references have PDF's null semantics. */
export async function loadValidatedPdf(bytes: Uint8Array): Promise<PDFDocument> {
  if (!bytes.byteLength) throw new Error(EMPTY_FILE_MESSAGE);
  const head = new TextDecoder().decode(bytes.subarray(0, 1024));
  // Readers allow trailing bytes and incremental revisions after earlier EOFs.
  let hasEof = false;
  for (let i = bytes.length - 5; i >= 0; i--) {
    if (bytes[i] === 37 && bytes[i + 1] === 37 && bytes[i + 2] === 69 && bytes[i + 3] === 79 && bytes[i + 4] === 70) { hasEof = true; break; }
  }
  if (!/%PDF-\d\.\d/.test(head) || !hasEof) throw new Error(INVALID_PDF_MESSAGE);
  let document: PDFDocument;
  try {
    document = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
    if (document.isEncrypted || document.context.trailerInfo.Encrypt) throw new Error(ENCRYPTED_PDF_MESSAGE);
    if (document.catalog.get(PDFName.of("Type")) !== PDFName.of("Catalog")) throw new Error(INVALID_PDF_MESSAGE);
    // Required catalog/page-tree structure is checked by getPages below.
    // Optional references (for example an unused appearance) may resolve to null.
    const seen = new Set<PDFObject>();
    const pending: PDFObject[] = [document.catalog];
    while (pending.length) {
      const object = pending.pop()!;
      if (seen.has(object)) continue;
      seen.add(object);
      if (object instanceof PDFRef) {
        const resolved = document.context.lookup(object);
        if (resolved) pending.push(resolved);
      } else if (object instanceof PDFStream) pending.push(object.dict);
      else if (object instanceof PDFDict) pending.push(...object.values());
      else if (object instanceof PDFArray) pending.push(...object.asArray());
      else if (object instanceof PDFInvalidObject) throw new Error(INVALID_PDF_MESSAGE);
    }
    for (const page of document.getPages()) {
      const { x, y, width, height } = page.getMediaBox();
      if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) throw new Error(INVALID_PDF_MESSAGE);
    }
  } catch (error) {
    if (error instanceof Error && /encrypted|password-protected/i.test(error.message)) throw new Error(ENCRYPTED_PDF_MESSAGE);
    throw new Error(INVALID_PDF_MESSAGE);
  }
  if (!document.getPageCount()) throw new Error(EMPTY_PDF_MESSAGE);
  return document;
}

export function assertStandardText(font: PDFFont, text: string): void {
  try { font.encodeText(text.replace(/[\r\n]/g, "")); }
  catch { throw new Error(FONT_LIMIT_MESSAGE); }
}

export function requireNumber(value: number, label: string, min: number, max = Number.MAX_SAFE_INTEGER, integer = false): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isSafeInteger(value))) {
    throw new Error(`${label} must be ${integer ? "a whole number" : "a number"} from ${min} to ${max}.`);
  }
  return value;
}
