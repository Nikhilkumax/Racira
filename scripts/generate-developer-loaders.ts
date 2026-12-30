/**
 * Extract per-tool modules from the existing authoritative definitions without
 * rewriting their implementations. Keep registration order (last duplicate
 * wins), and copy only the definition's locally referenced declarations and
 * import bindings. Regenerate after changing an original tool definition:
 *
 * npm run developers:generate-loaders
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import ts from "typescript";
import { DEVELOPER_ALLOWLIST } from "../src/domains/developers/allowlist";

const root = process.cwd();
const sourceDir = path.resolve("src/lib/developers/tools");
const outputDir = "src/components/developers/tools/definitions";
const indexFile = path.join(sourceDir, "index.tsx");
const roots = fs.readdirSync(sourceDir).filter(file => file.endsWith(".tsx"))
  .map(file => path.join(sourceDir, file));
const program = ts.createProgram(roots, {
  noResolve: true, skipLibCheck: true, target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.Preserve,
});
const checker = program.getTypeChecker();
const index = program.getSourceFile(indexFile)!;
const bindings = new Map<string, { file: string; name: string }>();
for (const statement of index.statements) {
  if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) ||
      !statement.moduleSpecifier.text.startsWith("./")) continue;
  const names = statement.importClause?.namedBindings;
  if (!names || !ts.isNamedImports(names)) continue;
  for (const name of names.elements) bindings.set(name.name.text, {
    file: path.resolve(sourceDir, statement.moduleSpecifier.text + ".tsx"),
    name: name.propertyName?.text ?? name.name.text,
  });
}

type Unit = { node: ts.Node; text: string; position: number };
type Definition = { file: string; name: string; node: ts.Node; symbol?: ts.Symbol; group: string };
const definitions = new Map<string, Definition>();
const fileData = new Map<string, {
  source: ts.SourceFile;
  units: Map<ts.Symbol, Unit>;
  variables: Map<string, ts.VariableDeclaration>;
  imports: ts.ImportDeclaration[];
}>();

function fileInfo(file: string) {
  const cached = fileData.get(file);
  if (cached) return cached;
  const source = program.getSourceFile(file)!;
  assert(source, `Missing source: ${file}`);
  const units = new Map<ts.Symbol, Unit>();
  const variables = new Map<string, ts.VariableDeclaration>();
  const imports: ts.ImportDeclaration[] = [];
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) { imports.push(statement); continue; }
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        assert(ts.isIdentifier(declaration.name), `Unsupported top-level destructuring in ${file}`);
        variables.set(declaration.name.text, declaration);
        const symbol = checker.getSymbolAtLocation(declaration.name)!;
        const kind = statement.declarationList.flags & ts.NodeFlags.Const ? "const" :
          statement.declarationList.flags & ts.NodeFlags.Let ? "let" : "var";
        units.set(symbol, { node: declaration, text: `${kind} ${declaration.getText(source)};`, position: declaration.pos });
      }
    } else if ((ts.isFunctionDeclaration(statement) || ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement) || ts.isClassDeclaration(statement)) && statement.name) {
      units.set(checker.getSymbolAtLocation(statement.name)!, {
        node: statement, text: statement.getText(source).replace(/^export\s+/, ""), position: statement.pos,
      });
    }
  }
  const result = { source, units, variables, imports };
  fileData.set(file, result);
  return result;
}

function slugOf(expression: ts.Expression, file: string): string {
  if (ts.isIdentifier(expression)) {
    const variable = fileInfo(file).variables.get(expression.text);
    assert(variable?.initializer, `Unresolved tool ${expression.text} in ${file}`);
    return slugOf(variable.initializer, file);
  }
  if (ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression)) return slugOf(expression.expression, file);
  assert(ts.isObjectLiteralExpression(expression), `Unsupported tool initializer in ${file}: ${expression.getText().slice(0, 80)}`);
  let slug: string | undefined;
  for (const property of expression.properties) {
    if (ts.isSpreadAssignment(property)) slug = slugOf(property.expression, file);
    if (ts.isPropertyAssignment(property) && property.name.getText().replace(/["']/g, "") === "slug") {
      assert(ts.isStringLiteral(property.initializer), `Nonliteral tool slug in ${file}`);
      slug = property.initializer.text;
    }
  }
  assert(slug, `Tool without a slug in ${file}`);
  return slug;
}

for (const statement of index.statements) {
  if (!ts.isExpressionStatement(statement) || !ts.isCallExpression(statement.expression) ||
      statement.expression.expression.getText(index) !== "registerMany") continue;
  const binding = bindings.get(statement.expression.arguments[0].getText(index));
  assert(binding, "Unknown registration group");
  const data = fileInfo(binding.file);
  const array = data.variables.get(binding.name)?.initializer;
  assert(array && ts.isArrayLiteralExpression(array), `Registration is not a literal array: ${binding.name}`);
  for (const element of array.elements) {
    if (ts.isIdentifier(element)) {
      const node = data.variables.get(element.text);
      assert(node?.initializer, `Missing definition ${element.text}`);
      const slug = slugOf(node.initializer, binding.file);
      definitions.set(slug, { file: binding.file, name: element.text, node,
        symbol: checker.getSymbolAtLocation(node.name), group: path.basename(binding.file, ".tsx") });
    } else {
      // The legacy browser group creates its API-test definitions through this
      // factory. Preserve the original call and its dependency closure verbatim.
      assert(ts.isCallExpression(element) && element.expression.getText() === "apiTesterSlug" &&
        element.arguments[0] && ts.isStringLiteral(element.arguments[0]),
      `Unsupported registration entry: ${element.getText()}`);
      definitions.set(element.arguments[0].text, { file: binding.file, name: element.getText(data.source),
        node: element, group: path.basename(binding.file, ".tsx") });
    }
  }
}

const publicSlugs = new Set(DEVELOPER_ALLOWLIST);
for (const slug of publicSlugs) assert(definitions.has(slug), `Public developer tool has no definition: ${slug}`);
const generated = new Map<string, string>();
const metadata: Record<string, { group: string; source: string; definition: string }> = {};
const banner = "// Generated by scripts/generate-developer-loaders.ts; edit the original definition, then regenerate.\n";

function rewriteRelativeImports(text: string, originalFile: string) {
  const ast = ts.createSourceFile(originalFile, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const replacements: { start: number; end: number; text: string }[] = [];
  function visit(node: ts.Node) {
    if (ts.isStringLiteral(node) && node.text.startsWith(".") &&
      ((ts.isImportDeclaration(node.parent) && node.parent.moduleSpecifier === node) ||
        (ts.isCallExpression(node.parent) && node.parent.arguments[0] === node &&
          (node.parent.expression.kind === ts.SyntaxKind.ImportKeyword ||
            ts.isIdentifier(node.parent.expression) && node.parent.expression.text === "require")))) {
      const target = path.resolve(path.dirname(originalFile), node.text);
      const alias = "@/" + path.relative(path.join(root, "src"), target).replace(/\\/g, "/");
      replacements.push({ start: node.getStart(ast), end: node.end, text: JSON.stringify(alias) });
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  for (const item of replacements.sort((a, b) => b.start - a.start)) text = text.slice(0, item.start) + item.text + text.slice(item.end);
  return text;
}

for (const [slug, definition] of definitions) {
  const data = fileInfo(definition.file);
  const used = new Set<ts.Symbol>();
  const selected = new Set<Unit>();
  function visit(node: ts.Node) {
    if (ts.isIdentifier(node)) {
      let symbol = checker.getSymbolAtLocation(node);
      if (ts.isShorthandPropertyAssignment(node.parent)) symbol = checker.getShorthandAssignmentValueSymbol(node.parent) ?? symbol;
      if (symbol && !used.has(symbol)) {
        used.add(symbol);
        const dependency = data.units.get(symbol);
        if (dependency) { selected.add(dependency); visit(dependency.node); }
      }
    }
    ts.forEachChild(node, visit);
  }
  if (definition.symbol) {
    const unit = data.units.get(definition.symbol)!;
    selected.add(unit); used.add(definition.symbol); visit(unit.node);
  } else {
    visit(definition.node);
  }

  const imports: string[] = [];
  for (const statement of data.imports) {
    const clause = statement.importClause;
    if (!clause) { imports.push(statement.getText(data.source)); continue; }
    const defaultUsed = clause.name && used.has(checker.getSymbolAtLocation(clause.name)!);
    const names = clause.namedBindings;
    const namedUsed = names && ts.isNamedImports(names)
      ? names.elements.filter(name => used.has(checker.getSymbolAtLocation(name.name)!)) : [];
    const namespaceUsed = names && ts.isNamespaceImport(names) && used.has(checker.getSymbolAtLocation(names.name)!);
    if (!defaultUsed && !namedUsed.length && !namespaceUsed) continue;
    const pieces: string[] = [];
    if (defaultUsed) pieces.push(clause.name!.text);
    if (namespaceUsed) pieces.push(names!.getText(data.source));
    if (namedUsed.length) pieces.push(`{ ${namedUsed.map(name => name.getText(data.source)).join(", ")} }`);
    imports.push(`import ${clause.isTypeOnly ? "type " : ""}${pieces.join(", ")} from ${statement.moduleSpecifier.getText(data.source)};`);
  }
  const body = [...imports, ...[...selected].sort((a, b) => a.position - b.position).map(unit => unit.text)].join("\n\n");
  generated.set(`${outputDir}/${slug}.tsx`, `"use client";\n\n${banner}` +
    `import { ToolShell, type ToolShellProps } from "@/components/developers/tools/tool-shell";\n\n` +
    rewriteRelativeImports(body, definition.file) +
    `\n\nexport const definition = ${definition.name};\n\n` +
    `export default function SelectedDeveloperTool(props: Omit<ToolShellProps, "tool">) {\n` +
    `  return <ToolShell {...props} tool={definition} />;\n}\n`);
  metadata[slug] = { group: definition.group, source: path.relative(root, definition.file).replace(/\\/g, "/"), definition: definition.name };
}

const entry = (slug: string) => `  ${JSON.stringify(slug)}: dynamic(() => import("./definitions/${slug}"), { loading: () => null }),`;
generated.set("src/components/developers/tools/tool-page-client.tsx", `"use client";\n\n${banner}import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToolShellProps } from "./tool-shell";

type SelectedToolProps = Omit<ToolShellProps, "tool">;
const components: Record<string, ComponentType<SelectedToolProps>> = {
${[...definitions.keys()].filter(slug => publicSlugs.has(slug)).map(entry).join("\n")}
};

// Match the existing development-only hidden-tool policy. Production emits
// neither hidden definitions nor their chunk filename metadata.
if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_SHOW_HIDDEN_TOOLS === "true") {
  Object.assign(components, {
${[...definitions.keys()].filter(slug => !publicSlugs.has(slug)).map(entry).join("\n")}
  });
}

export function ToolPageClient({ slug, ...props }: { slug: string } & SelectedToolProps) {
  const Component = components[slug];
  if (!Component) throw new Error(\`Tool definition not found in registry for: \${slug}\`);
  return <Component key={slug} {...props} />;
}
`);
generated.set(`${outputDir}/manifest.json`, JSON.stringify(metadata, null, 2) + "\n");
const check = process.argv.includes("--check");
for (const [file, text] of generated) {
  if (check) assert(fs.existsSync(file) && fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n") === text.replace(/\r\n/g, "\n"),
    `Developer loader drift: ${file}. Run npm run developers:generate-loaders`);
  else { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }
}
console.log(`Developer loaders ${check ? "verified" : "generated"}: ${definitions.size} definitions, ${publicSlugs.size} production tools; original implementation statements preserved.`);
