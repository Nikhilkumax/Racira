/** Regression checks for calculator coverage and browser/server boundaries. */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import ts from "typescript";

const root = process.cwd();
const sourceRoot = path.join(root, "src");
const normalize = (file: string) => path.resolve(file).replace(/\\/g, "/");
const modules = new Map<string, { client: boolean; action: boolean; imports: string[] }>();

function localFile(specifier: string, importer: string) {
  if (!specifier.startsWith(".") && !specifier.startsWith("@/")) return;
  if (/\.(?:css|scss|sass|svg|png|jpe?g|webp|gif|woff2?|wasm)(?:\?|$)/.test(specifier)) return;
  const base = specifier.startsWith("@/")
    ? path.join(sourceRoot, specifier.slice(2))
    : path.resolve(path.dirname(importer), specifier);
  const bases = [base, base.replace(/\.js$/, "")];
  for (const value of bases) {
    for (const candidate of [value, ...[".ts", ".tsx", ".js", ".jsx", ".mjs", ".json"].map(ext => value + ext),
      ...["index.ts", "index.tsx", "index.js"].map(name => path.join(value, name))]) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return normalize(candidate);
    }
  }
  // Unused vendored sources elsewhere in the repository have unresolved
  // imports. They cannot introduce a path to an existing calculator registry.
  // Keep the calculator graph strict; normal builds validate active imports.
  assert(!normalize(importer).includes("/domains/calculator/"),
    `Unresolved calculator import: ${specifier} from ${importer}`);
}

function scan(dir: string) {
  for (const name of fs.readdirSync(dir)) {
    const filename = path.join(dir, name);
    if (fs.statSync(filename).isDirectory()) { scan(filename); continue; }
    if (!/\.[cm]?[jt]sx?$/.test(name) || name.endsWith(".d.ts")) continue;
    const text = fs.readFileSync(filename, "utf8");
    const ast = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true,
      /[jt]sx$/.test(name) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const directives = ast.statements.filter(ts.isExpressionStatement)
      .filter(statement => ts.isStringLiteral(statement.expression))
      .map(statement => (statement.expression as ts.StringLiteral).text);
    const imports: string[] = [];
    function add(specifier: string) {
      const file = localFile(specifier, filename);
      if (file && !file.endsWith(".json")) imports.push(file);
    }
    function visit(node: ts.Node) {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const clause = node.importClause;
        const names = clause?.namedBindings;
        const typesOnly = clause?.isTypeOnly || (!clause?.name && names &&
          ts.isNamedImports(names) && names.elements.length > 0 && names.elements.every(spec => spec.isTypeOnly));
        if (!typesOnly) add(node.moduleSpecifier.text);
      } else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
        add(node.moduleSpecifier.text);
      } else if (ts.isCallExpression(node) &&
        (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
          (ts.isIdentifier(node.expression) && node.expression.text === "require")) &&
        node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
        add(node.arguments[0].text);
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
    modules.set(normalize(filename), { client: directives.includes("use client"), action: directives.includes("use server"), imports });
  }
}
scan(sourceRoot);

const registry = normalize(path.join(sourceRoot, "domains/calculator/registry.ts"));
const violations: string[][] = [];
let clients = 0;
for (const [entry, module] of modules) {
  if (!module.client) continue;
  clients++;
  const seen = new Set<string>();
  function visit(file: string, chain: string[]) {
    if (seen.has(file)) return;
    seen.add(file);
    if (file === registry || file.includes("/domains/calculator/registry/")) {
      violations.push(chain); return;
    }
    const current = modules.get(file);
    // Next turns use-server imports into server-action references, rather than
    // including that module's implementation in the browser bundle.
    if (!current || current.action) return;
    for (const dependency of current.imports) visit(dependency, [...chain, dependency]);
  }
  visit(entry, [entry]);
}
assert.equal(violations.length, 0, `Calculator registry in client graph:\n${violations.map(chain => chain.join(" -> ")).join("\n")}`);

const original = fs.readFileSync("src/app/calculator/lazyComponents.tsx", "utf8");
const mappings = new Map([...original.matchAll(/"([^"]+)":\s*\(\)\s*=>\s*import\("([^"]+)"\)/g)]
  .map(match => [match[1], match[2]] as const));
const generated = new Map<string, string>();
for (const file of fs.readdirSync("src/domains/calculator/loading/categories")) {
  const text = fs.readFileSync(`src/domains/calculator/loading/categories/${file}`, "utf8");
  assert(text.startsWith('"use client";'), `Missing client boundary: ${file}`);
  assert(!/ssr\s*:\s*false/.test(text), `SSR disabled in ${file}`);
  for (const match of text.matchAll(/"([^"]+)":\s*dynamic\(\(\)\s*=>\s*import\("([^"]+)"\)/g)) {
    assert(!generated.has(match[1]), `Duplicate generated slug: ${match[1]}`);
    generated.set(match[1], match[2]);
  }
}
assert.deepEqual([...generated].sort(), [...mappings].sort(), "A calculator slug/component mapping changed");
console.log(`Calculator loading checks passed: ${mappings.size} original mappings preserved; ${clients} client roots checked transitively; no calculator registry imports.`);
