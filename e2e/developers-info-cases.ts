/** All allow-listed transforms that return ToolResult.info, including conditional branches. */
export const infoCases = [
  {slug:"csv-to-json",input:'a,b\n1,2',info:'1 rows · 2 columns'},
  {slug:"duplicate-line-remover",input:'a\nb\na',info:'3 → 2 lines'},
  {slug:"hash-generator",input:'abc',info:'SHA-256 · 3 bytes input'},
  {slug:"json-diff",input:'{"a":1}',second:'{"a":2}',info:'1 differences'},
  {slug:"json-formatter",input:'{"a":1}',info:'Valid JSON · 2 values · 1 keys'},
  {slug:"json-path-finder",input:'{"name":"Ada"}',option:'Ada',info:'1 matches'},
  {slug:"json-to-csv",input:'[{"a":1}]',info:'1 rows · 1 columns'},
  {slug:"json-to-typescript",input:'{"a":1}',info:'Root type: Root'},
  {slug:"json-validator",input:'{"a":1}',info:'Valid JSON · 2 values · 1 keys'},
  {slug:"jwt-decoder",input:'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZGEifQ.c2ln',info:'Algorithm: HS256'},
  {slug:"markdown-previewer",input:'# Heading',info:'1 lines · rendered preview'},
  {slug:"random-password-generator",info:'20 chars from',generate:true},
  {slug:"source-map-decoder",input:'{"version":3,"sources":["audit.js"],"names":[],"mappings":"AAAA"}',info:'1 mapped segments'},
  {slug:"swagger-to-postman-collection",input:'{"swagger":"2.0","info":{"title":"Fixture API","version":"1"},"paths":{"/pets":{"get":{}}}}',info:'1 requests'},
  {slug:"uuid-generator",info:'1 v4 generated',generate:true},
] as const;
