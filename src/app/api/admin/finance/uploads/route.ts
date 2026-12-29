import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AdminAuthorizationError, requireAdmin } from "@/domains/finance/data/auth";
import { createClient } from "@/domains/finance/lib/supabase/server";

const BUCKET = "finance-images";
const uploadPath = z.string().regex(/^\d{4}\/(?:0[1-9]|1[0-2])\/[0-9a-f-]{36}\.(?:webp|jpg)$/);
const inputSchema = z.discriminatedUnion("operation", [
  z.object({
    operation: z.literal("prepare"),
    contentType: z.enum(["image/webp", "image/jpeg"]),
    size: z.number().int().min(1).max(5 * 1024 * 1024),
  }),
  z.object({
    operation: z.literal("complete"), path: uploadPath,
    alt: z.string().trim().max(200),
    width: z.number().int().min(1).max(1600),
    height: z.number().int().min(1).max(1600),
  }),
  z.object({ operation: z.literal("discard"), path: uploadPath }),
]);

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Each upload phase verifies the current user and server email allowlist. */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return json({ error: "Forbidden" }, 403);
    const parsed = inputSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return json({ error: "Invalid upload request." }, 400);
    const input = parsed.data;
    const db = createClient();
    const storage = db.storage.from(BUCKET);

    if (input.operation === "prepare") {
      const now = new Date();
      const ext = input.contentType === "image/webp" ? "webp" : "jpg";
      const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${ext}`;
      const { data, error } = await storage.createSignedUploadUrl(path, { upsert: false });
      if (error || !data) return json({ error: "Could not authorize the image upload." }, 500);
      return json({ path: data.path, token: data.token });
    }

    if (input.operation === "discard") {
      const { error } = await storage.remove([input.path]);
      return error ? json({ error: "Could not remove the image." }, 500) : json({ success: true });
    }

    const { data: urlData } = storage.getPublicUrl(input.path);
    const { data, error } = await db.from("media")
      .insert({ url: urlData.publicUrl, alt: input.alt, width: input.width, height: input.height })
      .select("id, url, width, height").single();
    if (error || !data) {
      await storage.remove([input.path]);
      return json({ error: "Image uploaded but could not be saved to the library. Please try again." }, 500);
    }
    return json(data);
  } catch (error) {
    if (error instanceof AdminAuthorizationError) return json({ error: error.message }, error.status);
    return json({ error: "Could not process the image upload." }, 500);
  }
}
