// Pure JSON conversion helpers; YAML parsing is isolated in exact-yaml.ts.
import { parseExactJson, printExactJson, type ExactJson } from "./exact-json";
import { decimalIdentity } from "./exact-number";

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
