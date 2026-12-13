-- ============================================================================
-- Racira Finance — Final Production Database Migration Script
-- File: supabase/proposed/finance_final.sql
--
-- PURPOSE:
-- Single comprehensive, re-runnable (idempotent) migration script to align
-- the live Supabase database with the Racira Finance application.
--
-- EXECUTION ORDER:
--  a. Empty table guard for posts & post_tags (safe column renames)
--  b. Core schema reconciliation (categories, authors, posts fks, media, subscribers)
--  c. Idempotent column renames (cover_image_url -> cover_url, reading_time_minutes -> reading_time)
--  d. Dynamic status & published_at check constraints
--  e. Public read policy update for scheduled and published posts
--  f. Contact messages table with RLS & admin management policy
--  g. Verification queries (commented)
--
-- RULES:
-- - No drop table, no drop column, no data deletion, no service-role dependency.
-- ============================================================================

-- ============================================================================
-- a. GUARD: Ensure posts and post_tags are empty before column renames
-- ============================================================================
do $$
declare
  posts_count int;
  post_tags_count int;
begin
  select count(*) into posts_count from public.posts;
  select count(*) into post_tags_count from public.post_tags;
  if posts_count > 0 or post_tags_count > 0 then
    raise exception 'Migration halted: public.posts (% rows) and public.post_tags (% rows) must be empty before running column renames and constraint migrations.', posts_count, post_tags_count;
  end if;
end $$;

-- ============================================================================
-- b. RECONCILIATION: Core tables, columns, triggers and policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Table: public.categories (Altered)
-- ----------------------------------------------------------------------------
alter table public.categories
  add column if not exists color text not null default '#059669';

alter table public.categories
  add column if not exists updated_at timestamptz not null default now();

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

create index if not exists authors_slug_idx on public.authors (slug);

alter table public.authors enable row level security;

revoke all on public.authors from anon, authenticated;
grant select on public.authors to anon, authenticated;
grant insert, update, delete on public.authors to authenticated;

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

drop policy if exists "Public can read authors" on public.authors;
create policy "Public can read authors"
  on public.authors
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins have full access to authors" on public.authors;
create policy "Admins have full access to authors"
  on public.authors
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ----------------------------------------------------------------------------
-- 3. Table: public.posts (Foreign keys and flags)
-- (cover_url and reading_time are handled via rename in block c below)
-- ----------------------------------------------------------------------------
alter table public.posts
  add column if not exists author_id uuid references public.authors(id) on delete set null;

alter table public.posts
  add column if not exists featured boolean not null default false;

create index if not exists posts_author_idx on public.posts (author_id);
create index if not exists posts_featured_idx on public.posts (featured) where featured = true;

-- ----------------------------------------------------------------------------
-- 4. Table: public.media (New Table)
-- ----------------------------------------------------------------------------
create table if not exists public.media (
  id         uuid primary key default gen_random_uuid(),
  url        text not null,
  alt        text not null default '',
  width      integer not null default 1600,
  height     integer not null default 1067,
  created_at timestamptz not null default now()
);

create index if not exists media_created_at_idx on public.media (created_at desc);

alter table public.media enable row level security;

revoke all on public.media from anon, authenticated;
grant select, insert, update, delete on public.media to authenticated;

drop policy if exists "Admins have full access to media" on public.media;
create policy "Admins have full access to media"
  on public.media
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ----------------------------------------------------------------------------
-- 5. Table: public.newsletter_subscribers (New Table)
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

create index if not exists newsletter_subscribers_email_idx on public.newsletter_subscribers (email);

alter table public.newsletter_subscribers enable row level security;

revoke all on public.newsletter_subscribers from anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, update, delete on public.newsletter_subscribers to authenticated;

drop policy if exists "Anon can insert newsletter subscribers" on public.newsletter_subscribers;
create policy "Anon can insert newsletter subscribers"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (
    length(email) between 3 and 255
    and email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  );

drop policy if exists "Admins have full access to subscribers" on public.newsletter_subscribers;
create policy "Admins have full access to subscribers"
  on public.newsletter_subscribers
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- c. COLUMN RENAMES: cover_image_url -> cover_url & reading_time_minutes -> reading_time
-- ============================================================================
do $$
begin
  -- Rename cover_image_url -> cover_url if old column exists and new column does not
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'cover_image_url'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'cover_url'
  ) then
    alter table public.posts rename column cover_image_url to cover_url;
  end if;

  -- Rename reading_time_minutes -> reading_time if old column exists and new column does not
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'reading_time_minutes'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'reading_time'
  ) then
    alter table public.posts rename column reading_time_minutes to reading_time;
  end if;
end $$;

-- If columns already exist (or were freshly renamed), ensure defaults match application expectations:
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'cover_url'
  ) then
    alter table public.posts alter column cover_url set default '';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'reading_time'
  ) then
    alter table public.posts alter column reading_time set default 1;
  end if;
end $$;

-- ============================================================================
-- d. STATUS & PUBLISHED_AT CONSTRAINTS: Drop old status checks and apply new rules
-- ============================================================================
do $$
declare
  con record;
begin
  for con in (
    select conname
    from pg_constraint
    where conrelid = 'public.posts'::regclass
      and contype = 'c'
      and (
        pg_get_constraintdef(oid) ilike '%status%' or
        pg_get_constraintdef(oid) ilike '%published_at%'
      )
  ) loop
    execute format('alter table public.posts drop constraint if exists %I', con.conname);
  end loop;
end $$;

alter table public.posts
  add constraint posts_status_check
  check (status in ('draft', 'scheduled', 'published'));

alter table public.posts
  add constraint posts_published_at_required_check
  check (status = 'draft' or published_at is not null);

-- ============================================================================
-- e. POSTS PUBLIC READ POLICY: Support scheduled posts passing publish time
-- ============================================================================
drop policy if exists "public reads published posts" on public.posts;
create policy "public reads published posts"
  on public.posts
  for select
  to anon, authenticated
  using (status in ('published', 'scheduled') and published_at <= now());

-- ============================================================================
-- f. CONTACT MESSAGES: Table, RLS, Grants & Policies
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  email text not null check (
    length(email) between 3 and 254
    and email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
  ),
  subject text check (subject is null or length(subject) <= 150),
  message text not null check (length(message) between 10 and 5000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

revoke all on public.contact_messages from anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (is_read = false);

drop policy if exists "admin manages messages" on public.contact_messages;
create policy "admin manages messages"
  on public.contact_messages
  for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- g. VERIFICATION BLOCK (Commented out — run after applying this script)
-- ============================================================================
/*
-- 1. Check row security on all public tables:
select relname, relrowsecurity, relforcerowsecurity
from pg_class
where relnamespace = 'public'::regnamespace
  and relname in ('categories', 'tags', 'authors', 'posts', 'post_tags', 'media', 'newsletter_subscribers', 'contact_messages')
order by relname;

-- 2. Check all active policies across the public schema:
select tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. Check columns and defaults for altered tables (posts & categories):
select table_name, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name in ('posts', 'categories')
order by table_name, ordinal_position;

-- 4. Check grants on tables to ensure anon has INSERT only (no SELECT):
select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('newsletter_subscribers', 'contact_messages')
  and grantee in ('anon', 'authenticated')
order by table_name, grantee, privilege_type;
*/

