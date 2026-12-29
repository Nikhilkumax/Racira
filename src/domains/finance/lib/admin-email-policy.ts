/** Shared matcher with no runtime imports or access to server environment. */
export function matchesAdminEmail(
  email: string | null | undefined,
  adminEmails: string | undefined,
): boolean {
  if (!email) return false;
  const allowed = (adminEmails ?? "")
    .split(/[,\n]/)
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}
