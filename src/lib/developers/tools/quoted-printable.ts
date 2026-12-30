/** UTF-8 quoted-printable. Preserve hard line endings; soft-wrap at 76 columns. */
export function encodeQuotedPrintable(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const lines: string[] = [];
  let line = "";
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];
    if (byte === 13 || byte === 10) {
      const crlf = byte === 13 && bytes[i + 1] === 10;
      lines.push(line + (crlf ? "\r\n" : String.fromCharCode(byte)));
      line = "";
      if (crlf) i++;
      continue;
    }
    const token = byte >= 33 && byte <= 126 && byte !== 61
      ? String.fromCharCode(byte) : "=" + byte.toString(16).toUpperCase().padStart(2, "0");
    if (line.length + token.length > 75) {
      lines.push(line + "=\r\n");
      line = "";
    }
    line += token;
  }
  return lines.join("") + line;
}

export function decodeQuotedPrintable(input: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "=") {
      if (input.slice(i + 1, i + 3) === "\r\n") { i += 2; continue; }
      if (input[i + 1] === "\n") { i++; continue; }
      const hex = input.slice(i + 1, i + 3);
      if (!/^[0-9a-f]{2}$/i.test(hex)) throw new Error("Invalid quoted-printable escape: expected =HH or a soft line break");
      bytes.push(parseInt(hex, 16));
      i += 2;
    } else {
      const byte = input.charCodeAt(i);
      if (byte > 126 || (byte < 32 && byte !== 9 && byte !== 10 && byte !== 13)) {
        throw new Error("Quoted-printable input must be ASCII; encode non-ASCII bytes as =HH");
      }
      bytes.push(byte);
    }
  }
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(new Uint8Array(bytes));
  } catch {
    throw new Error("Decoded bytes are not valid UTF-8 text");
  }
}
