import assert from "node:assert/strict";
import { test, mock } from "node:test";
import { gridLayout } from "../grid-layout";
import { encodeUlid, ulid, uuidv4 } from "../identifiers";
import { definition } from "@/components/developers/tools/definitions/uuid-generator";

const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function decodeBase32(text: string): bigint {
  return [...text.toUpperCase()].reduce((n, char) => n * BigInt(32) + BigInt(alphabet.indexOf(char)), BigInt(0));
}

test("grid known answer: preview and exported CSS share all track values", () => {
  const layout = gridLayout("3", "2", "8");
  assert.equal(layout.cells, 6);
  assert.deepEqual(layout.style, {
    display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gridTemplateRows: "repeat(2, 48px)", gap: "8px",
  });
  assert.equal(layout.css, "display: grid;\ngrid-template-columns: repeat(3, minmax(0, 1fr));\ngrid-template-rows: repeat(2, 48px);\ngap: 8px;");
});

test("every supported grid combination stays within the 48-cell bound", () => {
  for (let cols = 1; cols <= 8; cols++) for (let rows = 1; rows <= 6; rows++) for (let gap = 0; gap <= 32; gap++) {
    const layout = gridLayout(cols, rows, gap);
    assert.equal(layout.cells, cols * rows);
    assert.ok(layout.cells <= 48);
    assert.equal(layout.style.gap, `${gap}px`);
    assert.ok(layout.css.includes(`grid-template-rows: ${layout.style.gridTemplateRows};`));
  }
});

test("grid rejects missing, nonfinite, fractional and out-of-range controls before allocation", () => {
  for (const value of ["", " ", "bad", undefined, null, false, {}, NaN, Infinity, -Infinity, -1, 1.5, 1e9]) {
    for (const field of [0, 1, 2]) {
      const values: unknown[] = [3, 2, 8]; values[field] = value;
      assert.throws(() => gridLayout(...values as [unknown, unknown, unknown]), /whole number/);
    }
  }
  assert.throws(() => gridLayout(0, 2, 8), /Cols/);
  assert.throws(() => gridLayout(9, 2, 8), /Cols/);
  assert.throws(() => gridLayout(3, 0, 8), /Rows/);
  assert.throws(() => gridLayout(3, 7, 8), /Rows/);
  assert.throws(() => gridLayout(3, 2, 33), /Gap/);
});

test("ULID known answers cover zero, one, and the full 48-bit/80-bit boundaries", () => {
  assert.equal(encodeUlid(0, new Uint8Array(10)), "0".repeat(26));
  assert.equal(encodeUlid(1, new Uint8Array(10)), "0000000001" + "0".repeat(16));
  assert.equal(encodeUlid(0xffffffffffff, new Uint8Array(10).fill(255)), "7" + "Z".repeat(25));
  const bytes = Uint8Array.from([0, 1, 2, 3, 4, 128, 252, 253, 254, 255]);
  const encoded = encodeUlid(1469922850259, bytes);
  assert.equal(encoded.slice(0, 10), "01ARZ3NDEK");
  assert.equal(decodeBase32(encoded.slice(0, 10)), BigInt(1469922850259));
  const expectedRandom = bytes.reduce((n, byte) => n * BigInt(256) + BigInt(byte), BigInt(0));
  assert.equal(decodeBase32(encoded.slice(10)), expectedRandom);
  assert.match(encoded, /^[0-7][0-9A-HJKMNP-TV-Z]{25}$/);
});

test("ULID rejects invalid timestamp bounds and random byte lengths", () => {
  for (const timestamp of [-1, 0x1000000000000, 1.5, NaN, Infinity]) {
    assert.throws(() => encodeUlid(timestamp, new Uint8Array(10)), /48-bit/);
  }
  for (const length of [0, 9, 11, 16]) {
    assert.throws(() => encodeUlid(0, new Uint8Array(length)), /10 random bytes/);
  }
});

test("ULID production path requests exactly 10 bytes from Web Crypto", () => {
  const now = mock.method(Date, "now", () => 1469922850259);
  const random = mock.method(crypto, "getRandomValues", (array: Uint8Array) => { array.fill(255); return array; });
  try {
    assert.equal(ulid(), "01ARZ3NDEK" + "Z".repeat(16));
    const requested = random.mock.calls[0].arguments[0];
    assert.ok(requested instanceof Uint8Array);
    assert.equal(requested.byteLength, 10);
  } finally { now.mock.restore(); random.mock.restore(); }
});

test("UUID v4 native and fallback paths retain version and variant; fallback known answer", () => {
  assert.match(uuidv4(), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  const descriptor = Object.getOwnPropertyDescriptor(crypto, "randomUUID");
  Object.defineProperty(crypto, "randomUUID", { configurable: true, value: undefined });
  const random = mock.method(crypto, "getRandomValues", (array: Uint8Array) => { array.fill(0); return array; });
  try { assert.equal(uuidv4(), "00000000-0000-4000-8000-000000000000"); }
  finally {
    random.mock.restore();
    if (descriptor) Object.defineProperty(crypto, "randomUUID", descriptor);
    else Reflect.deleteProperty(crypto, "randomUUID");
  }
});

test("generated tool applies case to the complete identifier and supports 1/1000 values", async () => {
  for (const kind of ["v4", "ulid"]) for (const letterCase of ["lower", "upper"]) for (const count of [1, 1000]) {
    const result = await definition.transform!({ input: "", options: { kind, case: letterCase, count } });
    const values = result.output!.split("\n");
    assert.equal(values.length, count);
    for (const value of values) {
      assert.equal(value, letterCase === "upper" ? value.toUpperCase() : value.toLowerCase());
      if (kind === "ulid") {
        assert.equal(value.length, 26);
        assert.ok(Math.abs(Number(decodeBase32(value.slice(0, 10))) - Date.now()) < 5000);
      } else assert.match(value, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    }
  }
});

test("identifier tool rejects invalid count/kind/case options", async () => {
  for (const count of ["", "bad", 0, -1, 1001, 1.5, NaN, Infinity, false]) {
    await assert.rejects(async () => definition.transform!({ input: "", options: { count } }), /Count/);
  }
  await assert.rejects(async () => definition.transform!({ input: "", options: { kind: "unknown" } }), /UUID v4 or ULID/);
  await assert.rejects(async () => definition.transform!({ input: "", options: { case: "unknown" } }), /lowercase/);
});
