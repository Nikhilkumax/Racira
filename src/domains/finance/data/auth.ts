import "server-only";
import { createClient, isSupabaseConfigured } from "@/domains/finance/lib/supabase/server";
import { isAdminEmail } from "@/domains/finance/lib/admin-emails.server";

export class AdminAuthorizationError extends Error {
  constructor(public readonly status: 401 | 403) {
    super(status === 401 ? "Unauthorized" : "Forbidden");
  }
}

/**
 * Guard for privileged finance operations.
 * Fails closed unless the user holds a valid Supabase Auth session
 * verified by auth.getUser() and their email is in server-only ADMIN_EMAILS.
 * An empty allowlist grants nobody access.
 */
export async function requireAdmin() {
  if (!isSupabaseConfigured()) throw new AdminAuthorizationError(401);
  const { data, error } = await createClient().auth.getUser();
  if (error || !data.user) {
    throw new AdminAuthorizationError(401);
  }
  if (!isAdminEmail(data.user.email)) {
    throw new AdminAuthorizationError(403);
  }
  return data.user;
}

