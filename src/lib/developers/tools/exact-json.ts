import { decimalIdentity } from "./exact-number";

/** Strict JSON syntax tree. Numeric tokens never pass through IEEE-754 numbers. */
export type ExactJson =
  | { kind: "string"; value: string }
  | { kind: "number"; raw: string }
  | { kind: "boolean"; value: boolean }
  | { kind: "null" }
  | { kind: "array"; items: ExactJson[] }
  | { kind: "object"; entries: [string, ExactJson][] };

export function parseExactJson(text: string): ExactJson {
  let pos = 0;
  const fail = (message: string): never => {
    const before = text.slice(0, pos).split("\n");
    throw new Error(`Invalid JSON: ${message} (line ${before.length}, column ${before.at(-1)!.length + 1})`);
  };
  if (text.length > 2_000_000) fail("input exceeds the 2,000,000 character limit");
  const ws = () => { while (pos < text.length && /[\x20\t\r\n]/.test(text[pos])) pos++; };
  const string = (): string => {
    const start = pos++;
    while (pos < text.length) {
      const ch = text[pos++];
      if (ch === "\\") { pos++; continue; }
      if (ch === '"') {
        try { return JSON.parse(text.slice(start, pos)) as string; }
        catch { return fail("invalid string or escape"); }
      }
    }
    return fail("unterminated string");
  };
  const value = (depth: number): ExactJson => {
    ws();
    if (depth > 256) fail("nesting exceeds 256 levels");
    const ch = text[pos];
    if (ch === '"') return { kind: "string", value: string() };
    if (ch === "{" || ch === "[") {
      pos++; ws();
      const object = ch === "{";
      const end = object ? "}" : "]";
      const entries: [string, ExactJson][] = [], items: ExactJson[] = [], keys = new Set<string>();
      if (text[pos] !== end) while (true) {
        ws();
        if (object) {
          if (text[pos] !== '"') fail("expected a quoted object key");
          const key = string(); ws();
          if (keys.has(key)) fail(`duplicate key ${JSON.stringify(key)}`);
          keys.add(key);
          if (text[pos++] !== ":") fail("expected ':' after key");
          entries.push([key, value(depth + 1)]);
        } else items.push(value(depth + 1));
        ws();
        if (text[pos] === end) break;
        if (text[pos++] !== ",") fail(`expected ',' or '${end}'`);
      }
      pos++;
      return object ? { kind: "object", entries } : { kind: "array", items };
    }
    for (const literal of ["true", "false", "null"] as const) {
      if (text.startsWith(literal, pos)) {
        pos += literal.length;
        return literal === "null" ? { kind: "null" } : { kind: "boolean", value: literal === "true" };
      }
    }
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(pos));
    if (match) { pos += match[0].length; return { kind: "number", raw: match[0] }; }
    return fail("expected a JSON value");
  };
  const result = value(0); ws();
  if (pos !== text.length) fail("unexpected trailing characters");
  return result;
}

export function printExactJson(node: ExactJson, indent = "", depth = 0): string {
  if (node.kind === "number") return node.raw;
  if (node.kind === "null") return "null";
  if (node.kind === "string" || node.kind === "boolean") return JSON.stringify(node.value);
  const object = node.kind === "object";
  const parts = object
    ? node.entries.map(([key, v]) => `${JSON.stringify(key)}:${indent ? " " : ""}${printExactJson(v, indent, depth + 1)}`)
    : node.items.map(v => printExactJson(v, indent, depth + 1));
  const [open, close] = object ? ["{", "}"] : ["[", "]"];
  return !parts.length ? open + close : !indent ? open + parts.join(",") + close
    : open + "\n" + indent.repeat(depth + 1) + parts.join(",\n" + indent.repeat(depth + 1)) + "\n" + indent.repeat(depth) + close;
}

export function exactJsonInfo(node: ExactJson, input: string): string {
  let values = 0, keys = 0;
  const visit = (v: ExactJson) => {
    values++;
    if (v.kind === "array") v.items.forEach(visit);
    if (v.kind === "object") { keys += v.entries.length; v.entries.forEach(([, child]) => visit(child)); }
  };
  visit(node);
  return `Valid JSON · ${values} values · ${keys} keys · ${new TextEncoder().encode(input).length} input bytes`;
}

export function diffExactJson(a: ExactJson, b: ExactJson): string[] {
  const differences: string[] = [];
  const walk = (x: ExactJson, y: ExactJson, path: string) => {
    if (x.kind === "object" && y.kind === "object") {
      const left = new Map(x.entries), right = new Map(y.entries);
      for (const key of new Set([...left.keys(), ...right.keys()])) {
        const at = `${path}[${JSON.stringify(key)}]`;
        if (!left.has(key)) differences.push(`${at}: added ${printExactJson(right.get(key)!)}`);
        else if (!right.has(key)) differences.push(`${at}: removed ${printExactJson(left.get(key)!)}`);
        else walk(left.get(key)!, right.get(key)!, at);
      }
    } else if (x.kind === "array" && y.kind === "array") {
      for (let i = 0; i < Math.max(x.items.length, y.items.length); i++) {
        if (i >= x.items.length) differences.push(`${path}[${i}]: added ${printExactJson(y.items[i])}`);
        else if (i >= y.items.length) differences.push(`${path}[${i}]: removed ${printExactJson(x.items[i])}`);
        else walk(x.items[i], y.items[i], `${path}[${i}]`);
      }
    } else if (x.kind === "number" && y.kind === "number") {
      if (decimalIdentity(x.raw) !== decimalIdentity(y.raw)) differences.push(`${path}: ${x.raw} → ${y.raw}`);
    } else if (printExactJson(x) !== printExactJson(y)) {
      differences.push(`${path}: ${printExactJson(x)} → ${printExactJson(y)}`);
    }
  };
  walk(a, b, "$");
  return differences;
}
