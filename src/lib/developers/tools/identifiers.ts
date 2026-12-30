const BASE32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Canonical ULID: 48 timestamp bits followed by 80 random bits. */
export function encodeUlid(timestamp: number, random: Uint8Array): string {
  if (!Number.isInteger(timestamp) || timestamp < 0 || timestamp > 0xffffffffffff) {
    throw new Error("ULID timestamp must be a 48-bit nonnegative integer");
  }
  if (random.length !== 10) throw new Error("ULID requires exactly 10 random bytes");
  let time = timestamp;
  let encoded = "";
  for (let i = 0; i < 10; i++) {
    encoded = BASE32[time % 32] + encoded;
    time = Math.floor(time / 32);
  }
  let buffer = 0;
  let bits = 0;
  for (const byte of random) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      encoded += BASE32[(buffer >>> bits) & 31];
    }
    buffer &= (1 << bits) - 1;
  }
  return encoded;
}

export function ulid(): string {
  return encodeUlid(Date.now(), crypto.getRandomValues(new Uint8Array(10)));
}

export function uuidv4(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = Array.from(bytes, byte => byte.toString(16).padStart(2, "0"));
  return `${h.slice(0, 4).join("")}-${h.slice(4, 6).join("")}-${h.slice(6, 8).join("")}-${h.slice(8, 10).join("")}-${h.slice(10).join("")}`;
}
