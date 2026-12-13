"use server";

/**
 * Contact messages server action.
 *
 * Anonymous and authenticated users can insert messages into public.contact_messages.
 * RLS policy restricts insert to is_read = false, and anon has INSERT-only grants
 * (no SELECT). Therefore, this server action uses a plain insert with NO .select().
 *
 * Includes honeypot field check and Zod validation mirroring the SQL check constraints:
 * - name: 1-100 characters
 * - email: 3-254 characters, valid email regex
 * - subject: optional, max 150 characters
 * - message: 10-5000 characters
 * - is_read: false
 */
import { z } from "zod";
import { createClient } from "@/domains/finance/lib/supabase/server";

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const contactMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Email is too short.")
    .max(254, "Email must be 254 characters or fewer.")
    .regex(EMAIL_RE, "Please enter a valid email address."),
  subject: z
    .string()
    .trim()
    .max(150, "Subject must be 150 characters or fewer.")
    .optional()
    .nullable(),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(5000, "Message must be 5000 characters or fewer."),
  // Honeypot field (hidden from human visitors)
  website_hp: z.string().optional(),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

export type ContactMessageResult = {
  ok: boolean;
  error?: string;
};

export async function submitContactMessage(
  rawInput: Record<string, unknown>,
): Promise<ContactMessageResult> {
  // 1. Honeypot check: If the hidden honeypot field has a value, silently drop
  if (rawInput.website_hp && String(rawInput.website_hp).trim().length > 0) {
    return { ok: true };
  }

  // 2. Validate input
  const parseResult = contactMessageSchema.safeParse(rawInput);
  if (!parseResult.success) {
    const firstIssue = parseResult.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message || "Invalid contact form input.",
    };
  }

  const { name, email, subject, message } = parseResult.data;

  try {
    const supabase = createClient();

    // Plain insert with NO .select() — anon cannot read contact_messages rows
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject: subject || null,
      message,
      is_read: false,
    });

    if (error) {
      console.error("submitContactMessage database error:", error.code);
      return {
        ok: false,
        error: "Unable to send your message right now. Please try again later.",
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("submitContactMessage unexpected error:", err);
    return {
      ok: false,
      error: "Unable to send your message right now. Please try again later.",
    };
  }
}
