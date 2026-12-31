import { CSS_NAMED_COLORS, parseColor } from "./color";

/** Split CSS arguments while retaining commas inside color functions. */
function argumentsOf(body: string): string[] | null {
  const parts: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "(") depth++;
    if (body[i] === ")" && --depth < 0) return null;
    if (body[i] === "," && depth === 0) { parts.push(body.slice(start, i).trim()); start = i + 1; }
  }
  parts.push(body.slice(start).trim());
  return depth === 0 && parts.every(Boolean) ? parts : null;
}

/** Reverse literal-color linear gradients with optional percentage stop positions. */
export function reverseLinearGradient(input: string): string | null {
  const match = input.trim().match(/^linear-gradient\(([\s\S]*)\)$/i);
  if (!match) return null;
  const parts = argumentsOf(match[1]);
  if (!parts) return null;
  const direction = /^(?:[+-]?(?:\d+\.?\d*|\.\d+)(?:deg|grad|rad|turn)|to\s+(?:(?:left|right)(?:\s+(?:top|bottom))?|(?:top|bottom)(?:\s+(?:left|right))?))$/i;
  const head = direction.test(parts[0]) ? parts.shift() : undefined;
  if (parts.length < 2) return null;
  const stops: Array<{ color: string; pos: number | null }> = [];
  for (const part of parts) {
    const hit = part.match(/^(.*?)(?:\s+([+-]?(?:\d+\.?\d*|\.\d+)%)?(?:\s+([+-]?(?:\d+\.?\d*|\.\d+)%))?)?$/);
    if (!hit || !parseColor(hit[1])) return null;
    const literal = hit[1].toLowerCase().replace(/grey/g, "gray");
    if (!/^(?:#|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\()/i.test(literal) && literal !== "transparent" && !CSS_NAMED_COLORS.some(([name]) => name === literal)) return null;
    const positions = [hit[2], hit[3]].filter((v): v is string => v !== undefined);
    if (!positions.length) stops.push({ color: hit[1], pos: null });
    else for (const p of positions) {
      const pos = Number(p.slice(0, -1));
      if (!Number.isFinite(pos)) return null;
      stops.push({ color: hit[1], pos });
    }
  }
  stops[0].pos ??= 0;
  stops[stops.length - 1].pos ??= 100;
  let last = stops[0].pos!;
  for (const s of stops) if (s.pos !== null) { s.pos = Math.max(last, s.pos); last = s.pos; }
  for (let i = 0; i < stops.length - 1; i++) {
    if (stops[i + 1].pos !== null) continue;
    let end = i + 1;
    while (stops[end].pos === null) end++;
    for (let j = i + 1; j < end; j++) stops[j].pos = stops[i].pos! + (stops[end].pos! - stops[i].pos!) * (j - i) / (end - i);
    i = end - 1;
  }
  const flipped = stops.reverse().map(s => `${s.color} ${Number((100 - s.pos!).toFixed(8))}%`);
  return `linear-gradient(${head ? head + ", " : ""}${flipped.join(", ")})`;
}
