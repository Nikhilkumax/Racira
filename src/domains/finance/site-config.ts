/**
 * Finance site configuration — routing and contact constants.
 *
 * All Finance links must go through financeHref(), so a later move to a
 * subdomain only changes FINANCE_BASE.
 */

/** Base path for all Finance routes. */
export const FINANCE_BASE = "/finance";

/** Build a Finance-relative URL. */
export function financeHref(path = ""): string {
  return FINANCE_BASE + path;
}

import { CONTACT_EMAIL } from "@/lib/site/operator";

/** Public editorial contact email. */
export const FINANCE_CONTACT_EMAIL = CONTACT_EMAIL;

/** Date string shown on legal / policy pages. */
export const LEGAL_LAST_UPDATED = "November 3, 2026";

