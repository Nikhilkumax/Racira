export const CLIP_SHAPES = ["circle", "triangle", "star"] as const;
export type ClipShape = typeof CLIP_SHAPES[number];
let generation = 0;

export function generateClipSvg(shape?: ClipShape): string {
  const selected = shape ?? CLIP_SHAPES[Math.floor(Math.random() * CLIP_SHAPES.length)];
  if (!CLIP_SHAPES.includes(selected)) throw new Error("Unsupported clip-path shape");
  const id = `racira-clip-${crypto.randomUUID()}-${++generation}-${selected}`;
  const geometry = selected === "circle" ? '<circle cx="50" cy="50" r="40"/>'
    : selected === "triangle" ? '<polygon points="50,10 90,90 10,90"/>'
    : '<polygon points="50,5 61,35 95,35 68,57 79,90 50,70 21,90 32,57 5,35 39,35"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" aria-label="${selected} clip-path preview">\n  <defs><clipPath id="${id}" clipPathUnits="userSpaceOnUse">${geometry}</clipPath></defs>\n  <rect width="100" height="100" fill="currentColor" clip-path="url(#${id})"/>\n</svg>`;
}
