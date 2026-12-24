/**
 * Database types — mirror the SQL schema in /supabase/schema.sql.
 * When Lovable Cloud is enabled these become the row shapes returned by Supabase.
 */

export type PostStatus = "draft" | "scheduled" | "published";

export interface Author {
  id: string;
  slug: string;
  name: string;
  bio: string;
  avatar_url: string;
  role: string;
  twitter?: string;
  linkedin?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string;
  nav_group: string | null;
  nav_label: string | null;
  is_featured: boolean;
  sort_order: number;
}

export interface Tag {
  id: string;
  slug: string;
  name: string;
}

export interface RelatedToolLink {
  title: string;
  href: string;
  description: string;
}

export interface ArticleSourceLink {
  label: string;
  url: string;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // markdown
  cover_url: string;
  /** Nullable — existing rows and mock data may omit this column. */
  cover_image_alt?: string | null;
  /** Optional editorial fields (from frontmatter, DB, or post-extras). */
  hero_alt?: string | null;
  hero_caption?: string | null;
  hero_credit?: string | null;
  key_points?: string[] | null;
  related_tools?: RelatedToolLink[] | null;
  sources?: ArticleSourceLink[] | null;
  author_id: string;
  category_id: string;
  tag_ids: string[];
  status: PostStatus;
  meta_title: string;
  meta_description: string;
  reading_time: number;
  published_at: string;
  updated_at: string;
  featured?: boolean;
}

export interface MediaItem {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface PostWithRelations extends Post {
  author: Author | null;
  category: Category | null;
  tags: Tag[];
}
