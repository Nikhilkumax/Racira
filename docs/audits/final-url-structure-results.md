# Final URL structure implementation

The URL update requires no Supabase changes. No commit, push, deployment, or live database change was performed.

## Routes, redirects and content

- Articles: `/finance/<existing-slug>`.
- Topics: `/finance/topics/<existing-slug>`; directory: `/finance/topics`.
- Admin: `/admin/finance`, with login at `/admin/finance/login` and authenticated pages in a protected route group.
- Root categories, tool URLs, Finance legal/author/tag routes, article content, layout classes, theme/provider and viewport color are preserved.
- Empty topics retain their empty state, `noindex,follow`, and exclusion from navigation and the sitemap.

The pre-change page-route inventory and Finance URL references are in [the inspection](final-url-structure-inspection.md).

All additions to the existing redirects are permanent (HTTP 308):

| Old address | Destination |
|---|---|
| `/finance/blog` | `/finance` |
| `/finance/blog/:slug` | `/finance/:slug` |
| `/finance/admin/:path*` | `/admin/finance/:path*` |
| `/finance/category/news` | `/finance/topics/news` |
| `/finance/category/investing` | `/finance/topics/investing` |
| `/finance/category/personal-finance` | `/finance/topics/personal-finance` |
| `/finance/category/economy` | `/finance/topics/economy` |
| `/finance/category/crypto` | `/finance/topics/crypto` |
| `/finance/category/banking` | `/finance/topics/banking` |
| `/finance/category/fintech` | `/finance/topics/fintech` |

These run before trailing-slash cleanup and preserve query strings. Public destinations render directly, without redirect chains. There is no `/finance/:slug` source redirect or generic topic redirect. Bare old admin, its slash variant, login and all existing subroutes receive one permanent URL redirect; signed-out visitors then receive the separate required HTTP 307 authentication redirect to the new login.

## Authorization and unchanged database

Finance application authorization requires a user returned by `auth.getUser()` whose email is in server-only `ADMIN_EMAILS`. Empty or missing configuration denies everyone. Matching trims whitespace and ignores case; entries are comma/newline separated. Metadata roles are ignored.

Middleware, protected layout, all 19 privileged data actions, login verification action and every Finance upload API operation apply this rule independently. Login exposes only a boolean authorization decision to the browser. The upload API verifies authorization before issuing a signed upload token, registering media, or cleaning up an object. Binary images still upload directly to the existing Storage bucket, preserving compression, the 1600-pixel bound and 5 MB limit. No service-role key or new Storage policy is introduced. See [signed upload documentation](https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl). Unrelated Sieve admin APIs retain their existing secret authorization.

The added migration, slug audit SQL, isolated database test, its results and temporary dependency directory were removed. Baseline `supabase/schema.sql` and `supabase/storage.sql` were restored to their pre-task contents. No SQL, columns, constraints, triggers, RLS policies, Storage policies or user metadata changes are added or required. Application code does not reference the removed artifacts. Existing database RLS and Storage permissions continue to apply to session-scoped operations.

## SEO and slug validation retained

The existing metadataBase remains `https://racira.com`. Article/topic canonicals, Open Graph URLs, JSON-LD, breadcrumbs, sharing URLs, links, admin links, cache invalidation and sitemap use the final paths. Admin pages remain noindex and absent from sitemaps; robots does not block `/admin`.

Server-side lowercase/hyphenated slug validation, reserved article names, uniqueness checks, published-slug protection and root-category collision checks remain. Concurrent uniqueness uses the pre-existing UNIQUE definitions for posts/topics; no new constraint is introduced. Unknown article/topic slugs call `notFound()`. Empty-topic behavior is preserved.

The public inventory contains six published articles and seven topics. No violations were found in those slugs or the generated tool manifest. No slug or tool URL was renamed. Hidden drafts cannot be inspected through the public credentials available here. Published article bodies contain no obsolete Finance links. The editor has no pre-existing View/Preview link; its back/navigation links use `/admin/finance/posts`.

## Verification

| Check | Result |
|---|---|
| Final type check, 6 GB heap | Passed |
| Production build and prebuild/postbuild gates | Passed |
| Production URL/security checks | 138 passed; zero public slug violations |
| Independent signed-out action/layout/login/API checks | 24 passed; no network/database operations |
| Email policy, middleware, actions, layout and Finance API fixtures | 122 passed |
| Page margins | Passed, zero warnings |
| Baseline schema and Storage policy diff | No changes |
| Runtime references to removed artifacts | No dependencies |
| Browser bundle boundary | 465 chunks checked; no server policy or ADMIN_EMAILS environment access |

The updated production server is running at `http://localhost:3100`.

Policy fixtures cover empty/blank lists, listed/unlisted users, missing emails, case/whitespace/multiple emails, wildcard and suffix rejection, ignored metadata roles, and `auth.getUser()` errors. They exercise middleware/login, protected layout, action denials, each upload API operation and allowed upload preparation/registration/cleanup with fake Storage/database responses. No live account or data is modified. No live authenticated upload is performed.

The HTTP suite covers old article/topic/admin paths (including bare admin, slash variants and queries), public canonicals, representative unchanged tools, empty topics, 404s, noindex, robots, signed-out actions and Finance/Sieve API denials.

```powershell
node --max-old-space-size=6144 node_modules/typescript/bin/tsc --noEmit --incremental false
npm run build
npm run start -- -p 3100
node scripts/check-final-url-structure.mjs
node --require tsx/cjs scripts/check-finance-admin-actions.cjs
node --require tsx/cjs scripts/check-finance-admin-policy.cjs
npm run check:page-margin
```

Set `RACIRA_DIST_DIR` consistently for custom build/start/check output; this verification uses `.next-final-urls-verified`. `URL_CHECK_BASE` overrides the HTTP origin. Results: `audit-tmp/final-url-http-results.json`, `final-url-action-results.json`, `final-url-policy-results.json`. No database migration test remains.

## Deployment configuration

1. Set server environment variable `ADMIN_EMAILS` to existing Supabase Auth emails that should administer Finance, for example `first@example.com,second@example.com`. Configure it locally and in applicable Vercel Production/Preview environments, then restart/redeploy. Never use `NEXT_PUBLIC_`. Empty deliberately disables admin access.
2. No Supabase dashboard, Auth redirect URL, schema, RLS, Storage policy or user metadata changes are required. The current password-only login navigates to `/admin/finance` in application code.
3. Keep `racira.com` as production domain and permanently redirect `www.racira.com` to it, preserving paths and queries. Live settings were not changed. See [Vercel domain redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting).

Next.js maps `permanent: true` to HTTP 308; see [the redirect reference](https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects).
