import "server-only";
import { matchesAdminEmail } from "./admin-email-policy";

/** Edge-safe server policy; never import into a Client Component. */
export function isAdminEmail(email: string | null | undefined): boolean {
  return matchesAdminEmail(email, process.env.ADMIN_EMAILS);
}
