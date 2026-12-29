import JSON5 from "json5";
import { parseExpressionAt, type Expression } from "acorn";
import { parseExactJson, printExactJson, type ExactJson } from "./exact-json";
import { sourceNumberToJson } from "./exact-number";

export function objectLiteralToJson(input: string): string {
  try {
    if (input.length > 2_000_000) throw new Error("Input exceeds 2,000,000 characters");
    // Strict JSON takes the shared lossless route first. JSON5 is used below
    // only to validate its grammar; its rounded numeric values are never read.
    try {
      const strict = parseExactJson(input);
      if (strict.kind !== "object" && strict.kind !== "array") throw new Error("Expected an object or array");
      return printExactJson(strict, "  ");
    } catch { /* JSON5 may have comments, single quotes or unquoted keys. */ }
    const grammarOnly: unknown = JSON5.parse(input);
    if (!grammarOnly || typeof grammarOnly !== "object") throw new Error("Expected an object or array");
    const tree = parseExpressionAt(input, 0, { ecmaVersion: "latest" }) as unknown as Expression;
    const convert = (node: Expression, depth: number): ExactJson => {
      if (depth > 256) throw new Error("Nesting exceeds 256 levels");
      if (node.type === "Literal") {
        const raw = input.slice(node.start!, node.end!);
        if (typeof node.value === "number") return { kind: "number", raw: sourceNumberToJson(raw) };
        if (typeof node.value === "string") return { kind: "string", value: node.value };
        if (typeof node.value === "boolean") return { kind: "boolean", value: node.value };
        if (node.value === null) return { kind: "null" };
      }
      if (node.type === "UnaryExpression" && (node.operator === "+" || node.operator === "-") && node.argument.type === "Literal" && typeof node.argument.value === "number") {
        return { kind: "number", raw: sourceNumberToJson(node.operator + input.slice(node.argument.start!, node.argument.end!)) };
      }
      if (node.type === "ArrayExpression") return { kind: "array", items: node.elements.map(item => {
        if (!item || item.type === "SpreadElement") throw new Error("Array holes and spreads are unsupported");
        return convert(item, depth + 1);
      }) };
      if (node.type === "ObjectExpression") {
        const keys = new Set<string>();
        const entries: [string, ExactJson][] = node.properties.map(property => {
          if (property.type !== "Property" || property.kind !== "init" || property.method || property.computed || property.shorthand) throw new Error("Only literal properties are supported");
          const key = property.key.type === "Identifier" ? property.key.name : property.key.type === "Literal" && typeof property.key.value === "string" ? property.key.value : undefined;
          if (key === undefined) throw new Error("Unsupported property name");
          if (keys.has(key)) throw new Error(`Duplicate key ${JSON.stringify(key)}`);
          keys.add(key); return [key, convert(property.value as Expression, depth + 1)];
        });
        return { kind: "object", entries };
      }
      throw new Error("Functions, expressions, NaN and Infinity cannot be represented as JSON literals");
    };
    return printExactJson(convert(tree, 0), "  ");
  } catch (error) {
    throw new Error(`Only JSON5 object or array literals are supported; functions, calls and expressions are not allowed. ${error instanceof Error ? error.message : String(error)}`);
  }
}
