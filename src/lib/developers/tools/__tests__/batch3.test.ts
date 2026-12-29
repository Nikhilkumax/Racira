import test from "node:test";
import assert from "node:assert/strict";
import Ajv from "ajv";
import draft4 from "ajv/lib/refs/json-schema-draft-04.json";
import schema from "./fixtures/postman-collection-v2.1.schema.json";
import { decodeSourceMap } from "../source-map";
import { swaggerToPostman, POSTMAN_SCHEMA } from "../swagger-postman";
import { generateClipSvg, CLIP_SHAPES } from "../svg-clip";
import { DEVELOPER_ALLOWLIST, isDeveloperAllowed } from "@/domains/developers/allowlist";
import { publicTools, SEARCH_REGISTRY, tools } from "@/domains/developers/registry";
import { sitemapSources } from "@/lib/sitemap/sitemapSources";
import { readFileSync } from "node:fs";
import { getTool } from "@/components/developers/tools/registry";
import "../index";

const ajv=new Ajv({schemaId:'auto',allErrors:true});ajv.addMetaSchema(draft4);
const valid=ajv.compile(schema);
const base={swagger:'2.0',info:{title:'Fixture API',version:'1.0'},host:'example.com:8080',basePath:'/v1',schemes:['http'],paths:{}};
function convert(spec:unknown){const result=swaggerToPostman(JSON.stringify(spec));const collection=JSON.parse(result.output);assert.ok(valid(collection),ajv.errorsText(valid.errors));return collection}
test('source map AAAA resolves, with names, sourceRoot and embedded source text',()=>{
  const result=decodeSourceMap(JSON.stringify({version:3,file:'out.js',sourceRoot:'/src',sources:['a.ts'],names:['greet'],sourcesContent:['const greet = 1;'],mappings:'AAAAA'}));
  const out=JSON.parse(result.output);assert.equal(out.mappings[0].generatedPosition,'1:0');assert.equal(out.mappings[0].originalPosition,'1:0');assert.equal(out.mappings[0].source,'/src/a.ts');assert.equal(out.mappings[0].name,'greet');assert.equal(out.sources[0].content,'const greet = 1;');assert.match(result.info,/1 mapped segments/);
});
test('source map deltas span segments and lines, including negative original-column deltas',()=>{
  const result=JSON.parse(decodeSourceMap(JSON.stringify({version:3,sources:['a.ts'],names:['first','second'],mappings:'AAAAA,KAAKC;AACL'})).output);
  assert.deepEqual(result.mappings.map((m:Record<string,unknown>)=>[m.generatedPosition,m.originalPosition,m.name]),[['1:0','1:0','first'],['1:5','1:5','second'],['2:0','2:0',null]]);
});
test('empty maps and unmapped segments work; malformed mappings and index maps reject clearly',()=>{
  for(const mappings of ['', 'A']){const result=JSON.parse(decodeSourceMap(JSON.stringify({version:3,sources:[],names:[],mappings})).output);assert.equal(result.mappings.length,mappings?1:0)}
  for(const mappings of ['!','g','AA','AAAAAA','A,,A','ACAA','AADA','AAAAC','KAAA,DAAA','////////A'])assert.throws(()=>decodeSourceMap(JSON.stringify({version:3,sources:['a'],names:[],mappings})),/Invalid source-map mappings/);
  assert.throws(()=>decodeSourceMap('{"version":3,"sections":[{"url":"https://example.invalid/map"}]}'),/Indexed source maps.*never fetched/);
  for(const bad of ['', '{}','{"version":4}','{"version":3,"sources":[],"mappings":1}','{"version":3,"sources":["a"],"sourcesContent":[],"mappings":""}'])assert.throws(()=>decodeSourceMap(bad));
});
test('source maps with remote source names never fetch and large maps decode every entry',()=>{
  const input={version:3,sources:['https://example.invalid/RACIRA_B3_source.js'],names:[],mappings:Array(10000).fill('AAAA').join(';')};
  const out=JSON.parse(decodeSourceMap(JSON.stringify(input)).output);assert.equal(out.mappings.length,10000);assert.equal(out.mappings[9999].generatedPosition,'10000:0');assert.equal(out.sources[0].content,null);
  assert.throws(()=>decodeSourceMap(JSON.stringify({version:3,sources:[],names:[],mappings:Array(100001).fill('A').join(';')})),/100,000 segments/);
});
test('Postman schema/name, only real HTTP operations, and every declared scheme are preserved',()=>{
  const out=convert({...base,schemes:['http','https'],paths:{'/pets':{parameters:[],summary:'not a request','x-meta':{get:'no'},get:{summary:'List pets'},post:{schemes:['http']}}}});
  assert.equal(out.info.name,'Fixture API');assert.equal(out.info.schema,POSTMAN_SCHEMA);assert.equal(out.item.length,3);
  assert.deepEqual(out.item.map((i:{request:{method:string,url:{raw:string}}})=>[i.request.method,i.request.url.raw]),[['GET','http://example.com:8080/v1/pets'],['GET','https://example.com:8080/v1/pets'],['POST','http://example.com:8080/v1/pets']]);
});
test('Postman path/query/header parameters merge by location and name and encode safely',()=>{
  const out=convert({...base,parameters:{Limit:{name:'limit',in:'query',type:'integer',default:10}},paths:{'/pets/{id}':{parameters:[{name:'id',in:'path',type:'integer',required:true,default:42},{$ref:'#/parameters/Limit'}],get:{parameters:[{name:'limit',in:'query',type:'integer',default:20},{name:'tag',in:'query',type:'array',collectionFormat:'multi',default:['a b','c&d']},{name:'X-Key',in:'header',type:'string',default:'test'}]}}}});
  const request=out.item[0].request;assert.equal(request.url.raw,'http://example.com:8080/v1/pets/:id?limit=20&tag=a%20b&tag=c%26d');assert.deepEqual(request.url.variable,[{key:'id',value:'42',description:''}]);assert.equal(request.header[0].value,'test');
  assert.equal(request.url.protocol,'http');assert.deepEqual(request.url.host,['example','com']);assert.equal(request.url.port,'8080');assert.deepEqual(request.url.path,['v1','pets',':id']);
});
test('Postman structured URLs preserve explicit ports and IPv6 for SDK consumers',()=>{
  const out=convert({...base,host:'[::1]:80',schemes:['http','https'],paths:{'/a':{get:{}}}});
  for(const item of out.item){const url=item.request.url;assert.deepEqual(url.host,['[::1]']);assert.equal(url.port,'80');assert.deepEqual(url.path,['v1','a']);assert.equal(url.protocol+'://'+url.host.join('.')+':'+url.port+'/'+url.path.join('/'),url.raw)}
});
test('Postman body examples and local definition references generate valid JSON request bodies',()=>{
  const out=convert({...base,consumes:['application/json'],definitions:{Pet:{type:'object',properties:{id:{type:'integer',example:7},name:{type:'string',default:'Ada'},serverOnly:{type:'string',readOnly:true},flags:{type:'array',items:{type:'boolean'}}}}},paths:{'/pets':{post:{parameters:[{name:'pet',in:'body',schema:{$ref:'#/definitions/Pet'}}]}}}});
  const request=out.item[0].request;assert.deepEqual(JSON.parse(request.body.raw),{id:7,name:'Ada',flags:[false]});assert.equal(request.header[0].value,'application/json');assert.equal(request.body.options.raw.language,'json');
});
test('Postman urlencoded, multipart file fields, text bodies and arrays validate against official schema',()=>{
  const out=convert({...base,paths:{'/form':{post:{consumes:['application/x-www-form-urlencoded'],parameters:[{in:'formData',name:'tag',type:'array',collectionFormat:'multi',default:['one','two']}] }},'/upload':{post:{consumes:['multipart/form-data'],parameters:[{in:'formData',name:'file',type:'file'},{in:'formData',name:'title',type:'string',default:'hello'}]}},'/text':{put:{consumes:['text/plain'],parameters:[{in:'body',name:'data',schema:{type:'string',example:'plain'}}]}}}});
  assert.equal(out.item[0].request.body.urlencoded.length,2);assert.deepEqual(out.item[1].request.body.formdata[0].src,[]);assert.equal(out.item[2].request.body.raw,'plain');
});
test('missing Swagger server data uses explicit unset Postman variables instead of fabricated servers',()=>{
  const out=convert({swagger:'2.0',info:base.info,paths:{'/a':{get:{}}}});assert.equal(out.item[0].request.url.raw,'{{scheme}}://{{host}}/a');assert.deepEqual(out.variable.map((v:{key:string,value:string})=>[v.key,v.value]),[['host',''],['scheme','']]);
});
test('unsupported specs, external refs, recursive bodies, invalid parameters and precision loss reject',()=>{
  for(const spec of [{openapi:'3.0.3',info:base.info,paths:{}},{swagger:'1.2'}, {...base,schemes:['ws']},{...base,paths:{'/a':{$ref:'https://example.invalid/RACIRA_B3_ref'}}},{...base,paths:{'/a':{get:{parameters:[{$ref:'#/parameters/missing'}]}}}},{...base,paths:{'/a/{id}':{get:{}}}},{...base,paths:{'/a':{post:{parameters:[{in:'body',name:'a',schema:{type:'string'}},{in:'formData',name:'b',type:'string'}]}}}},{...base,definitions:{Node:{type:'object',properties:{child:{$ref:'#/definitions/Node'}}}},paths:{'/a':{post:{parameters:[{in:'body',name:'node',schema:{$ref:'#/definitions/Node'}}]}}}}])assert.throws(()=>swaggerToPostman(JSON.stringify(spec)));
  assert.throws(()=>swaggerToPostman(JSON.stringify(base).replace('"paths":{}','"paths":{},"x-number":9007199254740993')),/losing precision/);
  assert.throws(()=>swaggerToPostman(''),/Invalid JSON/);
});
test('large Swagger collections retain all operations and validate against the official schema',()=>{
  const paths=Object.fromEntries(Array.from({length:1000},(_,i)=>['/p'+i,{get:{}}]));const out=convert({...base,paths});assert.equal(out.item.length,1000);
  assert.throws(()=>swaggerToPostman(JSON.stringify({...base,paths:Object.fromEntries(Array.from({length:5001},(_,i)=>['/p'+i,{get:{}}]))})),/5,000 generated requests/);
  const properties=Object.fromEntries(Array.from({length:1000},(_,i)=>['p'+i,{$ref:'#/definitions/Text'}]));
  assert.throws(()=>swaggerToPostman(JSON.stringify({...base,definitions:{Text:{type:'string',example:'x'.repeat(10000)}},paths:{'/a':{post:{parameters:[{name:'body',in:'body',schema:{type:'object',properties}}]}}}})),/Generated JSON text exceeds/);
});
test('every SVG reference resolves to its own unique clip path across all shapes and repeated generations',()=>{
  const ids=new Set<string>();
  for(let i=0;i<100;i++)for(const shape of CLIP_SHAPES){const svg=generateClipSvg(shape);const id=/clipPath id="([^"]+)"/.exec(svg)![1];assert.ok(!ids.has(id));ids.add(id);assert.ok(svg.includes(`clip-path="url(#${id})"`));assert.equal((svg.match(/<clipPath /g)||[]).length,1);assert.ok(svg.includes(`aria-label="${shape} clip-path preview"`))}
  assert.equal(ids.size,300);
});
test('34 public tools: retired code remains registered but sitemap/search/manifest exclude both slugs',()=>{
  assert.equal(DEVELOPER_ALLOWLIST.length,34);assert.equal(publicTools.length,34);
  const manifest=JSON.parse(readFileSync('src/generated/live-manifest.json','utf8'));
  for(const slug of ['promise-visualizer','diff-merge-tool']){
    assert.ok(!isDeveloperAllowed(slug));assert.ok(tools.some(t=>t.slug===slug));assert.ok(getTool(slug));assert.ok(!publicTools.some(t=>t.slug===slug));assert.ok(!SEARCH_REGISTRY.some(t=>t.slug===slug));assert.ok(!manifest.developers.tools.includes(slug));
  }
  const source=sitemapSources.find(s=>s.key==='developers')!;
  const entries=source.getCategorySlugs().flatMap(c=>source.getEntriesForCategory(c));
  for(const slug of ['promise-visualizer','diff-merge-tool'])assert.ok(!entries.some(e=>e.loc.endsWith('/'+slug)));
});
