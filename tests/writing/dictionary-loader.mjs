import { readFile } from "node:fs/promises";

// Mirror Next's asset/source rule for the component test runtime.
export function resolve(specifier, context, next) {
  if (/^dictionary-en\/index\.(aff|dic)$/.test(specifier)) {
    const filename = specifier.slice("dictionary-en/".length);
    const url = new URL(`../../node_modules/dictionary-en/${filename}`, import.meta.url);
    return { url: url.href, shortCircuit: true };
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (/\/dictionary-en\/index\.(aff|dic)$/.test(url)) {
    return {
      format: "module",
      source: `export default ${JSON.stringify(await readFile(new URL(url), "utf8"))}`,
      shortCircuit: true,
    };
  }
  return next(url, context);
}
