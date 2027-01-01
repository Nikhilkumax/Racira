/**
 * Injects a PNG pHYs chunk (physical pixel dimensions, unit = meter) immediately
 * after the IHDR chunk so CAD/image apps import the PNG at true physical scale.
 */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export async function withPngPhysDpi(blob: Blob, dpi: number): Promise<Blob> {
  const ppu = Math.round(dpi / 0.0254);
  return withPngPhysPixelsPerMeter(blob, ppu);
}

export async function withPngPhysPixelsPerMeter(blob: Blob, pixelsPerMeter: number): Promise<Blob> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  // PNG signature (8 bytes) + IHDR chunk (4 len + 4 type + 13 data + 4 crc = 25 bytes) => offset 33
  const insertAt = 33;
  if (buf.length < insertAt) return blob;

  const chunk = new Uint8Array(21); // 4 len + 4 type + 9 data + 4 crc
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9, false); // length = 9
  chunk[4] = 0x70; chunk[5] = 0x48; chunk[6] = 0x59; chunk[7] = 0x73; // "pHYs"
  dv.setUint32(8, pixelsPerMeter, false);
  dv.setUint32(12, pixelsPerMeter, false);
  chunk[16] = 1; // unit = meter
  dv.setUint32(17, crc32(chunk.subarray(4, 17)), false);

  const source = new DataView(buf.buffer);
  const output: Uint8Array<ArrayBuffer>[] = [buf.subarray(0, insertAt), chunk];
  // Encoders may already emit default 96 DPI metadata. PNG allows one pHYs chunk.
  let offset = insertAt;
  while (offset + 12 <= buf.length) {
    const end = offset + 12 + source.getUint32(offset);
    if (end > buf.length) return blob;
    if (source.getUint32(offset + 4) !== 0x70485973) output.push(buf.subarray(offset, end));
    offset = end;
  }
  if (offset !== buf.length) return blob;
  return new Blob(output, { type: "image/png" });
}
