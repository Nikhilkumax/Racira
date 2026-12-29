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
import { revalidatePath, unstable_noStore as noStore } from "next/cache";
import {
  // Read client for ISR-cached public pages (no cookies() access — that
  // would force dynamic rendering and disable the revalidate windows).
  createReadClient,
  // Session client for auth checks, writes, and session-aware reads.
  createClient,
  UnconfiguredSupabaseError,
} from "@/domains/finance/lib/supabase/server";
import { lintArticleBody } from "@/domains/finance/content/lint";
import { requireAdmin } from "./auth";
import { assertSlugAvailable } from "./slug-availability";
import {
  postSchema,
  updatePostSchema,
  formatZodError,
} from "./validation";
import { POST_EXTRAS } from "./post-extras";
import {
  parseAndSanitizeArticle,
  resolveExplicitDescription,
} from "@/domains/finance/lib/content-sanitizer";
import { applyPublishedNowFilter } from "@/domains/finance/lib/published-filter";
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
  const { body, frontmatter } = parseAndSanitizeArticle(row.content, {
    title: row.title,
    excerpt: row.excerpt,
  });
  const extras = POST_EXTRAS[row.slug];

  return {
    ...row,
    content: body,
    meta_description: resolveExplicitDescription(
      row.meta_description || frontmatter.description,
      row.excerpt,
    ),
    hero_alt: row.hero_alt ?? extras?.hero_alt ?? frontmatter.heroAlt ?? row.cover_image_alt ?? null,
    hero_caption: row.hero_caption ?? extras?.hero_caption ?? frontmatter.heroCaption ?? null,
    hero_credit: row.hero_credit ?? extras?.hero_credit ?? frontmatter.heroCredit ?? null,
    key_points: row.key_points ?? extras?.key_points ?? frontmatter.keyPoints ?? null,
    related_tools: row.related_tools ?? extras?.related_tools ?? frontmatter.relatedTools ?? null,
    sources: row.sources ?? extras?.sources ?? frontmatter.sources ?? null,
    updated_at: frontmatter.updatedAt ?? row.updated_at,
    tags,
    tag_ids: tags.map((t) => t.id),
  };
}

/**
 * The published-now condition used by every public read.
 * Matches the live RLS policy: status in ('published', 'scheduled')
 * and published_at is not null and <= now().
 */
function publishedNowFilter(q: ReturnType<typeof baseListQuery>) {
  return applyPublishedNowFilter(q);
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

export async function listPostsAdmin(
  opts: { status?: PostStatus } = {},
): Promise<{ data: PostWithRelations[]; error: string | null }> {
  noStore();
  try {
    await requireAdmin();
    let q = createClient()
      .from("posts")
      .select(POST_SELECT)
      .order("published_at", { ascending: false, nullsFirst: false });

    if (opts.status) {
      q = q.eq("status", opts.status);
    }

    const { data, error } = await q;
    if (error) {
      console.error("[listPostsAdmin] Supabase error:", error);
      return { data: [], error: error.message || "Failed to load posts." };
    }
    return {
      data: (data as unknown as PostRow[]).map(hydrate),
      error: null,
    };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[listPostsAdmin] Unexpected error:", err);
    return {
      data: [],
      error: err instanceof Error ? err.message : "Failed to load posts.",
    };
  }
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
  await requireAdmin();
  try {
    return await getPostByIdInner(id);
  } catch (err) {
    emptyOnUnconfigured(err);
    return null;
  }
}

async function getPostByIdInner(id: string): Promise<PostWithRelations | null> {
  // No status filter — the admin edit screen must open drafts/scheduled too.
  // Use the cookie-scoped session client (createClient) so admin RLS allows
  // reading draft and scheduled posts.
  const { data, error } = await createClient()
    .from("posts")
    .select(POST_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    logSupabaseError("getPostById", error);
    throw new Error(`getPostById failed: ${error.message}`);
  }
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

function revalidateFinancePostPaths(
  post: { slug: string; category?: { slug: string } | null; author?: { slug: string } | null; tags?: { slug: string }[] },
  previous?: { slug?: string; categorySlug?: string },
) {
  try {
    revalidatePath("/finance", "layout");
    revalidatePath("/finance");
    revalidatePath("/finance/topics");
    revalidatePath("/sitemap-finance.xml");
    if (post.slug) revalidatePath(`/finance/${post.slug}`);
    if (post.category?.slug) revalidatePath(`/finance/topics/${post.category.slug}`);
    if (post.author?.slug) revalidatePath(`/finance/authors/${post.author.slug}`);
    for (const t of post.tags ?? []) {
      if (t.slug) revalidatePath(`/finance/tag/${t.slug}`);
    }
    if (previous?.slug && previous.slug !== post.slug) {
      revalidatePath(`/finance/${previous.slug}`);
    }
    if (previous?.categorySlug && previous.categorySlug !== post.category?.slug) {
      revalidatePath(`/finance/topics/${previous.categorySlug}`);
    }
  } catch {
    // No-op outside Next.js request/server-action context
  }
}

function logSupabaseError(
  scope: string,
  error: { code?: string; message?: string; details?: string; hint?: string },
): void {
  console.error(`[${scope}] Supabase error:`, {
    code: error.code ?? null,
    message: error.message ?? null,
    details: error.details ?? null,
    hint: error.hint ?? null,
  });
}

function formatDbError(error: { code?: string; message?: string }, fallback: string): string {
  if (error.code === "23505") {
    return "That slug is already in use.";
  }
  return error.message || fallback;
}

export async function createPost(
  input: Partial<Post> & { title: string },
): Promise<{ data: PostWithRelations | null; error: string | null }> {
  try {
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
      return { data: null, error: formatZodError(parseResult.error) };
    }

    const validated = parseResult.data;

    await assertSlugAvailable("posts", validated.slug);

    if (validated.status === "published") {
      const lintErrors = lintArticleBody(validated.content, {
        title: validated.title,
        excerpt: validated.excerpt,
      }).filter((i) => i.level === "error");
      if (lintErrors.length > 0) {
        return {
          data: null,
          error: `Cannot publish: ${lintErrors.map((e) => e.message).join(" ")}`,
        };
      }
    }

    const { data: inserted, error } = await db
      .from("posts")
      .insert({
        slug: validated.slug,
        title: validated.title,
        excerpt: validated.excerpt,
        content: validated.content,
        cover_url: validated.cover_url ?? "",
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
      logSupabaseError("createPost:insert", error);
      return { data: null, error: formatDbError(error, "Failed to create post.") };
    }

    const tagIds = validated.tag_ids;
    if (tagIds.length > 0) {
      const { error: tagError } = await db
        .from("post_tags")
        .insert(tagIds.map((tag_id) => ({ post_id: inserted.id, tag_id })));
      if (tagError) {
        logSupabaseError("createPost:post_tags", tagError);
        return { data: null, error: formatDbError(tagError, "Failed to link tags.") };
      }
    }

    const post = await getPostByIdInner(inserted.id);
    if (!post) {
      console.error("[createPost] Post inserted but could not be retrieved:", inserted.id);
      return { data: null, error: "Post created but could not be retrieved." };
    }
    revalidateFinancePostPaths(post);
    return { data: post, error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[createPost] Unexpected error:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to create post.",
    };
  }
}

export async function updatePost(
  id: string,
  patch: Partial<Post>,
): Promise<{ data: PostWithRelations | null; error: string | null }> {
  try {
    await requireAdmin();
    const db = createClient();

    const parseResult = updatePostSchema.safeParse(patch);
    if (!parseResult.success) {
      return { data: null, error: formatZodError(parseResult.error) };
    }

    const validated = parseResult.data;
    const previousPost = await getPostByIdInner(id);
    if (previousPost && validated.slug !== undefined && validated.slug !== previousPost.slug &&
      previousPost.published_at && new Date(previousPost.published_at).getTime() <= Date.now() &&
      (previousPost.status === "published" || previousPost.status === "scheduled")) {
      return { data: null, error: "Published article slugs cannot be changed." };
    }
    if (validated.slug !== undefined && validated.slug !== previousPost?.slug) {
      await assertSlugAvailable("posts", validated.slug, id);
    }
    const effectiveStatus = validated.status ?? previousPost?.status;

    if (effectiveStatus === "published") {
      const effectiveContent = validated.content ?? previousPost?.content ?? "";
      const effectiveTitle = validated.title ?? previousPost?.title ?? "";
      const effectiveExcerpt = validated.excerpt ?? previousPost?.excerpt ?? "";
      const lintErrors = lintArticleBody(effectiveContent, {
        title: effectiveTitle,
        excerpt: effectiveExcerpt,
      }).filter((i) => i.level === "error");
      if (lintErrors.length > 0) {
        return {
          data: null,
          error: `Cannot publish: ${lintErrors.map((e) => e.message).join(" ")}`,
        };
      }
    }
    const update: Record<string, unknown> = {};

    if (validated.slug !== undefined) update.slug = validated.slug;
    if (validated.title !== undefined) update.title = validated.title;
    if (validated.excerpt !== undefined) update.excerpt = validated.excerpt;
    if ("cover_url" in validated) update.cover_url = validated.cover_url ?? "";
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
      logSupabaseError("updatePost:update", error);
      return { data: null, error: formatDbError(error, "Failed to update post.") };
    }
    if (!updated || updated.length === 0) {
      return { data: null, error: "Post no longer exists." };
    }

    if (validated.tag_ids !== undefined) {
      const { error: clearError } = await db.from("post_tags").delete().eq("post_id", id);
      if (clearError) {
        logSupabaseError("updatePost:clear_tags", clearError);
        return { data: null, error: formatDbError(clearError, "Failed to update tags.") };
      }
      if (validated.tag_ids.length > 0) {
        const { error: tagError } = await db
          .from("post_tags")
          .insert(validated.tag_ids.map((tag_id) => ({ post_id: id, tag_id })));
        if (tagError) {
          logSupabaseError("updatePost:insert_tags", tagError);
          return { data: null, error: formatDbError(tagError, "Failed to update tags.") };
        }
      }
    }

    const updatedPost = await getPostByIdInner(id);
    if (updatedPost) {
      revalidateFinancePostPaths(updatedPost, {
        slug: previousPost?.slug,
        categorySlug: previousPost?.category?.slug,
      });
    }
    return { data: updatedPost, error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[updatePost] Unexpected error:", err);
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to update post.",
    };
  }
}

export async function deletePost(
  id: string,
): Promise<{ data: boolean; error: string | null }> {
  try {
    await requireAdmin();
    const previousPost = await getPostByIdInner(id);
    const { data, error } = await createClient()
      .from("posts")
      .delete()
      .eq("id", id)
      .select("id");

    if (error) {
      logSupabaseError("deletePost:delete", error);
      return { data: false, error: formatDbError(error, "Failed to delete post.") };
    }
    const deleted = (data?.length ?? 0) > 0;
    if (deleted && previousPost) {
      revalidateFinancePostPaths(previousPost);
    }
    return { data: deleted, error: null };
  } catch (err) {
    rethrowNextControlFlow(err);
    console.error("[deletePost] Unexpected error:", err);
    return {
      data: false,
      error: err instanceof Error ? err.message : "Failed to delete post.",
    };
  }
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
