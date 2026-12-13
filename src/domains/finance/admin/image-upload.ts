/**
 * image-upload.ts – browser-only upload helper.
 * NO "use server" – runs entirely in the browser.
 *
 * Resizes the image on a canvas, uploads to Supabase Storage under the
 * editor's session, then inserts a row into the media table and returns it.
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

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function storagePath(ext: string): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = pad2(now.getUTCMonth() + 1);
  const id = crypto.randomUUID();
  return `${yyyy}/${mm}/${id}.${ext}`;
}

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

  // 3. Upload to Storage
  const path = storagePath(ext);
  const supabase = createClient();

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, {
      contentType: mimeType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const url = publicUrlData.publicUrl;

  // 4. Insert media row
  const safeAlt = alt.trim().slice(0, 200);

  const { data: mediaRow, error: insertError } = await supabase
    .from("media")
    .insert({ url, alt: safeAlt, width: w, height: h })
    .select("id, url, width, height")
    .single();

  if (insertError || !mediaRow) {
    // Cleanup the orphaned storage object
    await supabase.storage.from(BUCKET).remove([path]);
    throw new Error(
      "Image uploaded but could not be saved to the library. Please try again.",
    );
  }

  return {
    id: mediaRow.id as string,
    url: mediaRow.url as string,
    width: mediaRow.width as number,
    height: mediaRow.height as number,
  };
}

