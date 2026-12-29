import test from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { parseExactJson, printExactJson, diffExactJson } from "../exact-json";
import { csvToJsonExact } from "../csv-json";
import { jsonToTypescriptExact } from "../json-typescript";
import { ResultInfo } from "@/components/developers/tools/result-info";
import { jsonTools } from "../json";
import "../index";
import { getTool } from "@/components/developers/tools/registry";
import { DEVELOPER_ALLOWLIST } from "@/domains/developers/allowlist";
import { infoCases } from "../../../../../e2e/developers-info-cases";

const huge = '900719925474099312345678901234567890', decimal = '0.1234567890123456789012345678901234567890';
test("formatter and validator preserve numeric lexemes at every indentation and root", async () => {
  for (const slug of ["json-formatter", "json-validator"]) for (const indent of ["2", "4", "tab", "0"]) {
    const tool = jsonTools.find(t => t.slug === slug)!;
    const input = `{"n":${huge},"d":${decimal},"exponent":1.234567890123456789e+999,"negative":-0}`;
    const result = await tool.transform!({ input, options: { indent } });
    for (const token of [huge, decimal, '1.234567890123456789e+999', '-0']) assert.ok(result.output.includes(token));
    assert.match(result.info!, /Valid JSON/);
    for (const scalar of [huge, decimal, 'null', '[]', '"é😀"']) assert.equal((await tool.transform!({ input: scalar, options: { indent } })).output, scalar);
  }
});
test("strict JSON rejects invalid, empty and duplicate-key inputs with clear locations", () => {
  for (const input of ['', ' ', '{', '[1,]', '{"a":1,}', '{a:1}', '01', '1.', '1e', 'NaN', 'Infinity', '+1', '[true false]', 'truex', '"bad\nstring"', '"\\x41"', '"unterminated', '/*comment*/1', '\uFEFF{}']) {
    assert.throws(() => parseExactJson(input), /Invalid JSON:.*line \d+, column \d+/);
  }
  for (const input of ['{"a":1,"a":2}', '{"a":1,"\\u0061":2}', '{"nested":{"__proto__":1,"__proto__":2}}']) assert.throws(() => parseExactJson(input), /duplicate key/);
});
test("formatter and validator surface invalid, empty and duplicate-key errors", async () => {
  for (const slug of ["json-formatter", "json-validator"]) {
    const tool = jsonTools.find(t => t.slug === slug)!;
    for (const input of ["", "{", '{"a":1,"a":2}', '[1,]']) {
      await assert.rejects(async () => tool.transform!({ input, options: {} }), /Invalid JSON:.*line \d+, column \d+/);
    }
  }
});
test("lossless JSON matches native JSON for representable values and escaped keys", () => {
  const values = [null, true, false, 0, -2.25, '"\\\n\t😀', [], {}, { '__proto__': null, 'a.b': [1, null, { 'é': 'value' }] }];
  for (const v of values) assert.deepEqual(JSON.parse(printExactJson(parseExactJson(JSON.stringify(v)), "\t")), JSON.parse(JSON.stringify(v)));
  const node = parseExactJson('{"__proto__":1,"constructor":2,"a\\u0062":3}');
  assert.equal(printExactJson(node), '{"__proto__":1,"constructor":2,"ab":3}');
});
test("large JSON remains exact; explicit size and depth limits never truncate", () => {
  const input = '[' + Array(10000).fill(huge + ',' + decimal).join(',') + ']';
  assert.equal(printExactJson(parseExactJson(input)), input);
  assert.throws(() => parseExactJson(' '.repeat(2_000_001)), /character limit/);
  assert.throws(() => parseExactJson('['.repeat(258) + '0' + ']'.repeat(258)), /nesting/);
});
test("JSON diff distinguishes formerly rounded values and ignores equal numeric spellings", async () => {
  const diff = jsonTools.find(t => t.slug === "json-diff")!;
  for (const [a,b] of [['9007199254740992','9007199254740993'], [decimal,decimal+'1'], ['1e999','2e999'], ['null','{}'], ['[]','{}']]) {
    const result = await diff.transform!({ input: a, secondInput: b, options: {} });
    assert.ok(!result.output.includes('Identical'), `${a} vs ${b}`);
    assert.ok(result.output.includes(a) && result.output.includes(b));
  }
  for (const [a,b] of [['0','-0'],['1','1.0'],['1.0','1e0']]) assert.equal(diffExactJson(parseExactJson(a),parseExactJson(b)).length,0);
  assert.equal(diffExactJson(parseExactJson('{"a":1,"b":2}'),parseExactJson('{"b":2,"a":1}')).length,0);
  assert.deepEqual(diffExactJson(parseExactJson('{"a.b":null}'),parseExactJson('{"__proto__":1}')), ['$["a.b"]: removed null','$["__proto__"]: added 1']);
  for (const [a,b] of [['{}',''],['{','{}'],['{}','{"a":1,"a":2}']]) await assert.rejects(async () => diff.transform!({input:a,secondInput:b,options:{}}),/Invalid JSON/);
});
test("CSV parses quoted multiline UTF-8, commas, escaped quotes and final separators", () => {
  const input = 'name,note,id\r\n"é😀","first\r\nsecond, ""quoted""",00123\r\n';
  assert.deepEqual(JSON.parse(csvToJsonExact(input).output), [{name:'é😀',note:'first\r\nsecond, "quoted"',id:'00123'}]);
  assert.deepEqual(JSON.parse(csvToJsonExact('a,b\n,\n').output),[{a:'',b:''}]);
  assert.deepEqual(JSON.parse(csvToJsonExact('a\n\n').output),[{a:''}]);
  assert.deepEqual(JSON.parse(csvToJsonExact('a,b\n').output),[]);
});
test("CSV preserves all strings, whitespace, prototype keys and exact numbers", () => {
  const result=JSON.parse(csvToJsonExact(`__proto__,id,n,d,b\nvalue,0001,${huge},${decimal},true`).output);
  assert.deepEqual(result,[JSON.parse(`{"__proto__":"value","id":"0001","n":"${huge}","d":"${decimal}","b":"true"}`)]);
  assert.deepEqual(JSON.parse(csvToJsonExact(' a ,b\n x ,null').output),[{' a ':' x ',b:'null'}]);
});
test("CSV auto-detects supported delimiters and rejects malformed or lossy records", () => {
  for(const delimiter of [',',';','\t','|']) assert.deepEqual(JSON.parse(csvToJsonExact(`a${delimiter}b\n1${delimiter}2\n3${delimiter}4`).output),[{a:'1',b:'2'},{a:'3',b:'4'}]);
  for(const input of ['', 'a,a\n1,2', 'a,\n1,2', 'a,b\n1', 'a,b\n1,2,3', 'a,b\n1,2\n\n3,4', 'a,b\n"unterminated,2']) assert.throws(()=>csvToJsonExact(input), /CSV|headers/);
  const rows=JSON.parse(csvToJsonExact('a,b\n'+Array(10000).fill('001,"long, cell"').join('\n')).output);
  assert.equal(rows.length,10000);assert.deepEqual(rows[9999],{a:'001',b:'long, cell'});
});

function compile(source: string) {
  const file = 'racira-generated.ts';
  const opts: ts.CompilerOptions = { noEmit:true, strict:true, target:ts.ScriptTarget.ES2022, types:[], skipLibCheck:true };
  const host=ts.createCompilerHost(opts),read=host.readFile.bind(host),exists=host.fileExists.bind(host);
  host.readFile=p=>p===file?source:read(p);host.fileExists=p=>p===file||exists(p);
  host.getSourceFile=(p,version)=>{const text=host.readFile(p);return text===undefined?undefined:ts.createSourceFile(p,text,version,true)};
  const errors=ts.getPreEmitDiagnostics(ts.createProgram([file],opts,host));
  assert.deepEqual(errors.map(e=>ts.flattenDiagnosticMessageText(e.messageText,'\n')),[]);
}
test("generated mixed arrays, scalar roots, null and empty arrays compile and accept samples", () => {
  for(const input of ['[1,"x"]','[[1,"x"],[null]]','1','"text"','true','null','[]','{}','{"a-b":1,"nullable":null,"empty":[],"items":[1,"a",null]}','[{"a":1},{"b":"x"}]']) {
    const {output}=jsonToTypescriptExact(input);
    compile(output+`\nconst sample: Root = ${input};`);
  }
  assert.match(jsonToTypescriptExact('[1,"x"]').output,/\(number \| string\)\[\]/);
  assert.match(jsonToTypescriptExact('null').output,/export type Root = null/);
});
test("generated colliding and hostile names and long distinct shapes compile", () => {
  const input=JSON.stringify({'a-b':{x:1},'a_b':{y:'text'},Root:{q:true},'123 key':{n:1},Array:{v:1},'quote"key':{s:'x'}});
  for(const name of ['Root','1 invalid-name','array','class','😀','Root;globalThis.bad=1']) compile(jsonToTypescriptExact(input,name).output);
  const prefix=Object.fromEntries(Array.from({length:50},(_,i)=>['field'+i,'longprefix']));
  const long=JSON.stringify({one:{...prefix,last:1},two:{...prefix,last:'string'}});
  compile(jsonToTypescriptExact(long).output+`\nconst sample: Root = ${long};`);
  assert.throws(()=>jsonToTypescriptExact('{"a":1,"a":2}'),/duplicate key/);
});
test("ToolShell result info is escaped plain text and hidden for stale/error states", () => {
  const info='<img src="https://example.invalid/private" onerror="alert(1)"><script>bad()</script> & text';
  const html=renderToStaticMarkup(React.createElement(ResultInfo,{info,running:false}));
  assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img'));assert.ok(!html.includes('<script'));
  assert.equal(renderToStaticMarkup(React.createElement(ResultInfo,{info,running:true})), '');
  assert.equal(renderToStaticMarkup(React.createElement(ResultInfo,{info,running:false,error:'bad'})), '');
  assert.equal(renderToStaticMarkup(React.createElement(ResultInfo,{info:'',running:false})), '');
});

test("production browser fixtures cover every allow-listed result.info producer", () => {
  const producers = DEVELOPER_ALLOWLIST.filter(slug => {
    const transform = getTool(slug)?.transform;
    if (!transform) return false;
    const ast = ts.createSourceFile('transform.js', 'const transform=' + transform.toString(), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    let found = false;
    const visit = (node: ts.Node) => {
      if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && node.name.getText(ast) === 'info') found = true;
      ts.forEachChild(node, visit);
    };
    visit(ast); return found;
  });
  assert.deepEqual([...infoCases.map(c => c.slug)].sort(), [...producers].sort());
});
