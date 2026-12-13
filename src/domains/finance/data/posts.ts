"use server";

/**
 * Posts data access — Supabase.
 *
 * Replaces the in-memory mock store (store.ts, now deleted). Function
 * signatures match the previous mock implementation; everything is now async.
 *
 * Clients:
 *  - Reads use the cookie-scoped anon client (createClient). RLS exposes
 *    published posts to everyone and everything to authenticated admins, so
 *    the same functions serve both the public blog and the admin panel.
 *  - Writes use the service-role admin client (createAdminClient) behind an
 *    explicit authenticated-user guard (requireUser), so a server action can
 *    never be invoked anonymously.
 *
 * Publish model: NO cron flip. "Published" means
 *   status = 'published' AND published_at is not null AND published_at <= now()
 * Public read paths enforce the same condition in the query (belt) and RLS
 * (braces) — see supabase/schema.sql.
 */
import {
  // Read client for ISR-cached public pages (no cookies() access — that
  // would force dynamic rendering and disable the revalidate windows).
  createReadClient,
  // Session client for auth checks, writes, and session-aware reads.
  createClient,
  UnconfiguredSupabaseError,
} from "@/domains/finance/lib/supabase/server";
import { requireAdmin } from "./auth";
import {
  postSchema,
  updatePostSchema,
  formatZodError,
  handleDatabaseError,
} from "./validation";
import type { Author, Category, Post, PostStatus, PostWithRelations, Tag } from "@/types/finance/db";

type DbPost = Omit<Post, "tag_ids">;

/** Nested row shape returned by the POST_SELECT embed. */
type PostRow = DbPost & {
  author: Author;
  category: Category;
  tags: { tags: Tag }[] | null;
};

const POST_SELECT = `*, author:authors(*), category:categories(*), tags:post_tags(tags(*))`;

const NOW_ISO = () => new Date().toISOString();

function hydrate(row: PostRow): PostWithRelations {
  const tags = (row.tags ?? []).map((t) => t.tags);
  return { ...row, tags, tag_ids: tags.map((t) => t.id) };
}

/**
 * The published-now condition used by every public read.
 * Matches the live RLS policy: status in ('published', 'scheduled')
 * and published_at is not null and <= now().
 */
function publishedNowFilter(q: ReturnType<typeof baseListQuery>) {
  return q
    .in("status", ["published", "scheduled"])
    .not("published_at", "is", null)
    .lte("published_at", NOW_ISO());
}

function baseListQuery() {
  const q = createReadClient().from("posts").select(POST_SELECT);
  // Default sort mirrors the mock: newest first.
  return q.order("published_at", { ascending: false, nullsFirst: false });
}

/**
 * Graceful degradation: an unconfigured Supabase (placeholder .env values)
 * renders public pages empty instead of 500-ing. Writes remain fail-closed.
 */
function emptyOnUnconfigured(err: unknown): void {
  if (err instanceof UnconfiguredSupabaseError) return;
  throw err;
}

export async function listPosts(
  opts: { status?: PostStatus; categorySlug?: string; tagSlug?: string; authorSlug?: string; search?: string } = {},
): Promise<PostWithRelations[]> {
  try {
    return await listPostsInner(opts);
  } catch (err) {
    emptyOnUnconfigured(err);
    return [];
  }
}

async function listPostsInner(
  opts: { status?: PostStatus; categorySlug?: string; tagSlug?: string; authorSlug?: string; search?: string } = {},
): Promise<PostWithRelations[]> {
  let q = baseListQuery();

  if (opts.status === "published") {
    q = publishedNowFilter(q);
  } else if (opts.status) {
    q = q.eq("status", opts.status);
  }

  if (opts.categorySlug) {
    const c = await getCategoryBySlug(opts.categorySlug);
    if (!c) return [];
    q = q.eq("category_id", c.id);
  }
  if (opts.authorSlug) {
    const a = await getAuthorBySlug(opts.authorSlug);
    if (!a) return [];
    q = q.eq("author_id", a.id);
  }
  if (opts.tagSlug) {
    const t = await getTagBySlug(opts.tagSlug);
    if (!t) return [];
    // Filter through the post_tags embed (alias "tags").
    q = q.eq("tags.tag_id", t.id);
  }
  if (opts.search) {
    // Sanitize for the .or() filter syntax (commas/parens are delimiters).
    const term = opts.search.replace(/[,()]/g, " ").trim();
    if (term) {
      const like = `%${term}%`;
      q = q.or(`title.ilike.${like},excerpt.ilike.${like},content.ilike.${like}`);
    }
  }

  const { data, error } = await q;
  if (error) throw new Error(`listPosts failed: ${error.message}`);
  const rows = (data as unknown as PostRow[]).map(hydrate);
  if (opts.status === "published") {
    for (const r of rows) {
      if (r.status === "scheduled") r.status = "published";
    }
  }
  return rows;
}

export async function getFeaturedPost(): Promise<PostWithRelations | null> {
  const published = await listPosts({ status: "published" });
  return published.find((p) => p.featured) ?? published[0] ?? null;
}

export async function getPostBySlug(slug: string): Promise<PostWithRelations | null> {
  try {
    return await getPostBySlugInner(slug);
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

async function getPostBySlugInner(slug: string): Promise<PostWithRelations | null> {
  const { data, error } = await publishedNowFilter(baseListQuery())
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`getPostBySlug failed: ${error.message}`);
  if (!data) return null;
  const post = hydrate(data as unknown as PostRow);
  if (post.status === "scheduled") {
    post.status = "published";
  }
  return post;
}

export async function getPostById(id: string): Promise<PostWithRelations | null> {
  try {
    return await getPostByIdInner(id);
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

async function getPostByIdInner(id: string): Promise<PostWithRelations | null> {
  // No status filter — the admin edit screen must open drafts/scheduled too.
  const { data, error } = await baseListQuery().eq("id", id).maybeSingle();
  if (error) throw new Error(`getPostById failed: ${error.message}`);
  return data ? hydrate(data as unknown as PostRow) : null;
}

export async function getRelated(post: PostWithRelations, limit = 3): Promise<PostWithRelations[]> {
  const published = await listPosts({ status: "published" });
  return published
    .filter((p) => p.id !== post.id)
    .map((p) => ({
      p,
      score:
        (p.category_id === post.category_id ? 2 : 0) +
        p.tag_ids.filter((t) => post.tag_ids.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function readingTimeOf(content: string) {
  return Math.max(1, Math.round(content.split(/\s+/).filter(Boolean).length / 220));
}

export async function createPost(input: Partial<Post> & { title: string }): Promise<PostWithRelations> {
  await requireAdmin();
  const db = createClient();

  const slug = input.slug ? input.slug : slugify(input.title);
  const status: PostStatus = input.status ?? "draft";
  const now = NOW_ISO();
  let published_at = input.published_at;
  if (status === "published" && !published_at) {
    published_at = now;
  }

  const parseResult = postSchema.safeParse({
    ...input,
    slug,
    status,
    published_at: published_at ?? undefined,
    reading_time: input.content ? readingTimeOf(input.content) : 1,
  });

  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }

  const validated = parseResult.data;

  const { data: inserted, error } = await db
    .from("posts")
    .insert({
      slug: validated.slug,
      title: validated.title,
      excerpt: validated.excerpt,
      content: validated.content,
      cover_url: validated.cover_url ?? null,
      cover_image_alt: validated.cover_image_alt ?? null,
      author_id: validated.author_id,
      category_id: validated.category_id,
      status: validated.status,
      meta_title: validated.meta_title || validated.title,
      meta_description: validated.meta_description || validated.excerpt,
      reading_time: validated.reading_time,
      published_at: validated.published_at ?? null,
      featured: validated.featured,
    })
    .select("id")
    .single();

  if (error) {
    handleDatabaseError(error, "Failed to create post.");
  }

  const tagIds = validated.tag_ids;
  if (tagIds.length > 0) {
    const { error: tagError } = await db
      .from("post_tags")
      .insert(tagIds.map((tag_id) => ({ post_id: inserted.id, tag_id })));
    if (tagError) {
      handleDatabaseError(tagError, "Failed to link tags.");
    }
  }

  const post = await getPostById(inserted.id);
  if (!post) throw new Error("Post created but could not be retrieved.");
  return post;
}

export async function updatePost(id: string, patch: Partial<Post>): Promise<PostWithRelations | null> {
  await requireAdmin();
  const db = createClient();

  const parseResult = updatePostSchema.safeParse(patch);
  if (!parseResult.success) {
    throw new Error(formatZodError(parseResult.error));
  }

  const validated = parseResult.data;
  const update: Record<string, unknown> = {};

  if (validated.slug !== undefined) update.slug = validated.slug;
  if (validated.title !== undefined) update.title = validated.title;
  if (validated.excerpt !== undefined) update.excerpt = validated.excerpt;
  if ("cover_url" in validated) update.cover_url = validated.cover_url ?? null;
  if ("cover_image_alt" in validated) update.cover_image_alt = validated.cover_image_alt ?? null;
  if (validated.author_id !== undefined) update.author_id = validated.author_id;
  if (validated.category_id !== undefined) update.category_id = validated.category_id;
  if (validated.status !== undefined) update.status = validated.status;
  if (validated.meta_title !== undefined) update.meta_title = validated.meta_title;
  if (validated.meta_description !== undefined) update.meta_description = validated.meta_description;
  if (validated.featured !== undefined) update.featured = validated.featured;
  if (validated.published_at !== undefined) update.published_at = validated.published_at;
  if (validated.content !== undefined) {
    update.content = validated.content;
    update.reading_time = readingTimeOf(validated.content);
  }

  // Transitioning to published with no date yet → stamp now.
  if (validated.status === "published" && update.published_at === undefined) {
    const { data: existing } = await db.from("posts").select("published_at").eq("id", id).maybeSingle();
    if (existing && !existing.published_at) update.published_at = NOW_ISO();
  }

  const { data: updated, error } = await db
    .from("posts")
    .update(update)
    .eq("id", id)
    .select("id");

  if (error) {
    handleDatabaseError(error, "Failed to update post.");
  }
  if (!updated || updated.length === 0) return null;

  if (validated.tag_ids !== undefined) {
    const { error: clearError } = await db.from("post_tags").delete().eq("post_id", id);
    if (clearError) {
      handleDatabaseError(clearError, "Failed to update tags.");
    }
    if (validated.tag_ids.length > 0) {
      const { error: tagError } = await db
        .from("post_tags")
        .insert(validated.tag_ids.map((tag_id) => ({ post_id: id, tag_id })));
      if (tagError) {
        handleDatabaseError(tagError, "Failed to update tags.");
      }
    }
  }

  return getPostById(id);
}

export async function deletePost(id: string): Promise<boolean> {
  await requireAdmin();
  const { data, error } = await createClient()
    .from("posts")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    handleDatabaseError(error, "Failed to delete post.");
  }
  return (data?.length ?? 0) > 0;
}

/* ── local slug→id lookups used by the filters above ──────────────────────
   Kept local (instead of importing taxonomy.ts) to avoid a circular import
   between the two "use server" modules. */

async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data } = await createReadClient().from("categories").select("*").eq("slug", slug).maybeSingle();
  return (data as Category) ?? null;
}
async function getAuthorBySlug(slug: string): Promise<Author | null> {
  const { data } = await createReadClient().from("authors").select("*").eq("slug", slug).maybeSingle();
  return (data as Author) ?? null;
}
async function getTagBySlug(slug: string): Promise<Tag | null> {
  const { data } = await createReadClient().from("tags").select("*").eq("slug", slug).maybeSingle();
  return (data as Tag) ?? null;
}
