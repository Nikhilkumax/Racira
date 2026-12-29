import { parse, type AnyNode, type Node, type Program, type Pattern } from "acorn";

type Edit = { start: number; end: number; text: string };
const unsupported: (message: string) => never = message => { throw new Error(`Unsupported module syntax: ${message}`); };
const isNode = (value: unknown): value is AnyNode => !!value && typeof value === "object"
  && "type" in value && "start" in value && "end" in value;
function walk(node: AnyNode, visit: (node: AnyNode, functionDepth: number) => void, depth = 0): void {
  visit(node, depth);
  const next = depth + (node.type === "FunctionDeclaration" || node.type === "FunctionExpression" ? 1 : 0);
  for (const value of Object.values(node)) {
    if (isNode(value)) walk(value, visit, next);
    else if (Array.isArray(value)) for (const child of value) if (isNode(child)) walk(child, visit, next);
  }
}
function parsed(input: string, sourceType: "script" | "module"): Program {
  try { return parse(input, { ecmaVersion: "latest", sourceType }); }
  catch (error) { throw new Error(`Cannot parse ${sourceType === "module" ? "ES module" : "CommonJS script"}: ${error instanceof Error ? error.message : String(error)}`); }
}
function apply(input: string, edits: Edit[]): string {
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    input = input.slice(0, edit.start) + edit.text + input.slice(edit.end);
  }
  return input;
}
function names(pattern: Pattern | AnyNode): string[] {
  if (pattern.type === "Identifier") return [pattern.name];
  if (pattern.type === "ObjectPattern") return pattern.properties.flatMap(p => names(p.type === "RestElement" ? p.argument : p.value));
  if (pattern.type === "ArrayPattern") return pattern.elements.flatMap(p => p ? names(p) : []);
  if (pattern.type === "RestElement") return names(pattern.argument);
  if (pattern.type === "AssignmentPattern") return names(pattern.left);
  return [];
}

/** A deliberately bounded converter. Source is parsed, never evaluated. */
export function convertModules(input: string, direction: "to-cjs" | "to-esm"): string {
  const ast = parsed(input, direction === "to-cjs" ? "module" : "script");
  const identifiers = new Set<string>();
  walk(ast, node => { if (node.type === "Identifier") identifiers.add(node.name); });
  let serial = 0;
  const fresh = () => {
    let name: string;
    do { name = `__raciraModule${serial++}`; } while (identifiers.has(name));
    identifiers.add(name);
    return name;
  };
  const slice = (node: Node) => input.slice(node.start, node.end);
  const edits: Edit[] = [];
  const edit = (node: Node, text: string) => edits.push({ start: node.start, end: node.end, text });
  let output: string;
  if (direction === "to-cjs") {
    const imports: string[] = [], exports = new Map<string, string>(), bindings = new Map<string, string>();
    const readOnly = new Set<string>();
    for (const statement of ast.body) {
      const declaration = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
      if (declaration?.type === "VariableDeclaration") for (const d of declaration.declarations) {
        for (const name of names(d.id)) bindings.set(name, declaration.kind);
      }
      if ((declaration?.type === "FunctionDeclaration" || declaration?.type === "ClassDeclaration") && declaration.id) {
        bindings.set(declaration.id.name, "declaration");
      }
    }
    const addExport = (name: string, local: string) => {
      if (name === "__esModule") unsupported("__esModule is reserved for interop metadata");
      exports.set(name, local);
      readOnly.add(local);
    };
    for (const statement of ast.body) {
      if (statement.type === "ImportDeclaration") {
        if (statement.attributes.length) unsupported("import attributes");
        const source = JSON.stringify(statement.source.value);
        if (!statement.specifiers.length) imports.push(`require(${source});`);
        else {
          const ns = fresh();
          imports.push(`const ${ns} = require(${source});`);
          for (const spec of statement.specifiers) {
            const local = spec.local.name;
            readOnly.add(local);
            bindings.set(local, "import");
            if (spec.type === "ImportDefaultSpecifier") {
              imports.push(`if (${ns} && ${ns}[Symbol.toStringTag] === "Module" && !Object.prototype.hasOwnProperty.call(${ns}, "default")) throw new Error("Dependency has no default export");`);
              imports.push(`const ${local} = ${ns} && ${ns}[Symbol.toStringTag] === "Module" ? ${ns}.default : ${ns};`);
            } else if (spec.type === "ImportNamespaceSpecifier") {
              // CommonJS namespaces and native ESM namespaces differ. Refuse rather than guess.
              unsupported("namespace imports; use supported default or named imports");
            } else {
              const name = spec.imported.type === "Identifier" ? spec.imported.name : spec.imported.value;
              imports.push(`if (!Object.prototype.hasOwnProperty.call(${ns}, ${JSON.stringify(name)})) throw new Error("Dependency is missing the requested named export");`);
              imports.push(`const ${local} = ${ns}[${JSON.stringify(name)}];`);
            }
          }
        }
        edit(statement, "");
      } else if (statement.type === "ExportAllDeclaration") unsupported("re-exports");
      else if (statement.type === "ExportNamedDeclaration") {
        if (statement.source || statement.attributes.length) unsupported("re-exports or export attributes");
        if (statement.declaration) {
          const d = statement.declaration;
          if (d.type === "VariableDeclaration") {
            if (d.kind !== "const") unsupported("mutable exports; only export const is supported");
            for (const entry of d.declarations) {
              if (entry.id.type !== "Identifier") unsupported("destructured export declarations");
              addExport(entry.id.name, entry.id.name);
            }
          } else if (d.type === "FunctionDeclaration" || d.type === "ClassDeclaration") {
            addExport(d.id.name, d.id.name);
          } else unsupported("this export declaration");
          edits.push({ start: statement.start, end: d.start, text: "" });
        } else {
          for (const spec of statement.specifiers) {
            if (spec.local.type !== "Identifier") unsupported("non-identifier export binding");
            const kind = bindings.get(spec.local.name);
            if (!kind || kind === "let" || kind === "var") unsupported("exports must reference const, import, function or class bindings");
            addExport(String(spec.exported.type === "Identifier" ? spec.exported.name : spec.exported.value), spec.local.name);
          }
          edit(statement, "");
        }
      } else if (statement.type === "ExportDefaultDeclaration") {
        const d = statement.declaration;
        if ((d.type === "FunctionDeclaration" || d.type === "ClassDeclaration") && d.id) {
          addExport("default", d.id.name);
          edits.push({ start: statement.start, end: d.start, text: "" });
        } else {
          const local = fresh();
          addExport("default", local);
          // A default property preserves inferred names of anonymous functions/classes.
          edit(statement, `const ${local} = ({ default: (${slice(d)}) }).default;`);
        }
      }
    }
    walk(ast, (node, depth) => {
      if (node.type === "ImportExpression" || node.type === "MetaProperty") unsupported("dynamic import or import.meta");
      // Reject all await expressions conservatively (async functions without await still work).
      if (node.type === "AwaitExpression") unsupported("await; asynchronous module conversion is not supported");
      if (node.type === "ThisExpression" && depth === 0) unsupported("top-level/lexical this");
      if (node.type === "Identifier" && ["require", "exports", "module", "__filename", "__dirname", "arguments", "Object", "Symbol", "globalThis", "eval"].includes(node.name)) {
        unsupported(`wrapper-sensitive identifier ${node.name}`);
      }
      if (node.type === "AssignmentExpression" || node.type === "UpdateExpression") {
        const target = node.type === "AssignmentExpression" ? node.left : node.argument;
        if (names(target).some(name => readOnly.has(name))) unsupported("writes to imported/exported bindings");
      }
    });
    const descriptors = [...exports].map(([name, local]) => `Object.defineProperty(exports, ${JSON.stringify(name)}, { enumerable: true, get: () => ${local} });`);
    output = ['"use strict";', 'Object.defineProperty(exports, "__esModule", { value: true });', 'Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });', ...imports, ...descriptors, apply(input, edits)].join("\n");
    parsed(output, "script");
  } else {
    const allowedWrapperIdentifiers = new Set<number>();
    const exports = new Map<string, string>();
    const namespace = fresh(), requireFactory = fresh();
    let defaultLocal: string | undefined, usesRequire = false;
    for (const statement of ast.body) {
      if (statement.type !== "ExpressionStatement" || statement.expression.type !== "AssignmentExpression") continue;
      const assignment = statement.expression, left = assignment.left;
      if (left.type !== "MemberExpression" || left.computed || left.object.type !== "Identifier" || left.property.type !== "Identifier") continue;
      const isDefault = left.object.name === "module" && left.property.name === "exports";
      const isNamed = left.object.name === "exports";
      if (!isDefault && !isNamed) continue;
      if (assignment.operator !== "=") unsupported("compound export assignments");
      if (isDefault && (defaultLocal || exports.size || statement !== ast.body.at(-1))) unsupported("module.exports must be one final assignment, without named assignments");
      if (isNamed && (defaultLocal || exports.has(left.property.name) || ["default", "__esModule", "__proto__"].includes(left.property.name))) unsupported("repeated, mixed or reserved export assignments");
      allowedWrapperIdentifiers.add(left.object.start);
      allowedWrapperIdentifiers.add(left.property.start);
      const local = fresh();
      // Assignment to an object property does not infer an anonymous function name.
      let replacement = `const ${local} = (0, (${slice(assignment.right)}));`;
      if (isDefault) defaultLocal = local;
      else {
        exports.set(left.property.name, local);
        replacement += `\n${namespace}[${JSON.stringify(left.property.name)}] = ${local};`;
      }
      edit(statement, replacement);
    }
    walk(ast, node => {
      if (node.type === "CallExpression" && node.callee.type === "Identifier" && node.callee.name === "require") {
        if (node.optional || node.arguments.length !== 1 || node.arguments[0].type !== "Literal" || typeof node.arguments[0].value !== "string") unsupported("require must have one literal string argument");
        usesRequire = true;
        allowedWrapperIdentifiers.add(node.callee.start);
      }
    });
    walk(ast, node => {
      if (node.type === "ThisExpression" || node.type === "ImportExpression" || node.type === "MetaProperty" || node.type === "WithStatement") unsupported("this, dynamic import, meta properties or with");
      if (node.type === "UnaryExpression" && node.operator === "delete") unsupported("delete across the CommonJS/ESM strict-mode boundary");
      if ((node.type === "ForInStatement" || node.type === "ForOfStatement") && node.left.type !== "VariableDeclaration") unsupported("loop assignments without a local declaration");
      if (node.type === "MemberExpression") {
        const property = node.property.type === "Identifier" && !node.computed ? node.property.name
          : node.property.type === "Literal" ? node.property.value : undefined;
        if (property === "caller" || property === "callee") unsupported("caller/callee reflection across the strict-mode boundary");
      }
      if (node.type === "Identifier" && ["require", "exports", "module", "__filename", "__dirname", "arguments", "eval"].includes(node.name) && !allowedWrapperIdentifiers.has(node.start)) unsupported(`unsupported use of ${node.name}`);
      if (node.type === "UpdateExpression") unsupported("variable updates in potentially non-strict CommonJS");
      if (node.type === "AssignmentExpression" && !edits.some(e => e.start <= node.start && e.end >= node.end && node.left.type === "MemberExpression" && allowedWrapperIdentifiers.has(node.left.object.start))) unsupported("assignments other than supported top-level exports");
    });
    const prefix = usesRequire ? `import { createRequire as ${requireFactory} } from "node:module";\nconst require = ${requireFactory}(import.meta.url);\n` : "";
    const suffix = defaultLocal ? `export default ${defaultLocal};` : [
      ...[...exports].map(([name, local]) => `export { ${local} as ${name} };`),
      `export default ${namespace};`,
    ].join("\n");
    output = prefix + (defaultLocal ? "" : `const ${namespace} = {};\n`) + apply(input, edits) + "\n" + suffix;
    parsed(output, "module");
  }
  return output;
}
