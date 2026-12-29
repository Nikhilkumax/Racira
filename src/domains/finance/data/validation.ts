import { z } from "zod";
import { ARTICLE_RESERVED_SLUGS } from "@/lib/routing/slug-rules";

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const articleSlugSchema = z.string()
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens (e.g. market-update).")
  .refine((slug) => !(ARTICLE_RESERVED_SLUGS as readonly string[]).includes(slug),
    "That article slug is reserved for a fixed Finance page.");

export function formatZodError(error: z.ZodError): string {
  return error.issues[0]?.message || "Validation failed.";
}

export function handleDatabaseError(error: unknown, fallbackMessage: string): never {
  if (error && typeof error === "object") {
    const e = error as { code?: string };
    if (e.code === "23505") {
      throw new Error("That slug is already in use.");
    }
  }
  throw new Error(fallbackMessage);
}

export const postSchema = z
  .object({
    slug: articleSlugSchema,
    title: z
      .string()
      .min(1, "Title is required.")
      .max(200, "Title must be 200 characters or fewer."),
    excerpt: z
      .string()
      .max(500, "Excerpt must be 500 characters or fewer.")
      .default(""),
    content: z
      .string()
      .max(200000, "Content must be 200,000 characters or fewer.")
      .default(""),
    meta_title: z
      .string()
      .max(120, "Meta title must be 120 characters or fewer.")
      .optional(),
    meta_description: z
      .string()
      .max(320, "Meta description must be 320 characters or fewer.")
      .optional(),
    cover_url: z
      .string()
      .max(2048, "Cover URL must be 2048 characters or fewer.")
      .refine(
        (v) => !v || (v.startsWith("https://") && z.string().url().safeParse(v).success),
        "Cover URL must be empty or a valid https URL.",
      )
      .nullable()
      .optional()
      .transform((v) => v ?? null),
    cover_image_alt: z
      .string()
      .max(200, "Cover alt text must be 200 characters or fewer.")
      .nullable()
      .optional()
      .transform((v) => (v && v.trim() ? v.trim() : null)),
    reading_time: z
      .number()
      .int("Reading time must be an integer.")
      .min(1, "Reading time must be at least 1 minute.")
      .max(120, "Reading time must be 120 minutes or fewer.")
      .default(1),
    status: z.enum(["draft", "scheduled", "published"]).default("draft"),
    author_id: z.string().uuid("A valid author is required."),
    category_id: z.string().uuid("A valid category is required."),
    tag_ids: z
      .array(z.string().uuid("Invalid tag ID."))
      .max(20, "A maximum of 20 tags is allowed.")
      .default([]),
    featured: z.boolean().default(false),
    published_at: z
      .string()
      .datetime("Published at must be a valid ISO datetime.")
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "scheduled" && !data.published_at) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Scheduled posts require a scheduled date and time.",
        path: ["published_at"],
      });
    }
  });

export const updatePostSchema = z
  .object({
    slug: articleSlugSchema.optional(),
    title: z
      .string()
      .min(1, "Title cannot be empty.")
      .max(200, "Title must be 200 characters or fewer.")
      .optional(),
    excerpt: z
      .string()
      .max(500, "Excerpt must be 500 characters or fewer.")
      .optional(),
    content: z
      .string()
      .max(200000, "Content must be 200,000 characters or fewer.")
      .optional(),
    meta_title: z
      .string()
      .max(120, "Meta title must be 120 characters or fewer.")
      .optional(),
    meta_description: z
      .string()
      .max(320, "Meta description must be 320 characters or fewer.")
      .optional(),
    cover_url: z
      .string()
      .max(2048, "Cover URL must be 2048 characters or fewer.")
      .refine(
        (v) => !v || (v.startsWith("https://") && z.string().url().safeParse(v).success),
        "Cover URL must be empty or a valid https URL.",
      )
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? undefined : v ?? null)),
    cover_image_alt: z
      .string()
      .max(200, "Cover alt text must be 200 characters or fewer.")
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? undefined : v && v.trim() ? v.trim() : null)),
    reading_time: z
      .number()
      .int("Reading time must be an integer.")
      .min(1, "Reading time must be at least 1 minute.")
      .max(120, "Reading time must be 120 minutes or fewer.")
      .optional(),
    status: z.enum(["draft", "scheduled", "published"]).optional(),
    author_id: z.string().uuid("A valid author ID is required.").optional(),
    category_id: z.string().uuid("A valid category ID is required.").optional(),
    tag_ids: z
      .array(z.string().uuid("Invalid tag ID."))
      .max(20, "A maximum of 20 tags is allowed.")
      .optional(),
    featured: z.boolean().optional(),
    published_at: z
      .string()
      .datetime("Published at must be a valid ISO datetime.")
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "scheduled" && data.published_at === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Scheduled posts require a scheduled date and time.",
        path: ["published_at"],
      });
    }
  });

const nullableTrimmedText = (max: number, label: string) =>
  z
    .string()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .nullable()
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === null) return null;
      const trimmed = v.trim();
      return trimmed.length > 0 ? trimmed : null;
    });

export const categorySchema = z.object({
  slug: z
    .string()
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens."),
  name: z
    .string()
    .min(1, "Name is required.")
    .max(80, "Name must be 80 characters or fewer."),
  color: z
    .string()
    .regex(COLOR_REGEX, "Color must be a 6-digit hex code (e.g. #059669)."),
  description: z
    .string()
    .max(300, "Description must be 300 characters or fewer.")
    .default(""),
  nav_group: nullableTrimmedText(60, "Nav group").default(null),
  nav_label: nullableTrimmedText(40, "Header label").default(null),
  is_featured: z.boolean().default(false),
  sort_order: z
    .number()
    .int("Sort order must be an integer.")
    .min(-9999, "Sort order must be -9999 or greater.")
    .max(9999, "Sort order must be 9999 or fewer.")
    .default(0),
});

export const updateCategorySchema = z.object({
  slug: z
    .string()
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens.")
    .optional(),
  name: z
    .string()
    .min(1, "Name cannot be empty.")
    .max(80, "Name must be 80 characters or fewer.")
    .optional(),
  color: z
    .string()
    .regex(COLOR_REGEX, "Color must be a 6-digit hex code (e.g. #059669).")
    .optional(),
  description: z
    .string()
    .max(300, "Description must be 300 characters or fewer.")
    .optional(),
  nav_group: nullableTrimmedText(60, "Nav group"),
  nav_label: nullableTrimmedText(40, "Header label"),
  is_featured: z.boolean().optional(),
  sort_order: z
    .number()
    .int("Sort order must be an integer.")
    .min(-9999, "Sort order must be -9999 or greater.")
    .max(9999, "Sort order must be 9999 or fewer.")
    .optional(),
});

export const tagSchema = z.object({
  slug: z
    .string()
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens."),
  name: z
    .string()
    .min(1, "Name is required.")
    .max(80, "Name must be 80 characters or fewer."),
});

export const updateTagSchema = z.object({
  slug: z
    .string()
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens.")
    .optional(),
  name: z
    .string()
    .min(1, "Name cannot be empty.")
    .max(80, "Name must be 80 characters or fewer.")
    .optional(),
});

export const authorSchema = z.object({
  slug: z
    .string()
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens."),
  name: z
    .string()
    .min(1, "Name is required.")
    .max(80, "Name must be 80 characters or fewer."),
  bio: z
    .string()
    .max(500, "Bio must be 500 characters or fewer.")
    .default(""),
  avatar_url: z
    .string()
    .max(2048, "Avatar URL must be 2048 characters or fewer.")
    .refine(
      (v) => !v || (v.startsWith("https://") && z.string().url().safeParse(v).success),
      "Avatar URL must be empty or a valid https URL.",
    )
    .default(""),
  role: z
    .string()
    .max(80, "Role must be 80 characters or fewer.")
    .default(""),
  twitter: z
    .string()
    .max(80, "Twitter handle must be 80 characters or fewer.")
    .optional(),
  linkedin: z
    .string()
    .max(80, "LinkedIn profile must be 80 characters or fewer.")
    .optional(),
});

export const updateAuthorSchema = z.object({
  slug: z
    .string()
    .max(120, "Slug must be 120 characters or fewer.")
    .regex(SLUG_REGEX, "Slug must be lowercase alphanumeric with hyphens.")
    .optional(),
  name: z
    .string()
    .min(1, "Name cannot be empty.")
    .max(80, "Name must be 80 characters or fewer.")
    .optional(),
  bio: z
    .string()
    .max(500, "Bio must be 500 characters or fewer.")
    .optional(),
  avatar_url: z
    .string()
    .max(2048, "Avatar URL must be 2048 characters or fewer.")
    .refine(
      (v) => !v || (v.startsWith("https://") && z.string().url().safeParse(v).success),
      "Avatar URL must be empty or a valid https URL.",
    )
    .optional(),
  role: z
    .string()
    .max(80, "Role must be 80 characters or fewer.")
    .optional(),
  twitter: z
    .string()
    .max(80, "Twitter handle must be 80 characters or fewer.")
    .optional(),
  linkedin: z
    .string()
    .max(80, "LinkedIn profile must be 80 characters or fewer.")
    .optional(),
});
