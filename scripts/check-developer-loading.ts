/** Verify every catalog definition and prevent catalog/SEO/registration client leaks. */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import ts from "typescript";
import { tools, publicTools } from "../src/domains/developers/registry";
import { getTool } from "../src/components/developers/tools/registry";
import "../src/lib/developers/tools";

// tsx can use classic JSX for these existing source files. Next supplies its
// own automatic JSX runtime in the application; this is only the Node checker.
(globalThis as typeof globalThis & { React: typeof React }).React = React;

async function main() {
  const manifest = JSON.parse(fs.readFileSync("src/components/developers/tools/definitions/manifest.json", "utf8"));
  assert.deepEqual(Object.keys(manifest).sort(), tools.map(tool => tool.slug).sort(), "Catalog/loader slug mismatch");
  let rendered = 0;
  for (const tool of tools) {
    const file = path.resolve(`src/components/developers/tools/definitions/${tool.slug}.tsx`);
    const module = await import(pathToFileURL(file).href);
    const original = getTool(tool.slug);
    assert(original, `Original definition missing: ${tool.slug}`);
    assert.equal(typeof module.default, "function", `Missing component: ${tool.slug}`);
    assert.equal(module.definition.slug, tool.slug);
    for (const key of ["mode", "live", "hideInput", "inputLabel", "outputLabel", "placeholder", "accept", "readAs", "defaultOptions"] as const) {
      assert.deepEqual(module.definition[key], original[key], `Definition metadata changed: ${tool.slug}.${key}`);
    }
    assert.equal(typeof module.definition.transform, typeof original.transform, `Missing transform: ${tool.slug}`);
    assert.equal(typeof module.definition.customRenderer, typeof original.customRenderer, `Missing renderer: ${tool.slug}`);
    if (publicTools.some(item => item.slug === tool.slug)) {
      const html = renderToString(React.createElement(module.default, {
        toolMeta: { name: tool.name, description: tool.description, icon: React.createElement("svg") },
        categoryName: tool.category, relatedTools: null,
      }));
      assert(html.includes("<h1"), `Missing SSR shell: ${tool.slug}`);
      assert(/<textarea|<input|<button/.test(html), `Missing SSR controls: ${tool.slug}`);
      rendered++;
    }
  }

  const normalize = (file: string) => path.resolve(file).replace(/\\/g, "/");
  const modules = new Map<string, { client: boolean; action: boolean; imports: string[] }>();
  const resolveCache = new Map<string, string | undefined>();
  function resolveLocal(specifier: string, importer: string) {
    if (!specifier.startsWith(".") && !specifier.startsWith("@/")) return;
    if (/\.(css|scss|sass|svg|png|jpe?g|webp|gif|woff2?|wasm)(\?|$)/.test(specifier)) return;
    const base = specifier.startsWith("@/") ? path.resolve("src", specifier.slice(2)) : path.resolve(path.dirname(importer), specifier);
    if (resolveCache.has(base)) return resolveCache.get(base);
    for (const value of [base, base.replace(/\.js$/, "")]) {
      for (const file of [value, ...[".ts", ".tsx", ".js", ".jsx", ".mjs", ".json"].map(ext => value + ext),
        ...["index.ts", "index.tsx", "index.js"].map(name => path.join(value, name))]) {
        if (fs.existsSync(file) && fs.statSync(file).isFile()) {
          const result = normalize(file); resolveCache.set(base, result); return result;
        }
      }
    }
    assert(!normalize(importer).includes("/components/developers/") && !normalize(importer).includes("/lib/developers/"),
      `Unresolved developer import: ${specifier} from ${importer}`);
    resolveCache.set(base, undefined);
  }
  function scan(directory: string) {
    for (const name of fs.readdirSync(directory)) {
      const file = path.join(directory, name);
      if (fs.statSync(file).isDirectory()) { scan(file); continue; }
      if (!/\.[cm]?[jt]sx?$/.test(name) || name.endsWith(".d.ts")) continue;
      const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true,
        /[jt]sx$/.test(name) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      const directives = source.statements.filter(ts.isExpressionStatement)
        .filter(statement => ts.isStringLiteral(statement.expression))
        .map(statement => (statement.expression as ts.StringLiteral).text);
      const imports: string[] = [];
      function add(specifier: string) {
        const resolved = resolveLocal(specifier, file);
        if (resolved) imports.push(resolved);
      }
      function visit(node: ts.Node) {
        if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
          const clause = node.importClause, names = clause?.namedBindings;
          const types = clause?.isTypeOnly || !clause?.name && names && ts.isNamedImports(names) &&
            names.elements.length > 0 && names.elements.every(name => name.isTypeOnly);
          if (!types) add(node.moduleSpecifier.text);
        } else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
          add(node.moduleSpecifier.text);
        } else if (ts.isCallExpression(node) &&
          (node.expression.kind === ts.SyntaxKind.ImportKeyword || ts.isIdentifier(node.expression) && node.expression.text === "require") &&
          node.arguments[0] && ts.isStringLiteral(node.arguments[0])) add(node.arguments[0].text);
        ts.forEachChild(node, visit);
      }
      visit(source);
      modules.set(normalize(file), { client: directives.includes("use client"), action: directives.includes("use server"), imports });
    }
  }
  scan("src");
  const forbidden = ["src/domains/developers/registry.ts", "src/lib/developers/tools/index.tsx",
    "src/components/developers/tools/registry.ts", "src/domains/developers/registry/tool-seo.ts",
    "src/domains/developers/registry/tool-seo.json"].map(normalize);
  const violations: string[][] = [];
  let clients = 0;
  for (const [entry, module] of modules) {
    if (!module.client) continue;
    clients++;
    const seen = new Set<string>();
    function visit(file: string, chain: string[]) {
      if (seen.has(file)) return;
      seen.add(file);
      if (forbidden.includes(file)) { violations.push(chain); return; }
      const item = modules.get(file);
      if (!item || item.action) return;
      for (const dependency of item.imports) visit(dependency, [...chain, dependency]);
    }
    visit(entry, [entry]);
  }
  assert.equal(violations.length, 0, `Developer server data/registration reached from client:\n${violations.map(chain => chain.join(" -> ")).join("\n")}`);
  console.log(`Developer loading checks passed: ${tools.length} catalog slugs/components, ${rendered} public SSR shells, ${clients} client roots checked; no catalog, SEO or registration imports.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
