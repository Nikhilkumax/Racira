import { parseExactJson, type ExactJson } from "./exact-json";

export function jsonToTypescriptExact(input: string, requestedName = "Root"): { output: string; info: string } {
  const root = parseExactJson(input);
  const used = new Set<string>(), shapes = new Map<string, string>(), declarations: string[] = [];
  const allocate = (hint: string) => {
    let base = hint.split(/[^a-zA-Z0-9_$]+/).filter(Boolean).map(s => s[0].toUpperCase() + s.slice(1)).join("") || "Root";
    if (!/^[a-zA-Z_$]/.test(base)) base = "Type" + base;
    if (/^(Array|Object|String|Number|Boolean|Function|Date|Promise|Record|Map|Set|Symbol|BigInt|Unknown|Never|Any|Null|Undefined|Constructor|Awaited|Partial|Required|Readonly|Pick|Omit|Exclude|Extract|ReturnType|InstanceType|Parameters|ThisType)$/.test(base)) base += "Type";
    let name = base, suffix = 2;
    while (used.has(name)) name = base + suffix++;
    used.add(name); return name;
  };
  const rootName = allocate(requestedName);
  const infer = (node: ExactJson, hint: string, forced?: string): string => {
    if (node.kind === "null") return "null";
    if (node.kind === "string" || node.kind === "number" || node.kind === "boolean") return node.kind;
    if (node.kind === "array") {
      const types = [...new Set(node.items.map(item => infer(item, hint)))];
      return !types.length ? "unknown[]" : types.length > 1 ? `(${types.join(" | ")})[]` : `${types[0]}[]`;
    }
    const fields = node.entries.map(([key, child]) => [key, infer(child, key)] as const);
    const signature = JSON.stringify([...fields].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
    if (!forced && shapes.has(signature)) return shapes.get(signature)!;
    const name = forced ?? allocate(hint);
    shapes.set(signature, name);
    declarations.push(`export interface ${name} {\n${fields.map(([key, type]) => `  ${JSON.stringify(key)}: ${type};`).join("\n")}\n}`);
    return name;
  };
  const inferred = infer(root, rootName, root.kind === "object" ? rootName : undefined);
  if (root.kind !== "object") declarations.push(`export type ${rootName} = ${inferred};`);
  return { output: declarations.join("\n\n") + "\n", info: `Root type: ${rootName}. Inferred from this sample; empty arrays use unknown[].` };
}
