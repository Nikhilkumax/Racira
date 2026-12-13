-- ============================================================================
-- Racira Finance — Additive Schema Reconciliation Script
-- File: supabase/proposed/finance_reconcile.sql
--
-- PURPOSE:
-- Brings the live Supabase database into compatibility with the Racira Finance
-- codebase (src/domains/finance/ and src/app/finance/).
--
-- RULES APPLIED:
-- - ADDITIVE ONLY: No drops, truncates, renames, deletes, or column type alterations.
-- - IDEMPOTENT: Safe to run repeatedly (uses IF NOT EXISTS and guarded policies).
-- - RLS-BASED: Compatible with the publishable key; no service-role key needed.
-- - SEEDING OMITTED: No mock articles, authors, or categories are seeded.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Table: public.categories (Altered)
-- Needed by:
--   - src/domains/finance/data/taxonomy.ts (createCategory, updateCategory insert/update 'color')
--   - src/types/finance/db.ts (Category interface has 'color')
-- ----------------------------------------------------------------------------

-- Add color column with default emerald green brand color
alter table public.categories
  add column if not exists color text not null default '#059669';

-- Add updated_at column to support change tracking
alter table public.categories
  add column if not exists updated_at timestamptz not null default now();

-- Ensure updated_at trigger exists for categories (uses existing public.set_updated_at())
do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'categories_set_updated_at'
  ) then
    create trigger categories_set_updated_at
      before update on public.categories
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 2. Table: public.authors (New Table)
-- Needed by:
--   - src/domains/finance/data/posts.ts (POST_SELECT joins author:authors(*))
--   - src/domains/finance/data/taxonomy.ts (listAuthors, getAuthorBySlug, getAuthorById)
--   - src/app/finance/about/page.tsx (listAuthors)
--   - src/app/finance/authors/[slug]/page.tsx (getAuthorBySlug)
--   - src/types/finance/db.ts (Author interface)
-- ----------------------------------------------------------------------------

create table if not exists public.authors (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null,
  name       text not null,
  bio        text not null default '',
  avatar_url text not null default '',
  role       text not null default '',
  twitter    text,
  linkedin   text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint authors_slug_key unique (slug)
);

-- Index for slug lookups (getAuthorBySlug)
create index if not exists authors_slug_idx on public.authors (slug);

-- Enable RLS
alter table public.authors enable row level security;

-- Revoke default broad permissions
revoke all on public.authors from anon, authenticated;

-- Explicit grants
grant select on public.authors to anon, authenticated;
grant insert, update, delete on public.authors to authenticated;

-- Trigger for updated_at
do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'authors_set_updated_at'
  ) then
    create trigger authors_set_updated_at
      before update on public.authors
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- Policy: Public read
drop policy if exists "Public can read authors" on public.authors;
create policy "Public can read authors"
  on public.authors
  for select
  to anon, authenticated
  using (true);

-- Policy: Admin full access
drop policy if exists "Admins have full access to authors" on public.authors;
create policy "Admins have full access to authors"
  on public.authors
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ----------------------------------------------------------------------------
-- 3. Table: public.posts (Altered)
-- Needed by:
--   - src/domains/finance/data/posts.ts:
--     - author:authors(*) foreign key join requires author_id on posts
--     - p.featured filter and insert requires featured boolean
--     - cover_url property requires column cover_url (or alias)
--     - reading_time property requires column reading_time (or alias)
--   - src/app/finance/page.tsx (getFeaturedPost queries featured)
-- ----------------------------------------------------------------------------

-- Add author_id referencing the new authors table
alter table public.posts
  add column if not exists author_id uuid references public.authors(id) on delete set null;

-- Add featured flag for the homepage hero article
alter table public.posts
  add column if not exists featured boolean not null default false;

-- Add cover_url column matching code expectation (coexists with live cover_image_url)
alter table public.posts
  add column if not exists cover_url text not null default '';

-- Add reading_time column matching code expectation (coexists with live reading_time_minutes)
alter table public.posts
  add column if not exists reading_time integer not null default 1;

-- Create performance indexes for the new columns
create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists posts_featured_idx on public.posts (featured) where featured = true;

-- ----------------------------------------------------------------------------
-- 4. Table: public.media (New Table)
-- Needed by:
--   - src/domains/finance/data/media.ts (listMedia, addMedia, deleteMedia)
--   - src/app/finance/admin/media/page.tsx (Media library UI)
--   - src/app/finance/admin/page.tsx (Dashboard stats: media count)
--   - src/types/finance/db.ts (MediaItem interface)
-- ----------------------------------------------------------------------------

create table if not exists public.media (
  id         uuid primary key default gen_random_uuid(),
  url        text not null,
  alt        text not null default '',
  width      integer not null default 1600,
  height     integer not null default 1067,
  created_at timestamptz not null default now()
);

-- Index for ordering media by upload recency
create index if not exists media_created_at_idx on public.media (created_at desc);

-- Enable RLS
alter table public.media enable row level security;

-- Revoke default broad permissions
revoke all on public.media from anon, authenticated;

-- Explicit grants: only authenticated admins use the media table (public pages do not query it)
grant select, insert, update, delete on public.media to authenticated;

-- Policy: Admin full access
drop policy if exists "Admins have full access to media" on public.media;
create policy "Admins have full access to media"
  on public.media
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ----------------------------------------------------------------------------
-- 5. Table: public.newsletter_subscribers (New Table)
-- Needed by:
--   - src/domains/finance/data/newsletter.ts (subscribe, listSubscribers)
--   - src/domains/finance/blog/newsletter-signup.tsx (weekly email subscription form)
--   - src/types/finance/db.ts (Subscriber interface)
-- ----------------------------------------------------------------------------

create table if not exists public.newsletter_subscribers (
  id         uuid primary key default gen_random_uuid(),
  email      text not null,
  created_at timestamptz not null default now(),
  constraint newsletter_subscribers_email_key unique (email),
  constraint newsletter_subscribers_email_check check (
    length(email) between 3 and 255 and
    email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  )
);

-- Index for email lookups
create index if not exists newsletter_subscribers_email_idx on public.newsletter_subscribers (email);

-- Enable RLS
alter table public.newsletter_subscribers enable row level security;

-- Revoke default broad permissions
revoke all on public.newsletter_subscribers from anon, authenticated;

-- Explicit grants: anon gets INSERT only; authenticated (admin) gets full access
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, update, delete on public.newsletter_subscribers to authenticated;

-- Policy: Anonymous visitors can insert their email address (validated by CHECK constraint)
drop policy if exists "Anon can insert newsletter subscribers" on public.newsletter_subscribers;
create policy "Anon can insert newsletter subscribers"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (
    length(email) between 3 and 255
    and email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  );

-- Policy: Admin has full access to view, manage, and delete subscribers
drop policy if exists "Admins have full access to subscribers" on public.newsletter_subscribers;
create policy "Admins have full access to subscribers"
  on public.newsletter_subscribers
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- VERIFICATION BLOCK (Commented out — run after applying this script)
-- ============================================================================
/*
-- 1. Check all tables exist and have RLS enabled:
select relname, relrowsecurity, relforcerowsecurity
from pg_class
where relnamespace = 'public'::regnamespace
  and relname in ('categories', 'tags', 'authors', 'posts', 'post_tags', 'media', 'newsletter_subscribers')
order by relname;

-- 2. Check active RLS policies:
select tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. Check columns on altered tables:
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in ('categories', 'posts', 'authors', 'media', 'newsletter_subscribers')
order by table_name, ordinal_position;
*/

