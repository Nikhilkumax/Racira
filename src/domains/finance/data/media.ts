"use server";

/**
 * Media library — Supabase Storage + `media` table.
 *
 * addMediaUrl: register an external https URL (admin only).
 * listMedia:   returns all media rows, newest first.
 * deleteMedia: removes the DB row and best-effort cleans the Storage object.
 *
 * File/Blob uploads are intentionally NOT here — they happen in the browser
 * via uploadFinanceImage (image-upload.ts). No exported function in this
 * module takes a File, Blob, or class instance.
 */
import { createClient } from "@/domains/finance/lib/supabase/server";
import { requireAdmin } from "./auth";
import type { MediaItem } from "@/types/finance/db";

const BUCKET = "finance-images";
const BUCKET_URL_PATH = `/storage/v1/object/public/${BUCKET}/`;

export async function listMedia(): Promise<MediaItem[]> {
  const { data, error } = await createClient()
    .from("media")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Failed to load media items.");
  return (data ?? []) as MediaItem[];
}

/**
 * Register an external https image URL in the media table.
 * URL must be https, trimmed, max 2048 chars. Alt trimmed to max 200 chars.
 */
export async function addMediaUrl(url: string, alt = ""): Promise<MediaItem> {
  await requireAdmin();
  const db = createClient();

  const safeUrl = url.trim();
  if (
    !safeUrl ||
    safeUrl.length > 2048 ||
    !/^https:\/\/[^\s]+$/i.test(safeUrl)
  ) {
    throw new Error(
      "Image URL must be a valid https URL up to 2048 characters.",
    );
  }

  const safeAlt = alt.trim().slice(0, 200);

  const { data, error } = await db
    .from("media")
    .insert({ url: safeUrl, alt: safeAlt, width: 1600, height: 1067 })
    .select("*")
    .single();

  if (error) throw new Error("Failed to register image URL.");
  return data as MediaItem;
}

export async function deleteMedia(id: string): Promise<boolean> {
  await requireAdmin();
  const db = createClient();

  const { data: row, error: fetchError } = await db
    .from("media")
    .select("url")
    .eq("id", id)
    .maybeSingle();
  if (fetchError) throw new Error("Failed to look up media item.");
  if (!row) return false;

  const { error: delError } = await db.from("media").delete().eq("id", id);
  if (delError) throw new Error("Failed to delete media record.");

  // Best-effort Storage cleanup; only for URLs pointing at our own bucket.
  if (row.url.includes(BUCKET_URL_PATH)) {
    const path = row.url.split(BUCKET_URL_PATH)[1];
    if (path) {
      const { error: rmError } = await db.storage
        .from(BUCKET)
        .remove([path]);
      if (rmError) {
        console.warn(
          `media object cleanup failed for ${path}: ${rmError.message}`,
        );
      }
    }
  }

  return true;
}
