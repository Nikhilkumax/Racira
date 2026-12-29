import { parseExactJson, printExactJson, type ExactJson } from "./exact-json";
import { decimalIdentity } from "./exact-number";

/** For libraries needing native objects: reject numeric loss before conversion. */
export function readSafeJsonObject(input: string): Record<string, unknown> {
  const root = parseExactJson(input);
  if (root.kind !== "object") throw new Error("Input must be a JSON object");
  const check = (node: ExactJson, path: string): void => {
    if (node.kind === "number") {
      const number = Number(node.raw);
      if (!Number.isFinite(number) || decimalIdentity(node.raw) !== decimalIdentity(String(number))) throw new Error(`Number at ${path} cannot be converted without losing precision`);
    }
    if (node.kind === "array") node.items.forEach((value, i) => check(value, `${path}[${i}]`));
    if (node.kind === "object") node.entries.forEach(([key, value]) => check(value, `${path}[${JSON.stringify(key)}]`));
  };
  check(root, "$");
  return JSON.parse(printExactJson(root)) as Record<string, unknown>;
}
