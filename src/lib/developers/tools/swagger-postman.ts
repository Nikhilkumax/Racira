import { readSafeJsonObject } from "./validated-json";

export const POSTMAN_SCHEMA = "https://schema.getpostman.com/json/collection/v2.1.0/collection.json";
type Obj = Record<string, unknown>;
const object = (value: unknown, label: string): Obj => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object`);
  return value as Obj;
};
const list = (value: unknown, label: string): unknown[] => {
  if (!Array.isArray(value)) throw new Error(`${label} must be an array`);
  return value;
};
const text = (value: unknown, fallback = ""): string => typeof value === "string" ? value : fallback;
const methods = new Set(["get", "put", "post", "delete", "options", "head", "patch"]);

function boundedJson(value: unknown, limit: number, pretty = false): string {
  let size = 0;
  const add = (count: number) => { size += count; if (size > limit) throw new Error("Generated JSON text exceeds its supported size; split the specification or use smaller examples"); };
  const measure = (item: unknown): void => {
    if (item === null || typeof item !== "object") { add(JSON.stringify(item).length); return; }
    add(2);
    if (Array.isArray(item)) item.forEach((child, i) => { if (i) add(1); measure(child); });
    else Object.entries(item).forEach(([key, child], i) => { add(JSON.stringify(key).length + 1 + (i ? 1 : 0)); measure(child); });
  };
  measure(value);
  return JSON.stringify(value, null, pretty ? 2 : undefined);
}

export function swaggerToPostman(input: string): { output: string; info: string } {
  const spec = readSafeJsonObject(input);
  if (spec.swagger !== "2.0" || Object.hasOwn(spec, "openapi")) throw new Error("Supported input: Swagger 2.0 JSON only. OpenAPI 3.x and other versions are not supported.");
  const info = object(spec.info, "Swagger info");
  if (typeof info.title !== "string" || !info.title.trim()) throw new Error("Swagger info.title must be a nonempty string");
  const paths = object(spec.paths, "Swagger paths");
  const pointer = (ref: string): unknown => {
    if (!ref.startsWith("#/")) throw new Error("External $ref is not supported and is never fetched; bundle references into the document first");
    let tokens: string[];
    try { tokens = decodeURIComponent(ref.slice(2)).split("/").map(t => t.replace(/~1/g, "/").replace(/~0/g, "~")); }
    catch { throw new Error("Invalid local $ref URI escape"); }
    let value: unknown = spec;
    for (const key of tokens) {
      if (!value || typeof value !== "object" || !Object.hasOwn(value, key)) throw new Error(`Unresolved local $ref: ${ref}`);
      value = (value as Obj)[key];
    }
    return value;
  };
  const inspect = (value: unknown): void => {
    if (!value || typeof value !== "object") return;
    if (!Array.isArray(value) && Object.hasOwn(value, "$ref")) {
      const ref = (value as Obj).$ref;
      if (typeof ref !== "string") throw new Error("$ref must be a string");
      pointer(ref); // Validates local targets; performs no I/O.
    }
    Object.values(value).forEach(inspect);
  };
  inspect(spec);
  const resolve = (value: unknown): Obj => {
    let current = object(value, "Referenced object");
    const seen = new Set<string>();
    while (Object.hasOwn(current, "$ref")) {
      const ref = String(current.$ref);
      if (seen.has(ref)) throw new Error("Circular local $ref is unsupported here");
      seen.add(ref); current = object(pointer(ref), "Local $ref target");
    }
    return current;
  };
  let sampleNodes = 0, bodyCharacters = 0, requestCharacters = 0;
  const sample = (value: unknown, refs = new Set<string>(), depth = 0): unknown => {
    if (++sampleNodes > 100000) throw new Error("Generated body samples exceed 100,000 schema nodes; supply smaller explicit examples");
    if (depth > 64) throw new Error("Body schema nesting exceeds 64 levels; supply an explicit example");
    const schema = object(value, "Body schema");
    for (const key of ["example", "default"]) if (Object.hasOwn(schema, key)) return schema[key];
    if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0];
    if (Object.hasOwn(schema, "$ref")) {
      const ref = String(schema.$ref);
      if (refs.has(ref)) throw new Error("Recursive body schemas require an explicit example");
      return sample(pointer(ref), new Set([...refs, ref]), depth + 1);
    }
    if (schema.oneOf || schema.anyOf) throw new Error("oneOf/anyOf schemas are unsupported in this Swagger 2.0 converter");
    if (schema.allOf) {
      const result: Obj = Object.create(null);
      for (const part of list(schema.allOf, "allOf")) Object.assign(result, object(sample(part, refs, depth + 1), "allOf object sample"));
      return result;
    }
    if (schema.type === "object" || schema.properties) {
      const result: Obj = Object.create(null);
      for (const [key, child] of Object.entries(object(schema.properties ?? {}, "Schema properties"))) {
        if (object(child, "Property schema").readOnly === true) continue;
        result[key] = sample(child, refs, depth + 1);
      }
      return result;
    }
    if (schema.type === "array") return [sample(schema.items, refs, depth + 1)];
    if (schema.type === "integer" || schema.type === "number") return 0;
    if (schema.type === "boolean") return false;
    if (schema.type === "string" || schema.type === undefined) return "string";
    throw new Error(`Unsupported body schema type: ${String(schema.type)}`);
  };
  const valueFor = (parameter: Obj): unknown => {
    for (const key of ["x-example", "example", "default"]) if (Object.hasOwn(parameter, key)) return parameter[key];
    if (Array.isArray(parameter.enum) && parameter.enum.length) return parameter.enum[0];
    return `{{${String(parameter.name)}}}`;
  };
  const stringValue = (value: unknown): string => typeof value === "string" ? value : JSON.stringify(value);
  const valuesFor = (parameter: Obj): string[] => {
    const value = valueFor(parameter);
    if (!Array.isArray(value)) return [stringValue(value)];
    const format = text(parameter.collectionFormat, "csv");
    if (format === "multi") {
      if (!["query", "formData"].includes(String(parameter.in))) throw new Error("collectionFormat multi is supported only for query/formData parameters");
      return value.map(stringValue);
    }
    const separators: Record<string, string> = { csv: ",", ssv: " ", tsv: "\t", pipes: "|" };
    if (!Object.hasOwn(separators, format)) throw new Error("Unsupported parameter collectionFormat");
    return [value.map(stringValue).join(separators[format])];
  };
  const variables = new Map<string, string>();
  const host = spec.host === undefined ? "{{host}}" : text(spec.host);
  if (!host || /[\s/?#@]/.test(host)) throw new Error("Swagger host must be a hostname with optional port, without a URL scheme, credentials or path");
  if (spec.host === undefined) variables.set("host", "");
  let hostname = host, port: string | undefined;
  if (spec.host !== undefined) {
    const parts = host.startsWith("[") ? /^(\[[^\]]+\])(?::(\d+))?$/.exec(host) : /^([^:]+)(?::(\d+))?$/.exec(host);
    if (!parts) throw new Error("Invalid host or port; IPv6 hosts require brackets");
    try { new URL("http://" + host); } catch { throw new Error("Invalid Swagger host or port"); }
    hostname = parts[1]; port = parts[2]; // Keep explicit default ports for every scheme variant.
  }
  const basePath = text(spec.basePath);
  if (basePath && !basePath.startsWith("/")) throw new Error("basePath must start with '/'");
  const schemesFor = (operation: Obj): string[] => {
    const declared = operation.schemes ?? spec.schemes;
    if (declared === undefined) { variables.set("scheme", ""); return ["{{scheme}}"];
    }
    const schemes = list(declared, "schemes");
    if (!schemes.length || schemes.some(s => s !== "http" && s !== "https")) throw new Error("Only nonempty HTTP/HTTPS scheme lists are supported");
    return [...new Set(schemes as string[])];
  };
  const items: Obj[] = [];
  if (spec.schemes !== undefined) schemesFor({});
  for (const [path, rawPath] of Object.entries(paths)) {
    if (path.startsWith("x-")) continue;
    if (!path.startsWith("/")) throw new Error("Swagger endpoint paths must start with '/'");
    const pathItem = resolve(rawPath);
    for (const [method, rawOperation] of Object.entries(pathItem)) {
      if (!methods.has(method)) continue; // parameters, $ref and extensions are never requests.
      const operation = object(rawOperation, "HTTP operation");
      const parameters = new Map<string, Obj>();
      for (const raw of [...list(pathItem.parameters ?? [], "Path parameters"), ...list(operation.parameters ?? [], "Operation parameters")]) {
        const parameter = resolve(raw);
        if (typeof parameter.name !== "string" || !parameter.name) throw new Error("Every parameter needs a name");
        if (!["path", "query", "header", "body", "formData"].includes(String(parameter.in))) throw new Error("Unsupported Swagger parameter location");
        parameters.set(`${parameter.in}:${parameter.name}`, parameter);
      }
      const query: Obj[] = [], headers: Obj[] = [], pathVariables: Obj[] = [], forms: Obj[] = [];
      let bodyParameter: Obj | undefined;
      const pathNames = new Set<string>();
      const requestPath = path.split("/").map(segment => {
        const match = /^\{([^{}]+)\}$/.exec(segment);
        if (match) {
          if (!/^[A-Za-z0-9_-]+$/.test(match[1])) throw new Error("Path parameter names support letters, digits, underscores and hyphens");
          pathNames.add(match[1]); return ":" + match[1];
        }
        if (/[{}]/.test(segment)) throw new Error("Only whole-segment path parameters are supported");
        return segment;
      }).join("/");
      for (const parameter of parameters.values()) {
        const name = String(parameter.name), description = text(parameter.description);
        if (parameter.in === "body") { if (bodyParameter) throw new Error("Only one body parameter is allowed"); bodyParameter = parameter; continue; }
        if (parameter.in === "formData" && parameter.type === "file") { forms.push({ key: name, type: "file", src: [], description }); continue; }
        const values = valuesFor(parameter);
        if (parameter.in === "query") values.forEach(value => query.push({ key: name, value, description }));
        if (parameter.in === "header") headers.push({ key: name, value: values.join(","), description });
        if (parameter.in === "path") {
          if (!pathNames.has(name) || parameter.required !== true) throw new Error("Every path parameter must match a placeholder and be required");
          pathVariables.push({ key: name, value: values.join(","), description });
        }
        if (parameter.in === "formData") values.forEach(value => forms.push({ key: name, value, type: "text", description }));
      }
      for (const name of pathNames) if (!parameters.has("path:" + name)) throw new Error(`Missing definition for path parameter ${name}`);
      if (bodyParameter && forms.length) throw new Error("body and formData parameters cannot be combined");
      const consumes = list(operation.consumes ?? spec.consumes ?? [], "consumes");
      if (consumes.some(type => typeof type !== "string")) throw new Error("consumes must contain MIME type strings");
      let body: Obj | undefined;
      if (bodyParameter) {
        const example = Object.hasOwn(bodyParameter, "x-example") ? bodyParameter["x-example"] : sample(bodyParameter.schema);
        const media = text(consumes.find(type => /(?:\/json|\+json)(?:;|$)/i.test(String(type))), text(consumes[0], "application/json"));
        if (!/(?:\/json|\+json)(?:;|$)/i.test(media) && !(media === "text/plain" && typeof example === "string")) throw new Error("Body samples support JSON media types or text/plain string schemas only");
        body = { mode: "raw", raw: media === "text/plain" ? example : boundedJson(example, 8000000, true), ...(media === "text/plain" ? {} : { options: { raw: { language: "json" } } }) };
        if (!headers.some(h => String(h.key).toLowerCase() === "content-type")) headers.push({ key: "Content-Type", value: media });
      }
      if (forms.length) {
        const file = forms.some(form => form.type === "file");
        const media = file || consumes.includes("multipart/form-data") ? "multipart/form-data" : "application/x-www-form-urlencoded";
        if (consumes.length && !consumes.includes(media)) throw new Error("formData requires a compatible declared form MIME type");
        body = media === "multipart/form-data" ? { mode: "formdata", formdata: forms } : { mode: "urlencoded", urlencoded: forms.map(({ type: _type, ...form }) => form) };
      }
      const bodySize = body ? boundedJson(body, 8000000).length : 0;
      const schemes = schemesFor(operation);
      for (const scheme of schemes) {
        if (items.length >= 5000) throw new Error("Collection exceeds 5,000 generated requests; split the specification");
        bodyCharacters += bodySize;
        if (bodyCharacters > 8000000) throw new Error("Generated body text exceeds 8,000,000 characters; split the specification");
        const encode = (value: string) => encodeURIComponent(value).replace(/%7B%7B([^]*?)%7D%7D/g, "{{$1}}");
        const suffix = query.length ? "?" + query.map(q => encode(String(q.key)) + "=" + encode(String(q.value))).join("&") : "";
        const raw = `${scheme}://${host}${basePath.replace(/\/$/, "")}${requestPath}${suffix}`;
        const item = { name: text(operation.summary, text(operation.operationId, `${method.toUpperCase()} ${path}`)) + (schemes.length > 1 ? ` (${scheme})` : ""),
          request: { method: method.toUpperCase(), url: { raw, protocol: scheme, host: hostname.startsWith("[") ? [hostname] : hostname.split("."), ...(port ? { port } : {}), path: (basePath.replace(/\/$/, "") + requestPath).slice(1).split("/"), query, variable: pathVariables }, header: headers,
            description: text(operation.description, text(operation.summary)), ...(body ? { body } : {}) } };
        requestCharacters += boundedJson(item, 12000000).length;
        if (requestCharacters > 12000000) throw new Error("Collection request text exceeds 12,000,000 characters; split the specification");
        items.push(item);
      }
    }
  }
  const collection = {
    info: { name: info.title, schema: POSTMAN_SCHEMA, description: "Converted from Swagger 2.0. Examples or placeholders are supplied for parameters and bodies. Configure any unset server variables and authentication in Postman; no request was sent." },
    item: items, variable: [...variables].map(([key, value]) => ({ key, value, type: "string" })),
  };
  return { output: JSON.stringify(collection, null, 2), info: `${items.length} requests · Swagger 2.0 → Postman v2.1 · no requests sent` };
}
