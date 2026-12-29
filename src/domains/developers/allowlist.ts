export const DEVELOPER_ALLOWLIST: readonly string[] = [
  "base64-encoder-decoder",
  "css-grid-generator",
  "csv-to-json",
  "duplicate-line-remover",
  "esm-commonjs-converter",
  "hash-generator",
  "hmac-generator",
  "js-object-to-json",
  "json-diff",
  "json-escape-unescape",
  "json-formatter",
  "json-path-finder",
  "json-to-csv",
  "json-to-typescript",
  "json-to-yaml",
  "json-validator",
  "jwt-decoder",
  "jwt-generator",
  "line-sorter",
  "markdown-previewer",
  "markdown-to-html",
  "pkce-generator",
  "prisma-schema-formatter",
  "quoted-printable-encoder",
  "random-password-generator",
  "source-map-decoder",
  "sql-formatter",
  "svg-clip-path-generator",
  "swagger-to-postman-collection",
  "timezone-converter",
  "url-encoder-decoder",
  "uuid-generator",
  "yaml-to-json",
  "yaml-validator",
];

export const DEVELOPER_ALLOWLIST_SET = new Set<string>(DEVELOPER_ALLOWLIST);

export function isDeveloperAllowed(slug: string | undefined | null): boolean {
  return slug != null && DEVELOPER_ALLOWLIST_SET.has(slug);
}

export function isShowHiddenDeveloperToolsEnabled(): boolean {
  return process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_SHOW_HIDDEN_TOOLS === "true";
}
