"use server";

/**
 * Categories, tags, authors data access — Supabase.
 *
 * Public reads use the cookie-free read client (ISR-cacheable, RLS-scoped).
 * Writes use the session client behind requireAdmin() so RLS applies.
 */
import {
  // Public RLS reads (ISR-cacheable — no cookies() access).
  createReadClient,
  // Session client for writes.
  createClient,
  UnconfiguredSupabaseError,
} from "@/domains/finance/lib/supabase/server";
import { requireAdmin } from "./auth";
import {
  categorySchema,
  updateCategorySchema,
  tagSchema,
  updateTagSchema,
  authorSchema,
  updateAuthorSchema,
  formatZodError,
  handleDatabaseError,
} from "./validation";
import type { Author, Category, Tag } from "@/types/finance/db";

/**
 * Graceful degradation for public reads: an unconfigured Supabase (placeholder
 * .env values) renders public pages with empty states instead of 500-ing.
 * Writes remain fail-closed via requireAdmin().
 */
function emptyOnUnconfigured(err: unknown): void {
  if (err instanceof UnconfiguredSupabaseError) return;
  throw err;
}

/* ── Categories ────────────────────────────────────────────────────────── */

export async function listCategories(): Promise<Category[]> {
  try {
    const { data, error } = await createReadClient()
      .from("categories")
      .select("*")
      .order("name", { ascending: true });
    if (error) throw new Error("Failed to load categories.");
    return (data ?? []) as Category[];
  } catch (err) {
    emptyOnUnconfigured(err);
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const { data } = await createReadClient().from("categories").select("*").eq("slug", slug).maybeSingle();
    return (data as Category) ?? null;
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

export async function createCategory(input: Omit<Category, "id">): Promise<Category> {
  await requireAdmin();

  const parseResult = categorySchema.safeParse(input);
  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }
  const validated = parseResult.data;

  const { data, error } = await createClient()
    .from("categories")
    .insert({
      slug: validated.slug,
      name: validated.name,
      description: validated.description,
      color: validated.color,
    })
    .select("*")
    .single();

  if (error) {
    handleDatabaseError(error, "Failed to create category.");
  }
  return data as Category;
}

export async function updateCategory(id: string, patch: Partial<Category>): Promise<Category | null> {
  await requireAdmin();

  const parseResult = updateCategorySchema.safeParse(patch);
  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }
  const validated = parseResult.data;

  const update: Record<string, unknown> = {};
  if (validated.slug !== undefined) update.slug = validated.slug;
  if (validated.name !== undefined) update.name = validated.name;
  if (validated.description !== undefined) update.description = validated.description;
  if (validated.color !== undefined) update.color = validated.color;

  const { data, error } = await createClient()
    .from("categories")
    .update(update)
    .eq("id", id)
    .select("*");

  if (error) {
    handleDatabaseError(error, "Failed to update category.");
  }
  return (data?.[0] as Category) ?? null;
}

export async function deleteCategory(id: string): Promise<boolean> {
  await requireAdmin();
  // FK on posts.category_id is ON DELETE RESTRICT (schema.sql): deleting a
  // category still in use fails loudly instead of orphaning posts.
  const { data, error } = await createClient()
    .from("categories")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    handleDatabaseError(error, "Failed to delete category.");
  }
  return (data?.length ?? 0) > 0;
}

/* ── Tags ──────────────────────────────────────────────────────────────── */

export async function listTags(): Promise<Tag[]> {
  try {
    const { data, error } = await createReadClient()
      .from("tags")
      .select("*")
      .order("name", { ascending: true });
    if (error) throw new Error("Failed to load tags.");
    return (data ?? []) as Tag[];
  } catch (err) {
    emptyOnUnconfigured(err);
    return [];
  }
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  try {
    const { data } = await createReadClient().from("tags").select("*").eq("slug", slug).maybeSingle();
    return (data as Tag) ?? null;
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

export async function createTag(input: Omit<Tag, "id">): Promise<Tag> {
  await requireAdmin();

  const parseResult = tagSchema.safeParse(input);
  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }
  const validated = parseResult.data;

  const { data, error } = await createClient()
    .from("tags")
    .insert({ slug: validated.slug, name: validated.name })
    .select("*")
    .single();

  if (error) {
    handleDatabaseError(error, "Failed to create tag.");
  }
  return data as Tag;
}

export async function deleteTag(id: string): Promise<boolean> {
  await requireAdmin();
  const { data, error } = await createClient()
    .from("tags")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    handleDatabaseError(error, "Failed to delete tag.");
  }
  return (data?.length ?? 0) > 0;
}

/* ── Authors ───────────────────────────────────────────────────────────── */

export async function listAuthors(): Promise<Author[]> {
  try {
    const { data, error } = await createReadClient()
      .from("authors")
      .select("*")
      .order("name", { ascending: true });
    if (error) throw new Error("Failed to load authors.");
    return (data ?? []) as Author[];
  } catch (err) {
    emptyOnUnconfigured(err);
    return [];
  }
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  try {
    const { data } = await createReadClient().from("authors").select("*").eq("slug", slug).maybeSingle();
    return (data as Author) ?? null;
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

export async function getAuthorById(id: string): Promise<Author | null> {
  try {
    const { data } = await createReadClient().from("authors").select("*").eq("id", id).maybeSingle();
    return (data as Author) ?? null;
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

export async function createAuthor(input: Omit<Author, "id">): Promise<Author> {
  await requireAdmin();

  const parseResult = authorSchema.safeParse(input);
  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }
  const validated = parseResult.data;

  const { data, error } = await createClient()
    .from("authors")
    .insert({
      slug: validated.slug,
      name: validated.name,
      bio: validated.bio,
      avatar_url: validated.avatar_url,
      role: validated.role,
      twitter: validated.twitter,
      linkedin: validated.linkedin,
    })
    .select("*")
    .single();

  if (error) {
    handleDatabaseError(error, "Failed to create author.");
  }
  return data as Author;
}

export async function updateAuthor(id: string, patch: Partial<Author>): Promise<Author | null> {
  await requireAdmin();

  const parseResult = updateAuthorSchema.safeParse(patch);
  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }
  const validated = parseResult.data;

  const update: Record<string, unknown> = {};
  if (validated.slug !== undefined) update.slug = validated.slug;
  if (validated.name !== undefined) update.name = validated.name;
  if (validated.bio !== undefined) update.bio = validated.bio;
  if (validated.avatar_url !== undefined) update.avatar_url = validated.avatar_url;
  if (validated.role !== undefined) update.role = validated.role;
  if (validated.twitter !== undefined) update.twitter = validated.twitter;
  if (validated.linkedin !== undefined) update.linkedin = validated.linkedin;

  const { data, error } = await createClient()
    .from("authors")
    .update(update)
    .eq("id", id)
    .select("*");

  if (error) {
    handleDatabaseError(error, "Failed to update author.");
  }
  return (data?.[0] as Author) ?? null;
}
