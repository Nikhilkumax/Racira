/** Decode uploaded text without silently replacing invalid or legacy bytes. */
export function decodeUploadedText(buffer: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    throw new Error("Upload needs a UTF-8 text file. Other encodings and invalid UTF-8 bytes are not supported.");
  }
}
