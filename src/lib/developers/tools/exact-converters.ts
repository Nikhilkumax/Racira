import { parseDocument, isScalar, isMap, isSeq, isAlias, type Node } from "yaml";
import { parseExactJson, printExactJson, type ExactJson } from "./exact-json";
import { decimalIdentity, sourceNumberToJson } from "./exact-number";

export function jsonToYamlExact(input: string): string {
  const root = parseExactJson(input);
  const emit = (node: ExactJson, depth: number): string => {
    const pad = "  ".repeat(depth);
    if (node.kind === "object" && node.entries.length) return node.entries.map(([key, value]) => {
      const complex = value.kind === "object" && value.entries.length || value.kind === "array" && value.items.length;
      return `${pad}${JSON.stringify(key)}:${complex ? "\n" + emit(value, depth + 1) : " " + emit(value, 0)}`;
    }).join("\n");
    if (node.kind === "array" && node.items.length) return node.items.map(value => {
      const complex = value.kind === "object" && value.entries.length || value.kind === "array" && value.items.length;
      return `${pad}-${complex ? "\n" + emit(value, depth + 1) : " " + emit(value, 0)}`;
    }).join("\n");
    return printExactJson(node);
  };
  return emit(root, 0) + "\n";
}

export function yamlToJsonExact(input: string): string {
  if (!input.trim()) throw new Error("Enter a YAML document");
  if (input.length > 2_000_000) throw new Error("YAML input exceeds 2,000,000 characters");
  const doc = parseDocument(input, { version: "1.2", schema: "core", intAsBigInt: true, uniqueKeys: true, merge: false });
  const problem = doc.errors[0] ?? doc.warnings[0];
  if (problem) throw new Error(`Invalid or unsupported YAML: ${problem.message}`);
  if (doc.directives?.yaml.version !== "1.2") throw new Error("Only YAML 1.2 core documents are supported");
  const convert = (node: Node | null, depth: number): ExactJson => {
    if (depth > 256) throw new Error("YAML nesting exceeds 256 levels");
    if (!node) return { kind: "null" };
    if (isAlias(node)) throw new Error("YAML aliases are not supported; expand the value explicitly");
    if (node.tag && !/^tag:yaml.org,2002:(str|int|float|bool|null|seq|map)$/.test(node.tag)) throw new Error("Unsupported YAML tag");
    if (isScalar(node)) {
      if (typeof node.value === "number" || typeof node.value === "bigint") {
        if (node.source === undefined) throw new Error("Numeric source text is unavailable; no rounded conversion was made");
        return { kind: "number", raw: sourceNumberToJson(node.source) };
      }
      if (node.value === null) return { kind: "null" };
      if (typeof node.value === "string") return { kind: "string", value: node.value };
      if (typeof node.value === "boolean") return { kind: "boolean", value: node.value };
      throw new Error("Unsupported YAML scalar");
    }
    if (isSeq(node)) return { kind: "array", items: node.items.map(item => convert(item as Node | null, depth + 1)) };
    if (isMap(node)) {
      const keys = new Set<string>();
      const entries: [string, ExactJson][] = node.items.map(pair => {
        if (!isScalar(pair.key) || typeof pair.key.value !== "string") throw new Error("JSON object keys must be strings; quote YAML numeric or complex keys");
        const key = pair.key.value;
        if (key === "<<" && pair.key.type === "PLAIN") throw new Error("YAML merge keys are not supported; expand the mapping explicitly");
        if (keys.has(key)) throw new Error("Duplicate YAML mapping key");
        keys.add(key); return [key, convert(pair.value as Node | null, depth + 1)];
      });
      return { kind: "object", entries };
    }
    throw new Error("Unsupported YAML node");
  };
  return printExactJson(convert(doc.contents, 0), "  ");
}

export function jsonToCsvExact(input: string): { output: string; info: string } {
  const root = parseExactJson(input);
  const rows = root.kind === "array" ? root.items : [root];
  if (rows.some(row => row.kind !== "object")) throw new Error("CSV input must be an object or an array of objects");
  const maps = rows.map(row => new Map((row as Extract<ExactJson, {kind:"object"}>).entries));
  const columns = [...new Set(maps.flatMap(row => [...row.keys()]))];
  if (rows.length && !columns.length) throw new Error("CSV cannot represent objects with no columns");
  const escape = (text: string) => /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  const cell = (value?: ExactJson) => !value || value.kind === "null" ? "" : value.kind === "string" ? value.value : printExactJson(value);
  const lines = columns.length ? [columns.map(escape).join(","), ...maps.map(row => columns.map(key => escape(cell(row.get(key)))).join(","))] : [];
  return { output: lines.join("\r\n"), info: `${rows.length} rows · ${columns.length} columns` };
}

export function findExactJsonPaths(input: string, query: string): { output: string; info: string } {
  const root = parseExactJson(input), q = query.trim();
  if (!q) return { output: "Enter a search value above.", info: "" };
  const numeric = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(q) ? decimalIdentity(q) : undefined;
  const paths: string[] = [];
  const visit = (node: ExactJson, path: string) => {
    if ((node.kind === "number" && numeric !== undefined && decimalIdentity(node.raw) === numeric)
      || (node.kind === "string" && node.value === q)
      || (node.kind === "boolean" && String(node.value) === q) || (node.kind === "null" && q === "null")) paths.push(path);
    if (node.kind === "array") node.items.forEach((child, i) => visit(child, `${path}[${i}]`));
    if (node.kind === "object") node.entries.forEach(([key, child]) => visit(child, /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`));
  };
  visit(root, "$");
  return { output: paths.length ? paths.join("\n") : "No matches", info: `${paths.length} matches` };
}
