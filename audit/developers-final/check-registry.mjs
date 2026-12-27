import fs from "node:fs";

const expected = [
  "source-map-decoder", "promise-visualizer", "cron-expression-builder",
  "js-object-to-json", "swagger-to-postman-collection", "query-string-parser",
  "utf-8-encoder-decoder", "svg-clip-path-generator", "prisma-schema-formatter",
  "backslash-escape", "quoted-printable-encoder", "json-escape-unescape",
  "yaml-validator", "diff-merge-tool", "jwt-generator", "css-grid-generator",
  "esm-commonjs-converter", "clamp-calculator", "jwt-decoder", "regex-tester",
  "json-formatter", "json-validator", "json-diff", "json-to-typescript", "json-to-yaml",
  "yaml-to-json", "json-to-csv", "csv-to-json", "json-path-finder", "xml-formatter",
  "base64-encoder-decoder", "url-encoder-decoder", "url-parser", "hex-encoder-decoder",
  "hash-generator", "hmac-generator", "uuid-generator", "random-password-generator",
  "bcrypt-generator", "pkce-generator", "unix-timestamp-converter",
  "timezone-converter", "subnet-calculator", "sql-formatter", "markdown-to-html",
  "markdown-previewer", "html-to-markdown", "markdown-table-formatter",
  "box-shadow-generator", "case-converter", "line-sorter", "duplicate-line-remover",
  "url-slug-generator", "env-to-json-converter", "meta-tag-generator"
];

const allowlistSrc = fs.readFileSync("src/domains/developers/allowlist.ts", "utf8");
const m = allowlistSrc.match(/DEVELOPER_ALLOWLIST[^=]*=\s*\[([\s\S]*?)\]/);
const allowed = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);

const expSet = new Set(expected);
const allSet = new Set(allowed);

console.log("Expected count:", expected.length, "Unique:", expSet.size);
console.log("Allowlist count:", allowed.length, "Unique:", allSet.size);
console.log("Missing from allowlist:", expected.filter(s => !allSet.has(s)));
console.log("Extra in allowlist:", allowed.filter(s => !expSet.has(s)));
