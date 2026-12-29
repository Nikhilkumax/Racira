/**
 * image-upload.ts – browser-only upload helper.
 * NO "use server" – runs entirely in the browser.
 *
 * Resizes the image on a canvas. A guarded server endpoint authorizes the
 * Storage upload and registers the media row; no allowlist reaches the browser.
 */
import { createClient } from "@/domains/finance/lib/supabase/client";

const BUCKET = "finance-images";
const MAX_SIDE = 1600;
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const WEBP_SUPPORTED = typeof document !== "undefined" && (() => {
  try {
    return document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
})();

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(blob);
  });
}

async function resizeToBlob(
  bitmap: ImageBitmap,
  quality: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const { width: origW, height: origH } = bitmap;
  let w = origW;
  let h = origH;

  if (Math.max(w, h) > MAX_SIDE) {
    if (w >= h) {
      h = Math.round((h / w) * MAX_SIDE);
      w = MAX_SIDE;
    } else {
      w = Math.round((w / h) * MAX_SIDE);
      h = MAX_SIDE;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  ctx.drawImage(bitmap, 0, 0, w, h);

  const mimeType = WEBP_SUPPORTED ? "image/webp" : "image/jpeg";
  const ext = WEBP_SUPPORTED ? "webp" : "jpg";

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Canvas export failed."));
          return;
        }
        resolve({ blob, width: w, height: h });
      },
      mimeType,
      quality,
    );
  }).then((result) => ({ ...(result as { blob: Blob; width: number; height: number }), ext } as unknown as { blob: Blob; width: number; height: number }));

  // TypeScript note: ext is used by the caller via closure below.
  void ext;
}

export async function uploadFinanceImage(
  file: File,
  alt: string,
): Promise<{ id: string; url: string; width: number; height: number }> {
  // 1. Decode
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      "This file is not a readable image. Use JPEG, PNG or WebP.",
    );
  }

  // 2. Resize + export
  const { width: origW, height: origH } = bitmap;
  let w = origW;
  let h = origH;

  if (Math.max(w, h) > MAX_SIDE) {
    if (w >= h) {
      h = Math.round((h / w) * MAX_SIDE);
      w = MAX_SIDE;
    } else {
      w = Math.round((w / h) * MAX_SIDE);
      h = MAX_SIDE;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  const mimeType = WEBP_SUPPORTED ? "image/webp" : "image/jpeg";
  const ext = WEBP_SUPPORTED ? "webp" : "jpg";

  async function exportBlob(quality: number): Promise<Blob> {
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) reject(new Error("Canvas export failed."));
          else resolve(blob);
        },
        mimeType,
        quality,
      );
    });
  }

  let blob = await exportBlob(0.85);

  if (blob.size > MAX_BYTES) {
    for (const q of [0.75, 0.65, 0.55, 0.45]) {
      blob = await exportBlob(q);
      if (blob.size <= MAX_BYTES) break;
    }
  }

  if (blob.size > MAX_BYTES) {
    throw new Error(
      "The image is too large to upload even after compression. Please resize it and try again.",
    );
  }

  // Authorization and media writes stay on the server. Binary data still goes
  // directly to Storage, preserving the existing 5 MB limit and compression.
  async function uploadRequest(body: object) {
    const response = await fetch("/api/admin/finance/uploads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Upload failed.");
    return data;
  }

  const prepared = await uploadRequest({ operation: "prepare", contentType: mimeType, size: blob.size });
  const supabase = createClient();
  const { error: uploadError } = await supabase.storage.from(BUCKET)
    .uploadToSignedUrl(prepared.path, prepared.token, blob, {
      contentType: mimeType, cacheControl: "31536000",
    });
  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

  return uploadRequest({
    operation: "complete", path: prepared.path,
    alt: alt.trim().slice(0, 200), width: w, height: h,
  });
}
