import "server-only";
import { createClient } from "@/domains/finance/lib/supabase/server";

/**
 * Guard for privileged finance operations.
 * Fails closed unless the user holds a valid Supabase Auth session
 * and their app_metadata.role is strictly "admin".
 */
export async function requireAdmin() {
  const { data, error } = await createClient().auth.getUser();
  if (error || !data.user) {
    throw new Error("Unauthorized");
  }
  if (data.user.app_metadata?.role !== "admin") {
    throw new Error("Forbidden: Admin role required");
  }
  return data.user;
}

