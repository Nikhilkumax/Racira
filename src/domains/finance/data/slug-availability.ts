import "server-only";
import { createClient } from "@/domains/finance/lib/supabase/server";

/** Friendly server validation; the database UNIQUE constraint handles races. */
export async function assertSlugAvailable(table: "posts" | "categories", slug: string, excludingId?: string) {
  let query = createClient().from(table).select("id").eq("slug", slug);
  if (excludingId) query = query.neq("id", excludingId);
  const { data, error } = await query.limit(1);
  if (error) throw new Error("Could not check slug availability.");
  if (data?.length) throw new Error("That slug is already in use.");
}
