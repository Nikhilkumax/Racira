import { parseDocument, isScalar, isMap, isSeq, isAlias, type Node } from "yaml";
import { printExactJson, type ExactJson } from "./exact-json";
import { sourceNumberToJson } from "./exact-number";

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
