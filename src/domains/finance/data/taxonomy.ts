"use server";

/**
 * Categories, tags, authors data access — Supabase.
 *
 * Public reads use the cookie-free read client (ISR-cacheable, RLS-scoped).
 * Writes use the session client behind requireAdmin() so RLS applies.
 */
import { revalidatePath, unstable_noStore as noStore } from "next/cache";
import {
  // Public RLS reads (ISR-cacheable — no cookies() access).
  createReadClient,
  // Session client for writes and admin reads.
  createClient,
  isSupabaseConfigured,
  UnconfiguredSupabaseError,
} from "@/domains/finance/lib/supabase/server";
import { applyPublishedNowFilter } from "@/domains/finance/lib/published-filter";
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

function rethrowNextControlFlow(err: unknown): void {
  if (err && typeof err === "object" && "digest" in err) {
    const digest = (err as { digest?: unknown }).digest;
    if (
      typeof digest === "string" &&
      (digest.startsWith("NEXT_REDIRECT") || digest === "NEXT_NOT_FOUND")
    ) {
      throw err;
    }
  }
}

function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function revalidateCategoryPaths(slug?: string): void {
  revalidatePath("/finance/admin/categories");
  revalidatePath("/finance/admin");
  revalidatePath("/finance", "layout");
  revalidatePath("/finance");
  revalidatePath("/finance/blog");
  revalidatePath("/finance/topics");
  revalidatePath("/sitemap-finance.xml");
  if (slug) {
    revalidatePath(`/finance/category/${slug}`);
  }
}

function revalidateTagPaths(slug?: string): void {
  revalidatePath("/finance/admin/tags");
  revalidatePath("/finance/admin");
  revalidatePath("/finance", "layout");
  revalidatePath("/finance");
  revalidatePath("/finance/blog");
  if (slug) {
    revalidatePath(`/finance/tag/${slug}`);
  }
}

/* ── Categories ────────────────────────────────────────────────────────── */

export async function listCategories(): Promise<Category[]> {
  try {
    const { data, error } = await createReadClient()
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw new Error("Failed to load categories.");
    return (data ?? []) as Category[];
  } catch (err) {
    emptyOnUnconfigured(err);
    return [];
  }
}

/**
 * Shared public helper: returns only visible categories (those with at least
 * one published-now post), ordered by sort_order, then name.
 */
export async function listVisibleCategories(): Promise<Category[]> {
  try {
    const client = createReadClient();
    const { data: postRows, error: postError } = await applyPublishedNowFilter(
      client.from("posts").select("category_id"),
    );
    if (postError) throw new Error("Failed to load visible categories.");

    const ids = Array.from(
      new Set(
        (postRows ?? [])
          .map((row: { category_id?: string | null }) => row.category_id)
          .filter((id): id is string => Boolean(id)),
      ),
    );
    if (ids.length === 0) return [];

    const { data, error } = await client
      .from("categories")
      .select("*")
      .in("id", ids)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw new Error("Failed to load visible categories.");
    return (data ?? []) as Category[];
  } catch (err) {
    emptyOnUnconfigured(err);
    return [];
  }
}

export async function listCategoriesAdmin(): Promise<{
  data: Category[];
  error: string | null;
}> {
  noStore();
  if (!isSupabaseConfigured()) {
    const message =
      "Supabase is not configured (missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY).";
    console.error("[listCategoriesAdmin]", message);
    return { data: [], error: message };
  }
  try {
    await requireAdmin();
    const { data, error } = await createClient()
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) {
      console.error("[listCategoriesAdmin] Supabase error:", error);
      return { data: [], error: error.message || "Failed to load categories." };
    }
    return { data: (data ?? []) as Category[], error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[listCategoriesAdmin] Unexpected error:", err);
    return {
      data: [],
      error: err instanceof Error ? err.message : "Failed to load categories.",
    };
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

export async function createCategory(
  input: Omit<Category, "id">,
): Promise<{ data: Category | null; error: string | null }> {
  try {
    await requireAdmin();

    const normalizedSlug = slugify(input.slug || input.name);
    const parseResult = categorySchema.safeParse({
      ...input,
      slug: normalizedSlug,
    });
    if (!parseResult.success) {
      return { data: null, error: formatZodError(parseResult.error) };
    }
    const validated = parseResult.data;

    const { data, error } = await createClient()
      .from("categories")
      .insert({
        slug: validated.slug,
        name: validated.name,
        description: validated.description,
        color: validated.color,
        nav_group: validated.nav_group,
        nav_label: validated.nav_label,
        is_featured: validated.is_featured,
        sort_order: validated.sort_order,
      })
      .select("*")
      .single();

    if (error) {
      console.error("[createCategory] Supabase error:", error);
      if (error.code === "23505") {
        return { data: null, error: "That slug is already in use." };
      }
      return { data: null, error: error.message || "Failed to create category." };
    }

    revalidateCategoryPaths(validated.slug);
    return { data: data as Category, error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[createCategory] Unexpected error:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to create category.",
    };
  }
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
  if (validated.nav_group !== undefined) update.nav_group = validated.nav_group;
  if (validated.nav_label !== undefined) update.nav_label = validated.nav_label;
  if (validated.is_featured !== undefined) update.is_featured = validated.is_featured;
  if (validated.sort_order !== undefined) update.sort_order = validated.sort_order;

  const { data, error } = await createClient()
    .from("categories")
    .update(update)
    .eq("id", id)
    .select("*");

  if (error) {
    handleDatabaseError(error, "Failed to update category.");
  }
  const updated = (data?.[0] as Category) ?? null;
  revalidateCategoryPaths(updated?.slug);
  return updated;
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
  revalidateCategoryPaths();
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

export async function listTagsAdmin(): Promise<{
  data: Tag[];
  error: string | null;
}> {
  noStore();
  if (!isSupabaseConfigured()) {
    const message =
      "Supabase is not configured (missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY).";
    console.error("[listTagsAdmin]", message);
    return { data: [], error: message };
  }
  try {
    await requireAdmin();
    const { data, error } = await createClient()
      .from("tags")
      .select("*")
      .order("name", { ascending: true });
    if (error) {
      console.error("[listTagsAdmin] Supabase error:", error);
      return { data: [], error: error.message || "Failed to load tags." };
    }
    return { data: (data ?? []) as Tag[], error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[listTagsAdmin] Unexpected error:", err);
    return {
      data: [],
      error: err instanceof Error ? err.message : "Failed to load tags.",
    };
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

export async function createTag(
  input: Omit<Tag, "id">,
): Promise<{ data: Tag | null; error: string | null }> {
  try {
    await requireAdmin();

    const normalizedSlug = slugify(input.slug || input.name);
    const parseResult = tagSchema.safeParse({
      ...input,
      slug: normalizedSlug,
    });
    if (!parseResult.success) {
      return { data: null, error: formatZodError(parseResult.error) };
    }
    const validated = parseResult.data;

    const { data, error } = await createClient()
      .from("tags")
      .insert({ slug: validated.slug, name: validated.name })
      .select("*")
      .single();

    if (error) {
      console.error("[createTag] Supabase error:", error);
      if (error.code === "23505") {
        return { data: null, error: "That slug is already in use." };
      }
      return { data: null, error: error.message || "Failed to create tag." };
    }

    revalidateTagPaths(validated.slug);
    return { data: data as Tag, error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[createTag] Unexpected error:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to create tag.",
    };
  }
}

export async function deleteTag(
  id: string,
): Promise<{ data: boolean; error: string | null }> {
  try {
    await requireAdmin();
    const { data, error } = await createClient()
      .from("tags")
      .delete()
      .eq("id", id)
      .select("id");

    if (error) {
      console.error("[deleteTag] Supabase error:", error);
      return { data: false, error: error.message || "Failed to delete tag." };
    }

    revalidateTagPaths();
    return { data: (data?.length ?? 0) > 0, error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[deleteTag] Unexpected error:", err);
    return {
      data: false,
      error: err instanceof Error ? err.message : "Failed to delete tag.",
    };
  }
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

export async function listAuthorsAdmin(): Promise<{
  data: Author[];
  error: string | null;
}> {
  noStore();
  if (!isSupabaseConfigured()) {
    const message =
      "Supabase is not configured (missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY).";
    console.error("[listAuthorsAdmin]", message);
    return { data: [], error: message };
  }
  try {
    await requireAdmin();
    const { data, error } = await createClient()
      .from("authors")
      .select("*")
      .order("name", { ascending: true });
    if (error) {
      console.error("[listAuthorsAdmin] Supabase error:", error);
      return { data: [], error: error.message || "Failed to load authors." };
    }
    return { data: (data ?? []) as Author[], error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[listAuthorsAdmin] Unexpected error:", err);
    return {
      data: [],
      error: err instanceof Error ? err.message : "Failed to load authors.",
    };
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
