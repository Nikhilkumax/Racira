import { XMLParser, XMLBuilder, XMLValidator } from "fast-xml-parser";
import { PDFDocument } from "pdf-lib";

export const SVG_LIMITS = { bytes: 5 * 1024 * 1024, dimension: 8192, pixels: 16 * 1024 * 1024, loadMs: 15000 };
export interface PreparedSvg { svg: string; width: number; height: number }

export function decodeSvg(bytes: Uint8Array): string {
  if (bytes.length > SVG_LIMITS.bytes) throw new Error("SVG files must be no larger than 5 MiB.");
  const head = new TextDecoder("ascii").decode(bytes.subarray(0, 256));
  const declared = head.match(/<\?xml[^?]*encoding\s*=\s*["']([^"']+)["']/i)?.[1];
  const encoding = bytes[0] === 255 && bytes[1] === 254 ? "utf-16le" : bytes[0] === 254 && bytes[1] === 255 ? "utf-16be" : declared ?? "utf-8";
  try { return new TextDecoder(encoding, { fatal: true }).decode(bytes); }
  catch { throw new Error("The SVG text encoding could not be read. Save the artwork as UTF-8 SVG and try again."); }
}

/** Resolve an SVG's CSS pixel dimensions before allocating a canvas. */
export function prepareSvg(source: string): PreparedSvg {
  if (new TextEncoder().encode(source).length > SVG_LIMITS.bytes) throw new Error("SVG files must be no larger than 5 MiB.");
  if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source) || XMLValidator.validate(source) !== true) throw new Error("Choose a well-formed SVG without document types, stylesheets or entity declarations.");
  const parsed = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", parseTagValue: false, trimValues: false }).parse(source);
  // The normalized Blob below is UTF-8, regardless of the source's encoding.
  delete parsed["?xml"];
  if (!Object.hasOwn(parsed, "svg") || Array.isArray(parsed.svg) || Object.keys(parsed).some(k => k !== "svg" && !k.startsWith("?"))) throw new Error("The file must contain one SVG root element.");
  if (typeof parsed.svg !== "object" || !parsed.svg) parsed.svg = { "#text": String(parsed.svg ?? "") };
  const root = parsed.svg;
  const visit = (value: unknown, key = "") => {
    const local = key.split(":").pop()!.toLowerCase();
    if (["script", "foreignobject", "iframe", "audio", "video", "animate", "animatetransform", "animatemotion", "set"].includes(local)) throw new Error("SVG scripts, embedded documents and animation are not supported.");
    if (Array.isArray(value)) { value.forEach(v => visit(v, key)); return; }
    if (value && typeof value === "object") {
      for (const [name, child] of Object.entries(value)) {
        if (name.startsWith("@")) {
          const attribute = name.slice(1).split(":").pop()!.toLowerCase();
          if (attribute.startsWith("on") || attribute === "base") throw new Error("SVG event handlers and external base URLs are not supported.");
          if (attribute === "href" && !/^#/.test(String(child)) && !(local === "image" && /^data:image\/(?:png|jpeg);base64,[a-z\d+/=\s]+$/i.test(String(child)))) throw new Error("External SVG resources are not supported. Embed PNG/JPEG images as data URLs or use internal references.");
          // Paint/filter/cursor attributes can contain URLs just like CSS.
          if (attribute === "style" || /url\s*\(/i.test(String(child))) visit(String(child), "style");
        } else visit(child, local === "style" && name === "#text" ? "style" : name);
      }
    } else if (local === "style") {
      const css = String(value);
      if (/@import|@font-face|\\/i.test(css) || [...css.matchAll(/url\s*\(\s*(['"]?)(.*?)\1\s*\)/gi)].some(m => !m[2].trim().startsWith("#"))) throw new Error("External SVG styles, fonts and URL resources are not supported.");
    }
  };
  visit(root, "svg");
  const view = root["@viewBox"] === undefined ? undefined : String(root["@viewBox"]).trim().split(/[\s,]+/).map(Number);
  if (view && (view.length !== 4 || !view.every(Number.isFinite) || view[2] <= 0 || view[3] <= 0)) throw new Error("SVG viewBox must contain four numbers with positive width and height.");
  const dimension = (value: unknown): number | undefined => {
    if (value === undefined || /^\d+(?:\.\d+)?%$/.test(String(value))) return undefined;
    const match = /^([+]?(?:\d+(?:\.\d*)?|\.\d+))(px|pt|pc|mm|cm|in)?$/i.exec(String(value).trim());
    if (!match) throw new Error("SVG dimensions must use positive pixels or physical units, or a viewBox.");
    const unit = (match[2] ?? "px").toLowerCase();
    return Number(match[1]) * ({ px: 1, pt: 96 / 72, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 }[unit]!);
  };
  let width = dimension(root["@width"]), height = dimension(root["@height"]);
  if (view) {
    if (width === undefined && height === undefined) { width = view[2]; height = view[3]; }
    else if (width === undefined) width = height! * view[2] / view[3];
    else if (height === undefined) height = width * view[3] / view[2];
  }
  if (width === undefined || height === undefined || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error("Give the SVG positive width and height, or a valid viewBox to determine its size.");
  if (width > SVG_LIMITS.dimension || height > SVG_LIMITS.dimension || Math.ceil(width) * Math.ceil(height) > SVG_LIMITS.pixels) throw new Error("SVG rendering is limited to 8192 pixels per side and 16 megapixels in total.");
  root["@width"] = String(width); root["@height"] = String(height); root["@xmlns"] = "http://www.w3.org/2000/svg";
  return { svg: new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: "@" }).build(parsed), width, height };
}

export interface ImagePlatform {
  createURL(blob: Blob): string;
  revokeURL(url: string): void;
  image(): HTMLImageElement;
  canvas(): HTMLCanvasElement;
  schedule(callback: () => void, milliseconds: number): ReturnType<typeof setTimeout>;
  cancel(timer: ReturnType<typeof setTimeout>): void;
}
const browserPlatform = (): ImagePlatform => ({
  createURL: blob => URL.createObjectURL(blob), revokeURL: url => URL.revokeObjectURL(url),
  image: () => new Image(), canvas: () => document.createElement("canvas"),
  schedule: (fn, ms) => setTimeout(fn, ms), cancel: timer => clearTimeout(timer),
});

/** Browser I/O is isolated so load/error/timeout/URL cleanup can be tested in Node. */
export async function renderSvgPng(prepared: PreparedSvg, platform = browserPlatform()): Promise<Uint8Array> {
  const url = platform.createURL(new Blob([prepared.svg], { type: "image/svg+xml;charset=utf-8" }));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let image: HTMLImageElement | undefined;
  let canvas: HTMLCanvasElement | undefined;
  try {
    image = platform.image();
    const loaded = image;
    await new Promise<void>((resolve, reject) => {
      timer = platform.schedule(() => reject(new Error("SVG image loading timed out. Simplify the artwork and try again.")), SVG_LIMITS.loadMs);
      loaded.onload = () => resolve();
      loaded.onerror = () => reject(new Error("The SVG image could not be decoded. Check its markup and embedded resources."));
      loaded.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("The SVG decoded without a usable image size.");
    canvas = platform.canvas(); canvas.width = Math.ceil(prepared.width); canvas.height = Math.ceil(prepared.height);
    const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("SVG rendering needs a browser with canvas support.");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas!.toBlob(value => value ? resolve(value) : reject(new Error("The SVG could not be encoded as an image.")), "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    if (timer !== undefined) platform.cancel(timer);
    if (image) { image.onload = null; image.onerror = null; image.src = ""; }
    if (canvas) { canvas.width = 0; canvas.height = 0; }
    platform.revokeURL(url);
  }
}

export async function svgToPdf(file: File, renderer = renderSvgPng): Promise<Uint8Array> {
  const prepared = prepareSvg(decodeSvg(new Uint8Array(await file.arrayBuffer())));
  const png = await renderer(prepared);
  const doc = await PDFDocument.create(); const image = await doc.embedPng(png);
  doc.addPage([prepared.width, prepared.height]).drawImage(image, { x: 0, y: 0, width: prepared.width, height: prepared.height });
  return doc.save();
}
