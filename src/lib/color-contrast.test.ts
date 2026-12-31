import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";
import { formatContrastRatio } from "./color-contrast";
import { contrastRatio } from "../domains/colors/lib/color";

function source(file: string) {
  return ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}
function find(node: ts.Node, predicate: (n: ts.Node) => boolean): ts.Node | undefined {
  if (predicate(node)) return node;
  return ts.forEachChild(node, (child) => find(child, predicate));
}

test("calculator verdicts and every ratio display retain the failing boundary", () => {
  const tree = source("src/domains/calculator/components/ContrastRatioCalculator.tsx");
  const functions = ["hexToRgb", "relativeLuminance", "calcContrast"].map((name) => {
    const node = find(tree, (n) => ts.isFunctionDeclaration(n) && n.name?.text === name);
    assert.ok(node, name);
    return node.getText(tree);
  }).join("\n");
  const js = ts.transpileModule(functions, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
  const calc = new Function("formatContrastRatio", `${js}; return calcContrast;`)(formatContrastRatio);
  const fail = calc("70787D", "FFFFFF");
  assert.equal(fail.aaNormal, false);
  assert.equal(fail.aaaLarge, false);
  assert.ok(fail.ratio < 4.5);
  assert.equal(fail.breakdown.find((row: { label: string }) => row.label === "Contrast Ratio").value, "4.49:1");
  assert.equal(fail.summaryStats[0].value, "4.49:1");
  for (const [hex, flag] of [["949494", "aaLarge"], ["767676", "aaNormal"], ["595959", "aaaNormal"]]) {
    assert.equal(calc(hex, "FFFFFF")[flag], true);
  }
});

test("Accessible Palette Generator rejects a failing random draw before accepting five passing ones", () => {
  const tree = source("src/domains/colors/registry/impl/extra2.tsx");
  const component = find(tree, (n) => ts.isFunctionDeclaration(n) && n.name?.text === "AccessiblePaletteGenerator")!;
  const effect = find(component, (n) => ts.isCallExpression(n) && n.expression.getText(tree) === "useEffect") as ts.CallExpression;
  const js = ts.transpileModule(`const effect = ${effect.arguments[0].getText(tree)};`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
  let draws = 0;
  let results: string[] = [];
  new Function("bg", "randomHex", "contrastRatio", "setColors", `${js}; effect();`)(
    "#FFFFFF", () => draws++ === 0 ? "#70787D" : "#767676", contrastRatio, (colors: string[]) => { results = colors; },
  );
  assert.equal(draws, 6);
  assert.deepEqual(results, Array(5).fill("#767676"));
});
