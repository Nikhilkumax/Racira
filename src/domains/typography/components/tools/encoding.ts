const hex = (value: number, digits: number) => value.toString(16).toUpperCase().padStart(digits, "0");

export function describeCharacter(character: string) {
  const point = character.codePointAt(0);
  if (point === undefined || (point >= 0xd800 && point <= 0xdfff)) return null;
  const ch = String.fromCodePoint(point);
  return {
    point,
    hex: hex(point, 4),
    html: `&#x${hex(point, 4)};`,
    css: `\\${hex(point, 6)}`,
    js: point > 0xffff ? `\\u{${hex(point, 4)}}` : `\\u${hex(point, 4)}`,
    utf8: [...new TextEncoder().encode(ch)].map((byte) => hex(byte, 2)).join(" "),
    utf16: ch.split("").map((unit) => hex(unit.charCodeAt(0), 4)).join(" "),
    percent: encodeURIComponent(ch),
    binary: point.toString(2).padStart(8, "0"),
  };
}

export const FONT_FILE_LIMIT = 1024 * 1024;

const FONT_FORMATS = {
  wOF2: { mime: "font/woff2", format: "woff2" },
  wOFF: { mime: "font/woff", format: "woff" },
  OTTO: { mime: "font/otf", format: "opentype" },
  "\0\x01\0\0": { mime: "font/ttf", format: "truetype" },
} as const;

export function detectFont(bytes: Uint8Array) {
  const signature = String.fromCharCode(...bytes.subarray(0, 4));
  if (!Object.hasOwn(FONT_FORMATS, signature)) return null;
  const font = FONT_FORMATS[signature as keyof typeof FONT_FORMATS];
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (font.format === "woff" || font.format === "woff2") {
    if (bytes.length < (font.format === "woff" ? 44 : 48) ||
      data.getUint32(8) !== bytes.length || data.getUint16(12) === 0) return null;
  } else if (bytes.length < 12 || data.getUint16(4) === 0 || 12 + data.getUint16(4) * 16 > bytes.length) {
    return null;
  }
  return font;
}

export function encodeBase64(bytes: Uint8Array): string {
  const chunks = [];
  for (let offset = 0; offset < bytes.length; offset += 24_576) {
    chunks.push(btoa(String.fromCharCode(...bytes.subarray(offset, offset + 24_576))));
  }
  return chunks.join("");
}

export function quoteCss(value: string): string {
  return `"${value.replace(/["\\\u0000-\u001f\u007f]/g, (ch) => `\\${ch.charCodeAt(0).toString(16)} `)}"`;
}
