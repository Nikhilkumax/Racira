import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { parse } from "acorn";
import { objectLiteralToJson } from "../object-literal";
import { convertModules } from "../module-converter";
import { encodeQuotedPrintable, decodeQuotedPrintable } from "../quoted-printable";
import { securityTools } from "../security";

test("JSON5 literals support comments, quotes, trailing commas and large objects", () => {
  assert.equal(objectLiteralToJson("{name:'Ada', /* note */ active:true,}"), '{\n  "name": "Ada",\n  "active": true\n}');
  assert.deepEqual(JSON.parse(objectLiteralToJson("[{hex:0xff}, {text:'नमस्ते 😀'}]")), [{ hex: 255 }, { text: "नमस्ते 😀" }]);
  const large = { rows: Array.from({ length: 10000 }, (_, id) => ({ id, text: "é😀" })) };
  assert.deepEqual(JSON.parse(objectLiteralToJson(JSON.stringify(large))), large);
});
test("JS object conversion rejects executable expressions and non-JSON values without effects", () => {
  const sentinel = "__raciraLiteralExecuted";
  for (const input of ["", "{", "{a:()=>1}", "{a:function(){return 1}}", "{a:1+2}", "{a:Infinity}", "{a:NaN}", "null", "42",
    `({a:(globalThis.${sentinel}=true)})`, `{a:(fetch('https://example.invalid/private'),true)}`, "{get a(){return 1}}", "{a:new Date()}"]) {
    assert.throws(() => objectLiteralToJson(input), /Only JSON5 object or array literals/);
  }
  assert.equal((globalThis as Record<string, unknown>)[sentinel], undefined);
  assert.equal(JSON.parse(objectLiteralToJson('{"__proto__":{"a":1}}')).__proto__.a, 1);
  assert.equal(({} as Record<string, unknown>).a, undefined);
});

const jwt = securityTools.find(t => t.slug === "jwt-generator")!;
for (const [label, input, secret] of [
  ["normal", '{"sub":"ada"}', "secret"],
  ["Unicode", '{"name":"नमस्ते café 😀"}', "密钥🔑"],
  ["empty", "", "secret"],
  ["large", JSON.stringify({ text: "é😀".repeat(60000) }), "large-test-key"],
]) test(`JWT ${label}: exact independent Node HMAC match`, async () => {
  const result = await jwt.transform!({ input, options: { algo: "HS256", secret } });
  const [h, p, sig] = result.output.split(".");
  assert.deepEqual(JSON.parse(Buffer.from(p, "base64url").toString()), input ? JSON.parse(input) : {});
  assert.equal(sig, createHmac("sha256", secret).update(h + "." + p).digest("base64url"));
  assert.equal(Buffer.from(sig, "base64url").length, 32);
});
test("JWT known token, unsigned form and invalid payload rejection", async () => {
  const input = '{"sub":"user-1042","role":"admin","exp":1798761600}';
  const signed = await jwt.transform!({ input, options: { algo: "HS256", secret: "secret" } });
  assert.equal(signed.output, "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTEwNDIiLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3OTg3NjE2MDB9.UNpi4iFoyJ5E5CiApSI3t8_E0QFlBLDw7dyDDxjY1WI");
  assert.equal((await jwt.transform!({ input: "", options: { algo: "none" } })).output, "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.e30.");
  for (const input of ["{", "null", "[]", '"text"', "1"]) await assert.rejects(async () => jwt.transform!({ input, options: {} }), /Payload must/);
});

test("quoted-printable UTF-8 vectors and lowercase escapes", () => {
  assert.equal(encodeQuotedPrintable("café"), "caf=C3=A9");
  assert.equal(decodeQuotedPrintable("caf=C3=A9"), "café");
  assert.equal(decodeQuotedPrintable("=c3=a9 =F0=9f=98=80"), "é 😀");
  assert.equal(decodeQuotedPrintable("hello=\r\nworld"), "helloworld");
  assert.equal(decodeQuotedPrintable("hello=\nworld"), "helloworld");
  assert.equal(encodeQuotedPrintable("a \t=\n"), "a=20=09=3D\n");
  assert.equal(encodeQuotedPrintable("one\r\ntwo"), "one\r\ntwo");
  assert.equal(decodeQuotedPrintable("=EF=BB=BFhello"), "\uFEFFhello");
  assert.equal(encodeQuotedPrintable(""), "");
  assert.equal(decodeQuotedPrintable(""), "");
});
test("quoted-printable wraps at 76 without splitting byte escapes or altering data", () => {
  assert.equal(encodeQuotedPrintable("a".repeat(100)), "a".repeat(75) + "=\r\n" + "a".repeat(25));
  for (const input of ["a".repeat(76), "é😀".repeat(20000), "a".repeat(74) + "é\r\nline \t\n"]) {
    const encoded = encodeQuotedPrintable(input);
    assert.ok(encoded.split(/\r\n|\r|\n/).every(line => line.length <= 76));
    assert.ok(encoded.split(/\r\n|\r|\n/).every(line => !/=[0-9a-f]$/i.test(line)));
    assert.equal(decodeQuotedPrintable(encoded), input);
  }
  for (const invalid of ["=", "=X1", "=A", "=FF", "café", "\u0000"]) assert.throws(() => decodeQuotedPrintable(invalid), /Invalid quoted-printable|not valid UTF-8|must be ASCII/);
});

// Files are created in this test's own uniquely allocated temp output, never in user source.
const dir = mkdtempSync(join(tmpdir(), "racira-developer-batch1-"));
const req = createRequire(pathToFileURL(join(dir, "runner.cjs")));
let serial = 0;
async function compareEsm(source: string) {
  const id = serial++, original = join(dir, `original-${id}.mjs`), converted = join(dir, `converted-${id}.cjs`);
  const output = convertModules(source, "to-cjs");
  parse(output, { ecmaVersion: "latest", sourceType: "script" });
  writeFileSync(original, source); writeFileSync(converted, output);
  return { original: await import(pathToFileURL(original).href), converted: req(converted), output, originalPath: original, convertedPath: converted };
}
async function compareCjs(source: string) {
  const id = serial++, original = join(dir, `original-${id}.cjs`), converted = join(dir, `converted-${id}.mjs`);
  const output = convertModules(source, "to-esm");
  parse(output, { ecmaVersion: "latest", sourceType: "module" });
  writeFileSync(original, source); writeFileSync(converted, output);
  return { original: req(original), converted: await import(pathToFileURL(converted).href), output };
}
test("ESM constants, aliases, functions and default values parse and behave like native ESM", async () => {
  const { original, converted } = await compareEsm('export const x=1, text="export const unchanged"; export function add(a,b){return a+b+x;} const local=7; export { local as renamed }; export default {label:"Ada"};');
  assert.equal(converted.x, original.x); assert.equal(converted.text, original.text);
  assert.equal(converted.add(2, 3), original.add(2, 3)); assert.equal(converted.renamed, original.renamed);
  assert.deepEqual(converted.default, original.default);
  const fn = await compareEsm("export default function(){ return 42; }");
  assert.equal(fn.converted.default(), fn.original.default());
  assert.equal(fn.converted.default.name, fn.original.default.name);
  const collision = await compareEsm("const __raciraModule0 = 9; export default __raciraModule0;");
  assert.equal(collision.converted.default, 9);
});
test("ESM default/named/side-effect imports preserve Node dependency interoperability", async () => {
  writeFileSync(join(dir, "dep.cjs"), 'exports.__esModule=true; exports.default="not the whole object"; exports.n=4; exports.add=(a,b)=>a+b;');
  writeFileSync(join(dir, "dep.mjs"), 'export const n=6; export default 11;');
  for (const source of [
    'import thing, {add as sum, n} from "./dep.cjs"; export default {value:thing.n, sum:sum(n,3)};',
    'import thing, {n as value} from "./dep.mjs"; export const total=thing+value;',
    'import "./dep.cjs"; export default 2;',
  ]) {
    const result = await compareEsm(source);
    // Run the dependency interop comparison in vanilla Node: the tsx loader changes
    // require(.mjs) into a transpiled CommonJS dependency, unlike native Node.
    const comparison = JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", `
      import { createRequire } from 'node:module';
      const require = createRequire(${JSON.stringify(pathToFileURL(result.convertedPath).href)});
      const original = await import(${JSON.stringify(pathToFileURL(result.originalPath).href)});
      const converted = require(${JSON.stringify(result.convertedPath)});
      console.log(JSON.stringify({ original: {...original}, converted: {...converted} }));
    `], { encoding: "utf8" }));
    assert.deepEqual(comparison.converted, comparison.original);
  }
});
test("CommonJS default and named exports, aliases and require execute as valid Node ESM", async () => {
  writeFileSync(join(dir, "common-dep.cjs"), 'module.exports={n:5,add:(a,b)=>a+b};');
  const result = await compareCjs('const {add:sum,n}=require("./common-dep.cjs"); module.exports={answer:sum(n,2)};');
  assert.deepEqual(result.converted.default, result.original);
  const named = await compareCjs('exports.answer=42; exports.add=function(a,b){return a+b;};');
  assert.equal(named.converted.answer, named.original.answer);
  assert.equal(named.converted.add(2, 3), named.original.add(2, 3));
  assert.equal(named.converted.add.name, named.original.add.name);
  assert.equal(named.converted.default.answer, 42);
});
test("module converter rejects unsupported syntax clearly instead of corrupting source", () => {
  for (const source of ['export let n=1;', 'export * from "x";', 'export {x} from "x";', 'import * as ns from "x";', 'export const {a}={a:1};', 'await call();', 'import("x");', 'export const a=import.meta.url;', 'export function f(){} f=1;', 'const value=this;', 'const Object=1; export default Object;']) {
    assert.throws(() => convertModules(source, "to-cjs"), /Unsupported module syntax|Cannot parse/);
  }
  for (const source of ['module.exports=1; exports.x=2;', 'exports.x=1; exports.x=2;', 'if (true) module.exports=1;', 'const x=require(name);', 'module.exports+=1;', 'module.exports=__filename;', 'exports.f=function(){return this};', 'module.exports=1; sideEffect();', 'let x=1; x++; module.exports=x;', 'const x=Object.freeze({a:1}); module.exports=delete x.a;', 'for(leaked of [1]){} module.exports=1;', 'function f(){} module.exports=f.caller;']) {
    assert.throws(() => convertModules(source, "to-esm"), /Unsupported module syntax|Cannot parse/);
  }
  assert.throws(() => convertModules("export const =", "to-cjs"), /Cannot parse/);
  assert.doesNotThrow(() => parse(convertModules("", "to-cjs"), { ecmaVersion: "latest" }));
  assert.doesNotThrow(() => parse(convertModules("", "to-esm"), { ecmaVersion: "latest", sourceType: "module" }));
});
test("module conversion handles a large static module", async () => {
  const source = Array.from({ length: 2000 }, (_, i) => `export const item${i}=${i};`).join("\n");
  const output = convertModules(source, "to-cjs");
  assert.equal(parse(output, { ecmaVersion: "latest" }).body.length, 4003);
  const compared = await compareEsm(source);
  assert.equal(compared.converted.item1999, compared.original.item1999);
  assert.equal(Object.keys(compared.converted).length, 2000);
});
