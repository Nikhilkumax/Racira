import { TraceMap, eachMapping } from "@jridgewell/trace-mapping";
import { readSafeJsonObject } from "./validated-json";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function validateMappings(text: string, sourceCount: number, nameCount: number): void {
  let source = 0, originalLine = 0, originalColumn = 0, name = 0, segments = 0;
  const fail = (message: string): never => { throw new Error(`Invalid source-map mappings: ${message}`); };
  for (const [line, encodedLine] of text.split(";").entries()) {
    let column = 0;
    if (!encodedLine) continue;
    for (const segment of encodedLine.split(",")) {
      if (++segments > 100000) fail("more than 100,000 segments; split the map before decoding");
      if (!segment) fail(`empty segment on generated line ${line + 1}`);
      const values: number[] = [];
      let value = 0, multiplier = 1, groups = 0;
      for (const char of segment) {
        const digit = alphabet.indexOf(char);
        if (digit < 0) fail("only Base64 VLQ characters, commas and semicolons are accepted");
        groups++;
        value += (digit & 31) * multiplier;
        if (groups > 7 || value > 0xffffffff) fail("VLQ integer exceeds the supported 32-bit range");
        if (digit & 32) multiplier *= 32;
        else {
          const magnitude = Math.floor(value / 2);
          values.push(value & 1 ? -magnitude : magnitude);
          value = 0; multiplier = 1; groups = 0;
        }
      }
      if (groups) fail("unterminated VLQ value");
      if (![1, 4, 5].includes(values.length)) fail("a segment must contain 1, 4 or 5 VLQ values");
      if (values[0] < 0) fail("generated columns must be ordered");
      column += values[0];
      if (values.length > 1) {
        source += values[1]; originalLine += values[2]; originalColumn += values[3];
        if (source < 0 || source >= sourceCount) fail("source index is outside the sources array");
        if (originalLine < 0 || originalColumn < 0) fail("original coordinates cannot be negative");
        if (values.length === 5) { name += values[4]; if (name < 0 || name >= nameCount) fail("name index is outside the names array"); }
      }
      if ([column, originalLine, originalColumn].some(n => n > 0x7fffffff)) fail("decoded coordinate exceeds the supported 32-bit range");
    }
  }
}

export function decodeSourceMap(input: string): { output: string; info: string } {
  const map = readSafeJsonObject(input);
  if (Object.hasOwn(map, "sections")) throw new Error("Indexed source maps (sections) are not supported. Paste a flat version 3 map; section URLs are never fetched.");
  if (map.version !== 3) throw new Error("Only source-map version 3 is supported");
  if (!Array.isArray(map.sources) || map.sources.some(source => typeof source !== "string")) throw new Error("Source-map sources must be an array of strings");
  const names = map.names ?? [];
  if (!Array.isArray(names) || names.some(name => typeof name !== "string")) throw new Error("Source-map names must be an array of strings");
  if (typeof map.mappings !== "string") throw new Error("Source-map mappings must be a VLQ string");
  for (const field of ["file", "sourceRoot"]) if (map[field] !== undefined && typeof map[field] !== "string") throw new Error(`Source-map ${field} must be a string`);
  const content = map.sourcesContent;
  if (content !== undefined && (!Array.isArray(content) || content.length !== map.sources.length || content.some(value => value !== null && typeof value !== "string"))) throw new Error("sourcesContent must contain one string or null per source");
  validateMappings(map.mappings, map.sources.length, names.length);
  const trace = new TraceMap(JSON.stringify({ version: 3, file: map.file, sourceRoot: map.sourceRoot, sources: map.sources, names, mappings: map.mappings, sourcesContent: content }));
  const mappings: Record<string, unknown>[] = [];
  let mapped = 0;
  eachMapping(trace, entry => {
    if (entry.source !== null) mapped++;
    mappings.push({
      generatedLine: entry.generatedLine, generatedColumn: entry.generatedColumn,
      generatedPosition: `${entry.generatedLine}:${entry.generatedColumn}`,
      source: entry.source, originalLine: entry.originalLine, originalColumn: entry.originalColumn,
      originalPosition: entry.originalLine === null ? null : `${entry.originalLine}:${entry.originalColumn}`,
      name: entry.name,
    });
  });
  return {
    output: JSON.stringify({ version: 3, file: map.file ?? null, sourceRoot: map.sourceRoot ?? null,
      sources: trace.sources.map((source, i) => ({ source, resolvedSource: trace.resolvedSources[i], content: trace.sourcesContent?.[i] ?? null })), names, mappings }, null, 2),
    info: `${mapped} mapped segments · ${mappings.length - mapped} unmapped segments · ${trace.sources.length} sources · no sources fetched`,
  };
}
