"use server";

import { requireAdmin } from "./auth";

/** Expose only a yes/no decision to the sign-in UI, never the allowlist. */
export async function verifyAdminSession(): Promise<boolean> {
  try {
    await requireAdmin();
    return true;
  } catch {
    return false;
  }
}
