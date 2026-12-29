import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import Papa from "papaparse";
import { parseExactJson, printExactJson, diffExactJson } from "../exact-json";
import { decimalIdentity, sourceNumberToJson } from "../exact-number";
import { jsonToYamlExact, yamlToJsonExact, jsonToCsvExact, findExactJsonPaths } from "../exact-converters";
import { objectLiteralToJson } from "../object-literal";
import { securityTools } from "../security";
import { jsonTools } from "../json";

const integer="900719925474099312345678901234567890",decimal="0.1234567890123456789012345678901234567890";
const fixture=`{"n":${integer},"d":${decimal},"tiny":1e-999,"huge":1e999,"z":-0,"text":"é😀"}`;
const jwt=securityTools.find(t=>t.slug==='jwt-generator')!,decoder=securityTools.find(t=>t.slug==='jwt-decoder')!;
test("decimal equality compares coefficients and exponents exactly, including extreme powers",()=>{
  for(const group of [['1','1.0','1e0','10e-1'],['-0','0','0e99999999'],['123400e-4','12.34','1.234e1'],['0.000000001','1e-9'],[integer,integer+'0e-1'],['1e100000000000000000000','10e99999999999999999999']]){
    assert.equal(new Set(group.map(decimalIdentity)).size,1);
    for(const a of group)for(const b of group)assert.deepEqual(diffExactJson(parseExactJson(a),parseExactJson(b)),[]);
  }
  for(const [a,b] of [[integer,integer+'1'],[decimal,decimal+'1'],['1e999','2e999'],['-1','1'],['1e-999','0']])assert.notEqual(decimalIdentity(a),decimalIdentity(b));
  assert.throws(()=>decimalIdentity('1e'+'9'.repeat(4097)),/4096 exponent digits/);
  assert.equal(decimalIdentity('1e'+'0'.repeat(10000)),decimalIdentity('1'));
});
test("exact decimal equality agrees with independent BigInt rational cross-products",()=>{
  const rational=(s:string)=>{const m=/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(s)!;const e=Number(m[4]??0)-(m[3]?.length??0);const n=BigInt(m[1]+m[2]+(m[3]??''));return e>=0?[n*BigInt(10)**BigInt(e),BigInt(1)]:[n,BigInt(10)**BigInt(-e)]};
  const values=['0','-0','1','1.0','10e-1','0.1','0.1000000000000000000001',integer,integer+'0e-1','-1234.00e-2','-12.34','1e1000','10e999','1e-1000'];
  for(const a of values)for(const b of values){const [an,ad]=rational(a),[bn,bd]=rational(b);assert.equal(decimalIdentity(a)===decimalIdentity(b),an*bd===bn*ad,a+' vs '+b)}
});
test("very long numeric coefficients normalize without regex backtracking",()=>{
  const count=300000, zeros='0'.repeat(count), number='1'+zeros+'1';
  const started=performance.now();
  assert.equal(decimalIdentity(number),number+'e0');
  assert.equal(decimalIdentity('1'+zeros),'1e'+count);
  assert.ok(performance.now()-started<2000,'300,000-digit coefficients should normalize in linear time');
});
test("JSON to YAML and back preserves exact numeric tokens, nested data, strings and roots",()=>{
  const yaml=jsonToYamlExact(fixture);for(const token of [integer,decimal,'1e-999','1e999','-0'])assert.ok(yaml.includes(token));
  assert.equal(printExactJson(parseExactJson(yamlToJsonExact(yaml))),fixture);
  for(const input of ['null','true','[]','{}',integer,decimal,'"9007199254740993"','{"a.b":{"x":[null,1.00,"yes",{},[]]},"__proto__":1,"<<":2}']){
    assert.equal(printExactJson(parseExactJson(yamlToJsonExact(jsonToYamlExact(input)))),printExactJson(parseExactJson(input)));
  }
});
test("YAML scalar sources preserve decimals before float conversion and normalize radix exactly",()=>{
  const input=`n: ${integer}\nd: ${decimal}\ntiny: 1e-999\nhuge: 1e999\nhex: 0x20000000000001\noct: 0o400000000000000001\nleading: 000123\nplus: +.5\nquoted: "${integer}"\n`;
  const out=yamlToJsonExact(input);for(const token of [integer,decimal,'1e-999','1e999','9007199254740993','123','0.5'])assert.ok(out.includes(token));
  assert.match(out,/"quoted": "900719925474099312345678901234567890"/);
  assert.equal(sourceNumberToJson('0x20000000000001'),'9007199254740993');
  assert.equal(sourceNumberToJson('-0o400000000000000001'),'-9007199254740993');
});
test("YAML rejects non-JSON values, duplicates, aliases, merges, numeric keys and unsupported syntax clearly",()=>{
  for(const input of ['', 'x: .inf','x: .nan','1: a','? [a,b]\n: c','a: 1\na: 2','a: &a 1\nb: *a','a: {<<: {x: 1}}','x: !!timestamp 2020-01-01','a: [','---\na: 1\n---\nb: 2','%YAML 1.1\n---\na: 1'])assert.throws(()=>yamlToJsonExact(input),/YAML|JSON object keys|Non-finite|Unsupported|Duplicate/);
  assert.equal(JSON.parse(yamlToJsonExact('date: 2020-01-01')).date,'2020-01-01');
  assert.deepEqual(JSON.parse(yamlToJsonExact('block: |\n  one\n  two\n')), {block:'one\ntwo\n'});
});
test("CSV preserves numeric cells and embedded nested JSON with real CSV quoting",()=>{
  const input=`[{"n":${integer},"d":${decimal},"nested":${fixture},"a,b":"line\r\nquote\\\"","proto":-0}]`.replace('line\r\n','line\\r\\n');
  const result=jsonToCsvExact(input);const parsed=Papa.parse<string[]>(result.output,{header:false});
  assert.equal(parsed.errors.length,0);assert.equal(parsed.data[1][0],integer);assert.equal(parsed.data[1][1],decimal);assert.equal(parsed.data[1][2],fixture);
  assert.equal(parsed.data[1][3],'line\r\nquote"');assert.equal(parsed.data[1][4],'-0');
  assert.equal(jsonToCsvExact('[]').output,'');
  for(const invalid of ['','null','[1]','[{},null]','{}','{"a":1,"a":2}'])assert.throws(()=>jsonToCsvExact(invalid));
});
test("path finder matches exact numeric values and uses unambiguous special-key paths",()=>{
  const input=`{"a.b":${integer},"a":{"b":0},"quote\\\"key":[${decimal}],"":${integer},"__proto__":${integer},"same":1.00,"text":"${integer}"}`;
  assert.equal(findExactJsonPaths(input,integer).output,'$["a.b"]\n$[""]\n$.__proto__\n$.text');
  assert.equal(findExactJsonPaths(input,decimal).output,'$["quote\\\"key"][0]');
  assert.equal(findExactJsonPaths(input,'1e0').output,'$.same');
  assert.equal(findExactJsonPaths(input,integer+'1').output,'No matches');
  assert.equal(findExactJsonPaths(integer,integer).output,'$');
  assert.throws(()=>findExactJsonPaths('{','1'),/Invalid JSON/);
});
test("JSON5 and strict JSON object conversion preserve all numeric values without executing expressions",()=>{
  assert.equal(printExactJson(parseExactJson(objectLiteralToJson(fixture))),fixture);
  const result=objectLiteralToJson(`{n:${integer},d:${decimal},hex:0x20000000000001,small:+.5,tail:1.,neg:-0,overflow:1e999,underflow:1e-999,}`);
  for(const token of [integer,decimal,'9007199254740993','0.5','-0','1e999','1e-999'])assert.ok(result.includes(token));
  for(const input of ['{a:1,a:2}','{a:NaN}','{a:Infinity}','{a:1+2}','{a:()=>1}','({a:1})','{a:1n}','{a:0b11}'])assert.throws(()=>objectLiteralToJson(input),/Only JSON5 object or array literals/);
});
for(const [label,input,secret] of [['normal',fixture,'secret'],['Unicode',`{"name":"密钥😀","n":${integer},"d":${decimal}}`,'密钥😀'],['empty','','secret']] as const){
  test(`JWT ${label} payload bytes remain exact and match independent Node HMAC`,async()=>{
    const r=await jwt.transform!({input,options:{algo:'HS256',secret}});const [h,p,s]=r.output.split('.');
    assert.equal(Buffer.from(p,'base64url').toString('utf8'),input||'{}');assert.equal(s,createHmac('sha256',secret).update(h+'.'+p).digest('base64url'));
    const decoded=await decoder.transform!({input:r.output,options:{}});if(input){const parsed=parseExactJson(decoded.output);assert.equal(parsed.kind,'object');if(parsed.kind==='object')assert.equal(printExactJson(new Map(parsed.entries).get('payload')!),input)}
  });
}
test("JWT large exact payload, header numbers, expiration limits, unsigned form and invalid inputs",async()=>{
  const input=`{"rows":[${Array(5000).fill(fixture).join(',')}]}`;
  const r=await jwt.transform!({input,options:{secret:'large',algo:'HS256'}});const [h,p,s]=r.output.split('.');assert.equal(Buffer.from(p,'base64url').toString(),input);assert.equal(s,createHmac('sha256','large').update(h+'.'+p).digest('base64url'));
  const head=Buffer.from(`{"alg":"HS256","n":${integer}}`).toString('base64url');
  for(const [exp,fragment] of [['1798761600','2027-01-01'],[integer,'timestamp unavailable'],['0.000000000000000001','timestamp unavailable'],['0','1970-01-01'],['1e999','timestamp unavailable']]){
    const payload=`{"exp":${exp},"d":${decimal}}`;
    const decoded=await decoder.transform!({input:head+'.'+Buffer.from(payload).toString('base64url')+'.sig',options:{}});
    assert.ok(decoded.output.includes(integer));assert.ok(decoded.output.includes(decimal));assert.ok(decoded.output.includes(exp));assert.ok(decoded.info!.includes(fragment),decoded.info);
  }
  const unsigned=await jwt.transform!({input:fixture,options:{algo:'none'}});assert.equal(Buffer.from(unsigned.output.split('.')[1],'base64url').toString(),fixture);assert.ok(unsigned.output.endsWith('.'));
  for(const input of ['{','null','[]','{"n":1,"n":2}'])await assert.rejects(async()=>jwt.transform!({input,options:{}}),/Payload must/);
  await assert.rejects(async()=>decoder.transform!({input:'x.y.z',options:{}}));
});
test("large precision conversions stay exact and all JSON-consuming definitions use the new paths",async()=>{
  const input=`[${Array(3000).fill(fixture).join(',')}]`;
  assert.equal(printExactJson(parseExactJson(yamlToJsonExact(jsonToYamlExact(input)))),input);
  assert.equal(Papa.parse(jsonToCsvExact(input).output).data.length,3001);
  assert.equal(findExactJsonPaths(input,integer).output.split('\n').length,3000);
  assert.equal(JSON.parse(objectLiteralToJson('{rows:'+input+'}')).rows.length,3000);
  for(const slug of ['json-to-yaml','json-to-csv','json-path-finder','yaml-to-json','json-diff'])assert.ok(jsonTools.some(t=>t.slug===slug));
});
