# URL inspection before implementation

## Current page routes

| Route | Source |
|---|---|
| `/about` | `src/app/(home)/about/page.tsx` |
| `/ai-tools` | `src/app/(home)/ai-tools/page.tsx` |
| `/contact` | `src/app/(home)/contact/page.tsx` |
| `/disclaimer` | `src/app/(home)/disclaimer/page.tsx` |
| `/` | `src/app/(home)/page.tsx` |
| `/privacy-policy` | `src/app/(home)/privacy-policy/page.tsx` |
| `/terms-of-service` | `src/app/(home)/terms-of-service/page.tsx` |
| `/3d/[slug]` | `src/app/3d/[slug]/page.tsx` |
| `/3d` | `src/app/3d/page.tsx` |
| `/animator/[slug]` | `src/app/animator/[slug]/page.tsx` |
| `/animator` | `src/app/animator/page.tsx` |
| `/audio/[slug]` | `src/app/audio/[slug]/page.tsx` |
| `/audio` | `src/app/audio/page.tsx` |
| `/cad/[slug]` | `src/app/cad/[slug]/page.tsx` |
| `/cad/gdt/[symbol]` | `src/app/cad/gdt/[symbol]/page.tsx` |
| `/cad/gdt` | `src/app/cad/gdt/page.tsx` |
| `/cad` | `src/app/cad/page.tsx` |
| `/calculator/[slug]` | `src/app/calculator/[slug]/page.tsx` |
| `/calculator` | `src/app/calculator/page.tsx` |
| `/colors/[slug]` | `src/app/colors/[slug]/page.tsx` |
| `/colors` | `src/app/colors/page.tsx` |
| `/design/[slug]` | `src/app/design/[slug]/page.tsx` |
| `/design` | `src/app/design/page.tsx` |
| `/developers/[slug]` | `src/app/developers/[slug]/page.tsx` |
| `/developers` | `src/app/developers/page.tsx` |
| `/finance/about` | `src/app/finance/about/page.tsx` |
| `/finance/admin/categories` | `src/app/finance/admin/categories/page.tsx` |
| `/finance/admin/login` | `src/app/finance/admin/login/page.tsx` |
| `/finance/admin/media` | `src/app/finance/admin/media/page.tsx` |
| `/finance/admin` | `src/app/finance/admin/page.tsx` |
| `/finance/admin/posts/[id]/edit` | `src/app/finance/admin/posts/[id]/edit/page.tsx` |
| `/finance/admin/posts/new` | `src/app/finance/admin/posts/new/page.tsx` |
| `/finance/admin/posts` | `src/app/finance/admin/posts/page.tsx` |
| `/finance/admin/tags` | `src/app/finance/admin/tags/page.tsx` |
| `/finance/authors/[slug]` | `src/app/finance/authors/[slug]/page.tsx` |
| `/finance/blog/[slug]` | `src/app/finance/blog/[slug]/page.tsx` |
| `/finance/blog` | `src/app/finance/blog/page.tsx` |
| `/finance/category/[slug]` | `src/app/finance/category/[slug]/page.tsx` |
| `/finance/contact` | `src/app/finance/contact/page.tsx` |
| `/finance/disclaimer` | `src/app/finance/disclaimer/page.tsx` |
| `/finance/editorial-standards` | `src/app/finance/editorial-standards/page.tsx` |
| `/finance` | `src/app/finance/page.tsx` |
| `/finance/privacy` | `src/app/finance/privacy/page.tsx` |
| `/finance/tag/[slug]` | `src/app/finance/tag/[slug]/page.tsx` |
| `/finance/terms` | `src/app/finance/terms/page.tsx` |
| `/finance/topics` | `src/app/finance/topics/page.tsx` |
| `/games/[slug]` | `src/app/games/[slug]/page.tsx` |
| `/games` | `src/app/games/page.tsx` |
| `/image/[slug]` | `src/app/image/[slug]/page.tsx` |
| `/image` | `src/app/image/page.tsx` |
| `/pdf/[slug]` | `src/app/pdf/[slug]/page.tsx` |
| `/pdf` | `src/app/pdf/page.tsx` |
| `/photo/[slug]` | `src/app/photo/[slug]/page.tsx` |
| `/photo` | `src/app/photo/page.tsx` |
| `/productivity/[slug]` | `src/app/productivity/[slug]/page.tsx` |
| `/productivity` | `src/app/productivity/page.tsx` |
| `/seo/[slug]` | `src/app/seo/[slug]/page.tsx` |
| `/seo` | `src/app/seo/page.tsx` |
| `/typography/[slug]` | `src/app/typography/[slug]/page.tsx` |
| `/typography` | `src/app/typography/page.tsx` |
| `/video/[slug]` | `src/app/video/[slug]/page.tsx` |
| `/video` | `src/app/video/page.tsx` |
| `/voice/[slug]` | `src/app/voice/[slug]/page.tsx` |
| `/voice` | `src/app/voice/page.tsx` |
| `/writing/[slug]` | `src/app/writing/[slug]/page.tsx` |
| `/writing` | `src/app/writing/page.tsx` |

## Finance URL construction and references

```text
src/app/finance/about/page.tsx:18: url: "/finance/about",
src/app/finance/about/page.tsx:21: canonical: "/finance/about",
src/app/finance/about/page.tsx:51: <Link href={financeHref("/editorial-standards")} className="text-primary hover:underline">
src/app/finance/admin/login/page.tsx:43: router.replace("/finance/admin");
src/app/finance/admin/page.tsx:32: { label: "Published", value: published.length, icon: FileText, to: "/finance/admin/posts" as const },
src/app/finance/admin/page.tsx:33: { label: "Drafts", value: drafts.length, icon: FileText, to: "/finance/admin/posts" as const },
src/app/finance/admin/page.tsx:34: { label: "Categories", value: categories.length, icon: FolderTree, to: "/finance/admin/categories" as const },
src/app/finance/admin/page.tsx:35: { label: "Tags", value: tags.length, icon: Tag, to: "/finance/admin/tags" as const },
src/app/finance/admin/page.tsx:36: { label: "Media", value: media.length, icon: Image, to: "/finance/admin/media" as const },
src/app/finance/admin/page.tsx:46: <Link href="/finance/admin/posts/new">
src/app/finance/admin/page.tsx:80: <td className="px-4 py-3"><Link href={`/finance/admin/posts/${p.id}/edit`} className="font-medium hover:text-primary">{p.title}</Link></td>
src/app/finance/admin/posts/posts-table.tsx:53: <Link href="/finance/admin/posts/new">
src/app/finance/admin/posts/posts-table.tsx:91: <Link href={`/finance/admin/posts/${p.id}/edit`} className="font-medium hover:text-primary">{p.title}</Link>
src/app/finance/admin/posts/posts-table.tsx:98: <Link href={`/finance/admin/posts/${p.id}/edit`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
src/app/finance/authors/[slug]/page.tsx:27: url: `/finance/authors/${slug}`,
src/app/finance/authors/[slug]/page.tsx:30: canonical: `/finance/authors/${slug}`,
src/app/finance/blog/[slug]/page.tsx:56: const canonicalPath = financeHref(`/blog/${slug}`);
src/app/finance/blog/[slug]/page.tsx:97: const canonicalPath = financeHref(`/blog/${slug}`);
src/app/finance/blog/[slug]/page.tsx:122: url: `${SITE_ORIGIN}${financeHref(`/authors/${post.author.slug}`)}`,
src/app/finance/blog/[slug]/page.tsx:129: url: `${SITE_ORIGIN}${financeHref("")}`,
src/app/finance/blog/[slug]/page.tsx:153: item: `${SITE_ORIGIN}${financeHref("/blog")}`,
src/app/finance/blog/[slug]/page.tsx:161: item: `${SITE_ORIGIN}${financeHref(`/category/${post.category.slug}`)}`,
src/app/finance/blog/[slug]/page.tsx:191: href={financeHref("/blog")}
src/app/finance/blog/[slug]/page.tsx:202: href={financeHref(`/category/${post.category.slug}`)}
src/app/finance/blog/[slug]/page.tsx:232: href={financeHref(`/authors/${post.author.slug}`)}
src/app/finance/blog/[slug]/page.tsx:353: href={financeHref(`/tag/${t.slug}`)}
src/app/finance/blog/[slug]/page.tsx:361: href={financeHref(`/category/${post.category.slug}`)}
src/app/finance/blog/[slug]/page.tsx:374: href={financeHref("/disclaimer")}
src/app/finance/blog/[slug]/page.tsx:383: href={financeHref("/contact")}
src/app/finance/blog/[slug]/page.tsx:407: href={financeHref("/about")}
src/app/finance/blog/[slug]/page.tsx:441: href={financeHref("/blog")}
src/app/finance/blog/blog-list.tsx:63: <Link key={c.id} href={`/finance/category/${c.slug}`} className="rounded-full border border-border/60 bg-card px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary hover:text-primary">
src/app/finance/blog/layout.tsx:10: url: "/finance/blog",
src/app/finance/blog/layout.tsx:13: canonical: "/finance/blog",
src/app/finance/blog/page.tsx:20: url: financeHref("/blog"),
src/app/finance/blog/page.tsx:23: canonical: financeHref("/blog"),
src/app/finance/category/[slug]/page.tsx:28: url: `/finance/category/${slug}`,
src/app/finance/category/[slug]/page.tsx:31: canonical: `/finance/category/${slug}`,
src/app/finance/contact/layout.tsx:10: url: "/finance/contact",
src/app/finance/contact/layout.tsx:13: canonical: "/finance/contact",
src/app/finance/contact/page.tsx:18: url: financeHref("/contact"),
src/app/finance/contact/page.tsx:21: canonical: financeHref("/contact"),
src/app/finance/contact/page.tsx:50: <Link href={financeHref("/privacy")} className="underline hover:text-foreground">
src/app/finance/disclaimer/page.tsx:18: url: financeHref("/disclaimer"),
src/app/finance/disclaimer/page.tsx:21: canonical: financeHref("/disclaimer"),
src/app/finance/editorial-standards/page.tsx:18: url: financeHref("/editorial-standards"),
src/app/finance/editorial-standards/page.tsx:21: canonical: financeHref("/editorial-standards"),
src/app/finance/editorial-standards/page.tsx:100: `We welcome story tips, constructive criticism, and inquiries from our readers. You can reach our editorial desk directly at [${FINANCE_CONTACT_EMAIL}](mailto:${FINANCE_CONTACT_EMAIL}) or through our [contact page](${financeHref("/contact")}).`,
src/app/finance/page.tsx:25: url: "/finance",
src/app/finance/page.tsx:28: canonical: "/finance",
src/app/finance/page.tsx:53: <Link href="/finance/blog">
src/app/finance/page.tsx:58: <Link href={financeHref("/editorial-standards")}>
src/app/finance/page.tsx:71: <Link href="/finance/blog" className="text-sm font-medium text-primary hover:underline">All articles →</Link>
src/app/finance/page.tsx:74: href={`/finance/blog/${featured.slug}`}
src/app/finance/page.tsx:116: href={financeHref(`/category/${c.slug}`)}
src/app/finance/page.tsx:123: href={financeHref("/topics")}
src/app/finance/privacy/page.tsx:18: url: financeHref("/privacy"),
src/app/finance/privacy/page.tsx:21: canonical: financeHref("/privacy"),
src/app/finance/tag/[slug]/page.tsx:23: url: `/finance/tag/${slug}`,
src/app/finance/tag/[slug]/page.tsx:26: canonical: `/finance/tag/${slug}`,
src/app/finance/terms/page.tsx:18: url: financeHref("/terms"),
src/app/finance/terms/page.tsx:21: canonical: financeHref("/terms"),
src/app/finance/terms/page.tsx:47: `Nothing published on this website constitutes financial, investment, legal, tax, or accounting advice. For more details on the scope of our writing, please read our [Disclaimer](${financeHref("/disclaimer")}).`,
src/app/finance/topics/page.tsx:21: url: financeHref("/topics"),
src/app/finance/topics/page.tsx:24: canonical: financeHref("/topics"),
src/app/finance/topics/page.tsx:60: href={financeHref("/blog")}
src/app/finance/topics/page.tsx:78: href={financeHref(`/category/${c.slug}`)}
src/app/robots.ts:11: { userAgent: '*', allow: '/', disallow: '/finance/admin' },
src/app/robots.ts:12: { userAgent: ['Googlebot', 'Mediapartners-Google'], allow: ['/', '/ads.txt'], disallow: '/finance/admin' },
src/app/sitemap-finance.xml/route.ts:39: addEntry(financeHref("/topics"), {
src/app/sitemap-finance.xml/route.ts:46: addEntry(financeHref(`/category/${cat.slug}`), {
src/app/sitemap-finance.xml/route.ts:56: addEntry(financeHref(`/blog/${post.slug}`), {
src/app/sitemap-finance.xml/route.ts:63: addEntry(financeHref(`/category/${post.category.slug}`), {
src/app/sitemap-finance.xml/route.ts:71: addEntry(financeHref(`/tag/${tag.slug}`), {
src/app/sitemap-finance.xml/route.ts:79: addEntry(financeHref(`/authors/${post.author.slug}`), {
src/components/Header.tsx:25: { href: "/finance", label: "Finance" },
src/domains/finance/admin/admin-shell.tsx:11: { to: "/finance/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
src/domains/finance/admin/admin-shell.tsx:12: { to: "/finance/admin/posts", label: "Posts", icon: FileText, exact: false },
src/domains/finance/admin/admin-shell.tsx:13: { to: "/finance/admin/categories", label: "Categories", icon: FolderTree, exact: false },
src/domains/finance/admin/admin-shell.tsx:14: { to: "/finance/admin/tags", label: "Tags", icon: Tag, exact: false },
src/domains/finance/admin/admin-shell.tsx:15: { to: "/finance/admin/media", label: "Media", icon: Image, exact: false },
src/domains/finance/admin/admin-shell.tsx:26: window.location.assign("/finance/admin/login");
src/domains/finance/admin/post-form.tsx:202: router.push("/finance/admin/posts");
src/domains/finance/admin/post-form.tsx:232: router.push("/finance/admin/posts");
src/domains/finance/admin/post-form.tsx:377: href="/finance/admin/posts"
src/domains/finance/blog/article-card.tsx:39: const href = financeHref(`/blog/${post.slug}`);
src/domains/finance/blog/finance-header.tsx:94: href={financeHref("")}
src/domains/finance/blog/finance-header.tsx:120: const href = financeHref(`/category/${c.slug}`);
src/domains/finance/blog/finance-header.tsx:152: topicsOpen || pathname === financeHref("/topics")
src/domains/finance/blog/finance-header.tsx:182: const href = financeHref(`/category/${c.slug}`);
src/domains/finance/blog/finance-header.tsx:211: href={financeHref("/topics")}
src/domains/finance/blog/finance-header.tsx:231: href={financeHref("/blog")}
src/domains/finance/blog/finance-header.tsx:323: href={financeHref(`/category/${c.slug}`)}
src/domains/finance/blog/finance-header.tsx:339: href={financeHref("/topics")}
src/domains/finance/blog/finance-header.tsx:353: href={financeHref("/blog")}
src/domains/finance/blog/post-card.tsx:14: <Link href={`/finance/blog/${post.slug}`} className="overflow-hidden rounded-xl border border-border/60 bg-card">
src/domains/finance/blog/post-card.tsx:29: href={`/finance/category/${post.category.slug}`}
src/domains/finance/blog/post-card.tsx:39: <Link href={`/finance/blog/${post.slug}`}>
src/domains/finance/blog/post-card.tsx:56: <Link href={`/finance/authors/${post.author.slug}`} className="font-medium text-foreground hover:text-primary">
src/domains/finance/blog/site-footer.tsx:31: href={financeHref("")}
src/domains/finance/blog/site-footer.tsx:71: href={financeHref(`/category/${c.slug}`)}
src/domains/finance/blog/site-footer.tsx:80: href={financeHref("/topics")}
src/domains/finance/blog/site-footer.tsx:97: <Link href={financeHref("/about")} className={FOCUS_LINK}>
src/domains/finance/blog/site-footer.tsx:102: <Link href={financeHref("/contact")} className={FOCUS_LINK}>
src/domains/finance/blog/site-footer.tsx:107: <Link href={financeHref("/editorial-standards")} className={FOCUS_LINK}>
src/domains/finance/blog/site-footer.tsx:112: <Link href={financeHref("/admin/login")} rel="nofollow" className={FOCUS_LINK}>
src/domains/finance/blog/site-footer.tsx:126: <Link href={financeHref("/privacy")} className={FOCUS_LINK}>
src/domains/finance/blog/site-footer.tsx:131: <Link href={financeHref("/terms")} className={FOCUS_LINK}>
src/domains/finance/blog/site-footer.tsx:136: <Link href={financeHref("/disclaimer")} className={FOCUS_LINK}>
src/domains/finance/data/posts.ts:301: revalidatePath("/finance", "layout");
src/domains/finance/data/posts.ts:302: revalidatePath("/finance");
src/domains/finance/data/posts.ts:303: revalidatePath("/finance/blog");
src/domains/finance/data/posts.ts:304: revalidatePath("/finance/topics");
src/domains/finance/data/posts.ts:306: if (post.slug) revalidatePath(`/finance/blog/${post.slug}`);
src/domains/finance/data/posts.ts:307: if (post.category?.slug) revalidatePath(`/finance/category/${post.category.slug}`);
src/domains/finance/data/posts.ts:308: if (post.author?.slug) revalidatePath(`/finance/authors/${post.author.slug}`);
src/domains/finance/data/posts.ts:310: if (t.slug) revalidatePath(`/finance/tag/${t.slug}`);
src/domains/finance/data/posts.ts:313: revalidatePath(`/finance/blog/${previous.slug}`);
src/domains/finance/data/posts.ts:316: revalidatePath(`/finance/category/${previous.categorySlug}`);
src/domains/finance/data/taxonomy.ts:59: revalidatePath("/finance/admin/categories");
src/domains/finance/data/taxonomy.ts:60: revalidatePath("/finance/admin");
src/domains/finance/data/taxonomy.ts:61: revalidatePath("/finance", "layout");
src/domains/finance/data/taxonomy.ts:62: revalidatePath("/finance");
src/domains/finance/data/taxonomy.ts:63: revalidatePath("/finance/blog");
src/domains/finance/data/taxonomy.ts:64: revalidatePath("/finance/topics");
src/domains/finance/data/taxonomy.ts:67: revalidatePath(`/finance/category/${slug}`);
src/domains/finance/data/taxonomy.ts:72: revalidatePath("/finance/admin/tags");
src/domains/finance/data/taxonomy.ts:73: revalidatePath("/finance/admin");
src/domains/finance/data/taxonomy.ts:74: revalidatePath("/finance", "layout");
src/domains/finance/data/taxonomy.ts:75: revalidatePath("/finance");
src/domains/finance/data/taxonomy.ts:76: revalidatePath("/finance/blog");
src/domains/finance/data/taxonomy.ts:78: revalidatePath(`/finance/tag/${slug}`);
src/domains/finance/site-config.ts:4: * All Finance links must go through financeHref(), so a later move to a
src/domains/finance/site-config.ts:9: export const FINANCE_BASE = "/finance";
src/domains/finance/site-config.ts:12: export function financeHref(path = ""): string {
src/middleware.ts:201: if (pathname.startsWith("/finance/admin")) {
src/middleware.ts:202: const isLoginPage = pathname === "/finance/admin/login";
src/middleware.ts:219: redirectUrl.pathname = "/finance/admin/login";
src/middleware.ts:259: redirectUrl.pathname = "/finance/admin/login";
src/middleware.ts:266: redirectUrl.pathname = "/finance/admin/login";
src/middleware.ts:272: redirectUrl.pathname = "/finance/admin";
```

Live Supabase inventory: 6 published articles; topics: news, investing, personal-finance, economy, crypto, banking, fintech. All pass slug rules. No published slugs or tool URLs need renaming.

## Current route handlers

- `/api/ca-chain`: `src/app/api/ca-chain/route.ts`
- `/api/calculator-search`: `src/app/api/calculator-search/route.ts`
- `/api/seo/sieve/resume`: `src/app/api/seo/sieve/resume/route.ts`
- `/api/seo/sieve/scrapes/[sessionId]/files`: `src/app/api/seo/sieve/scrapes/[sessionId]/files/route.ts`
- `/api/seo/sieve/scrapes/[sessionId]/messages`: `src/app/api/seo/sieve/scrapes/[sessionId]/messages/route.ts`
- `/api/seo/sieve/scrapes/[sessionId]`: `src/app/api/seo/sieve/scrapes/[sessionId]/route.ts`
- `/api/seo/sieve/scrapes`: `src/app/api/seo/sieve/scrapes/route.ts`
- `/api/timestamp`: `src/app/api/timestamp/route.ts`
- `/sitemap-calculator-categories.xml`: `src/app/sitemap-calculator-categories.xml/route.ts`
- `/sitemap-calculator-subcategories.xml`: `src/app/sitemap-calculator-subcategories.xml/route.ts`
- `/sitemap-finance.xml`: `src/app/sitemap-finance.xml/route.ts`
- `/sitemap-pages.xml`: `src/app/sitemap-pages.xml/route.ts`
- `/sitemap.xml`: `src/app/sitemap.xml/route.ts`
- `/sitemaps/[key]/[category]/[page]`: `src/app/sitemaps/[key]/[category]/[page]/route.ts`

## Implementation file map

- Article: `src/app/finance/blog/[slug]/page.tsx` ? `src/app/finance/[slug]/page.tsx`.
- Topic: `src/app/finance/category/[slug]/page.tsx` ? `src/app/finance/topics/[slug]/page.tsx`.
- Admin: `src/app/finance/admin/**` ? `src/app/admin/finance/**`, with a protected route-group layout.
- Remove obsolete `src/app/finance/blog/{page.tsx,layout.tsx,blog-list.tsx}`.
- Update Finance homepage/topics, shared article cards/header/footer, admin shell/form/dashboard/login/table links, data cache invalidation, sitemap, robots and middleware.
- Add shared reserved-slug rules, server slug availability checks, server-only email allowlist authorization, production verification script, and deployment notes.
- Keep the existing metadataBase (`https://racira.com`), root/category/tool URLs, page containers, layout classes, article content, and empty-topic behavior.

The post editor has no existing View/Preview link; its navigation/back links are the affected editor URLs. Supabase inventory uses public keys and cannot inspect hidden drafts, apply SQL, or inspect live RLS policy definitions.
