import { NextRequest, NextResponse } from "next/server";
import { isRetiredPath } from "@/lib/tools/retiredRoutes";
import { createServerClient } from "@supabase/ssr";
import { matchesAdminEmail } from "@/domains/finance/lib/admin-email-policy";
import defaultManifest from "@/generated/live-manifest.json";
import defaultAliases from "@/lib/tools/aliases.json";
import subcategoryRedirects from "@/domains/calculator/subcategoryRedirects.json";
import { isDeveloperAllowed, isShowHiddenDeveloperToolsEnabled } from "@/domains/developers/allowlist";
import { isAudioAllowed, isHiddenAudioPreviewEnabled } from "@/domains/audio/allowlist";
import { isWritingAllowed, isHiddenWritingPreviewEnabled } from "@/domains/writing/allowlist";
import { isColorAllowed, isShowHiddenColorToolsEnabled } from "@/domains/colors/allowlist";
import { isCadAllowed, isHiddenCadPreviewEnabled } from "@/domains/cad/allowlist";
import { isHiddenPdfPreviewEnabled, isPdfAllowed } from "@/domains/pdf/allowlist";
import { isTypographyAllowed, isShowHiddenTypographyToolsEnabled } from "@/domains/typography/allowlist";

// Allow testing simulation of missing/malformed manifest
let testManifestOverride: Record<string, { tools: string[]; categories: string[] }> | null | undefined = undefined;

export function _setManifestForTesting(override: any) {
  testManifestOverride = override;
}

function getActiveManifest(): Record<string, { tools: string[]; categories: string[] }> | null {
  if (testManifestOverride !== undefined) {
    return testManifestOverride;
  }
  return defaultManifest as Record<string, { tools: string[]; categories: string[] }> | null;
}

// Allow testing simulation of missing/malformed alias map
let testAliasOverride: Record<string, Record<string, string>> | null | undefined = undefined;

export function _setAliasesForTesting(override: any) {
  testAliasOverride = override;
}

function getActiveAliases(): Record<string, Record<string, string>> {
  if (testAliasOverride !== undefined) {
    return testAliasOverride ?? {};
  }
  return defaultAliases as Record<string, Record<string, string>>;
}

const PUBLIC_CATEGORIES = [
  { slug: "calculator", label: "Calculator" },
  { slug: "developers", label: "Developers" },
  { slug: "colors", label: "Colors" },
  { slug: "audio", label: "Audio" },
  { slug: "writing", label: "Writing" },
  { slug: "typography", label: "Typography" },
  { slug: "pdf", label: "PDF" },
  { slug: "cad", label: "CAD" },
  { slug: "voice", label: "Voice" },
];

function create410Response(): NextResponse {
  const linksHtml = PUBLIC_CATEGORIES.map(
    (c) => `<a href="/${c.slug}" class="pill">${c.label}</a>`
  ).join("\n      ");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>410 Gone</title>
  <meta name="robots" content="noindex, nofollow">
  <style>
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0b0f19; color: #f1f5f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; box-sizing: border-box; }
    .card { max-width: 500px; text-align: center; }
    h1 { font-size: 32px; font-weight: 800; margin: 0 0 12px 0; letter-spacing: -0.02em; }
    p { color: #94a3b8; font-size: 15px; line-height: 1.6; margin: 0 0 24px 0; }
    a { color: #818cf8; text-decoration: none; font-weight: 500; }
    a:hover { text-decoration: underline; }
    .home-btn { display: inline-block; background: #4f46e5; color: #ffffff; padding: 10px 22px; border-radius: 8px; font-weight: 600; text-decoration: none; transition: background 0.15s; }
    .home-btn:hover { background: #4338ca; text-decoration: none; }
    .nav-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-top: 32px; margin-bottom: 12px; }
    .links { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
    .pill { display: inline-block; background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 6px 12px; font-size: 13px; color: #cbd5e1; transition: border-color 0.15s, color 0.15s; }
    .pill:hover { border-color: #64748b; color: #ffffff; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <h1>410 — Tool Gone</h1>
    <p>This tool is not currently available on Racira. Browse our live categories and active tools below:</p>
    <a href="/" class="home-btn">Return to Homepage</a>
    <div class="nav-label">Explore Active Suites</div>
    <div class="links">
      ${linksHtml}
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}

function pdfNotFound() {
  // An HTML response also makes the App Router load a new document on a client navigation.
  return new NextResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 - Page Not Found | Racira PDF</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; }
    .racira-page-container { box-sizing: border-box; width: 100%; max-width: 80rem; margin-inline: auto; padding: 3rem 1.5rem; }
  </style>
</head>
<body>
  <main class="racira-page-container">
    <h1>404 - Page Not Found</h1>
    <p>This PDF tool or page is unavailable.</p>
    <a href="/pdf">Browse PDF tools</a>
  </main>
</body>
</html>`, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

const pdfViewerTools = new Map([
  ["/pdfjs-viewer/viewer", ["sign-pdf", "fill-forms"]],
  ["/pdfjs-viewer/sign-viewer", ["sign-pdf"]],
  ["/pdfjs-viewer/form-viewer", ["fill-forms"]],
  ["/api/timestamp", ["timestamp-pdf"]],
  ["/api/ca-chain", ["validate-signature"]],
]);

function unavailableToolResponse(domain: string, isDeveloper: boolean) {
    return new NextResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 - Page Not Found</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; }
    .racira-page-container { box-sizing: border-box; width: 100%; max-width: 80rem; margin-inline: auto; padding-inline: 1.5rem; }
    main { padding-block: 3rem; }
  </style>
</head>
<body>
  <main class="racira-page-container">
    <h1>404 - Page Not Found</h1>
    <p>The tool or page you are looking for doesn't exist or has been moved.</p>
    <a href="/${domain}">Browse ${isDeveloper ? "developer" : domain === "colors" ? "color" : domain === "typography" ? "font" : domain} tools</a>
  </main>
</body>
</html>`, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Before aliases, manifest fail-open behavior, auth, or page rendering. HTML
  // forces a document navigation for App Router clicks, discarding the old shell.
  if (isRetiredPath(pathname)) {
    return new NextResponse(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 - Page Not Found | Racira</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; }
    .racira-page-container { box-sizing: border-box; width: 100%; max-width: 80rem; margin-inline: auto; padding-inline: 1.5rem; }
    main { padding-block: 3rem; }
  </style>
</head>
<body><main class="racira-page-container">
  <h1>404 - Page Not Found</h1>
  <p>The page you are looking for is unavailable.</p>
  <a href="/">Return to Racira</a>
</main></body>
</html>`, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  // Developer availability precedes slash/alias normalization: unavailable URLs
  // are real, script-free 404 documents, including newly empty categories.
  let developerPath = pathname;
  try { developerPath = decodeURIComponent(pathname); } catch { /* Unknown encoded slugs fail closed below. */ }
  const developerSegments = developerPath.split("/").filter(Boolean);
  if (developerSegments[0]?.toLowerCase() === "developers") {
    const slug = developerSegments[1];
    const available = developerSegments.length === 1 || (developerSegments.length === 2 &&
      (isDeveloperAllowed(slug) || defaultManifest.developers.categories.includes(slug) || isShowHiddenDeveloperToolsEnabled()));
    if (!available) return unavailableToolResponse("developers", true);
    if (pathname.endsWith("/") && pathname !== "/") {
      const canonical = new URL(request.url);
      canonical.pathname = pathname.slice(0, -1);
      return NextResponse.redirect(canonical, 308);
    }
    return NextResponse.next();
  }
  const pdfPreview = isHiddenPdfPreviewEnabled(request.headers.get("host") ?? "");
  // Decode only for the PDF checks. The legacy routing below keeps its existing normalization.
  let pdfPath = pathname;
  try {
    pdfPath = decodeURIComponent(pathname);
  } catch {
    // Malformed slugs cannot match the PDF allow-list.
  }
  const canonicalPdfPath = pdfPath.replace(/\/$/, "");
  const normalizedPdfPath = canonicalPdfPath.toLowerCase();
  const pdfEntryTools = normalizedPdfPath === "/edit-pdf-viewer" || normalizedPdfPath.startsWith("/edit-pdf-viewer/")
    ? ["edit-pdf-text"]
    : pdfViewerTools.get(normalizedPdfPath.replace(/\.html$/, ""));
  if (pdfEntryTools && !pdfPreview && !pdfEntryTools.some(isPdfAllowed)) return pdfNotFound();

  if (normalizedPdfPath === "/pdf" || normalizedPdfPath.startsWith("/pdf/")) {
    const slug = canonicalPdfPath.slice("/pdf/".length);
    const isPublicPath = canonicalPdfPath === "/pdf" || canonicalPdfPath === "/pdf/sitemap.xml"
      || (canonicalPdfPath.startsWith("/pdf/") && (isPdfAllowed(slug) || defaultManifest.pdf.categories.includes(slug)));
    if (!isPublicPath && !(pdfPreview && canonicalPdfPath.startsWith("/pdf/") && !slug.includes("/"))) {
      return pdfNotFound();
    }
  }
  if (
    pathname.endsWith("/") && pathname !== "/" &&
    (normalizedPdfPath === "/pdf" || normalizedPdfPath.startsWith("/pdf/") ||
      normalizedPdfPath === "/pdfjs-viewer" || normalizedPdfPath.startsWith("/pdfjs-viewer/") || pdfEntryTools)
  ) {
    const canonicalUrl = new URL(request.url);
    canonicalUrl.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(canonicalUrl, 308);
  }
  if (normalizedPdfPath === "/pdf" || normalizedPdfPath.startsWith("/pdf/")) return NextResponse.next();

  // ── Finance Admin Gate ─────────────────────────────────────────
  if ((pathname === "/admin/finance" || pathname.startsWith("/admin/finance/"))) {
    const isLoginPage = pathname === "/admin/finance/login";

    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      if (isLoginPage) {
        response.headers.set("Cache-Control", "no-store");
        return response;
      }
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/finance/login";
      const redirectRes = NextResponse.redirect(redirectUrl);
      redirectRes.headers.set("Cache-Control", "no-store");
      return redirectRes;
    }

    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    const withCookiesAndNoStore = (res: NextResponse) => {
      response.cookies.getAll().forEach((c) => res.cookies.set(c.name, c.value));
      res.headers.set("Cache-Control", "no-store");
      return res;
    };

    if (authError || !user) {
      if (isLoginPage) {
        return withCookiesAndNoStore(response);
      }
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/finance/login";
      return withCookiesAndNoStore(NextResponse.redirect(redirectUrl));
    }

    if (!matchesAdminEmail(user.email, process.env.ADMIN_EMAILS)) {
      await supabase.auth.signOut();
      if (isLoginPage) return withCookiesAndNoStore(response);
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/finance/login";
      return withCookiesAndNoStore(NextResponse.redirect(redirectUrl));
    }

    // Login verification is a Server Action POST to this URL. Let it reach
    // its own requireAdmin() guard instead of redirecting its response.
    if (isLoginPage && request.method === "GET") {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/finance";
      return withCookiesAndNoStore(NextResponse.redirect(redirectUrl));
    }

    return withCookiesAndNoStore(response);
  }

  // ── 410 Gone Gating for Inactive Tools and Hidden Empty Roots ──
  const manifest = getActiveManifest();
  const aliases = getActiveAliases();

  // FAIL OPEN: if manifest is missing or malformed, pass through
  if (!manifest || typeof manifest !== "object") {
    return NextResponse.next();
  }

  // Strip trailing slash (except root '/')
  const cleanPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const segments = cleanPath.split("/").filter(Boolean);

  if (segments.length === 0) {
    return NextResponse.next();
  }

  const domain = segments[0].toLowerCase();

  // Non-retired domain roots remain valid index pages.
  if (segments.length === 1) {
    return NextResponse.next();
  }

  // FAIL OPEN: If the domain is not in the manifest, pass through
  const domainEntry = manifest[domain];
  if (!domainEntry || !Array.isArray(domainEntry.tools) || !Array.isArray(domainEntry.categories)) {
    return NextResponse.next();
  }

  // Decode slug with decodeURIComponent inside try/catch
  const rawSlug = segments[1];
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    slug = rawSlug;
  }

  const slugLower = slug.toLowerCase();

  // HTML makes the App Router perform a document navigation on 404, so the
  // previous page's ad verification markup is discarded.
  if (domain === "cad" || domain === "developers" || domain === "audio" || domain === "writing" || domain === "colors" || domain === "typography") {
    if (domain === "cad" && slug === "gdt" && segments.length <= 3) {
      return NextResponse.next();
    }
    const isDeveloper = domain === "developers";
    if (segments.length === 2) {
      const isAllowed = isDeveloper ? isDeveloperAllowed(slug)
        : domain === "audio" ? isAudioAllowed(slug)
        : domain === "colors" ? isColorAllowed(slug)
        : domain === "cad" ? isCadAllowed(slug)
        : domain === "typography" ? isTypographyAllowed(slug)
        : isWritingAllowed(slug);
      if (isAllowed || domainEntry.categories.includes(slug)) return NextResponse.next();
      if (isDeveloper && isShowHiddenDeveloperToolsEnabled()) return NextResponse.next();
      if (domain === "audio" && isHiddenAudioPreviewEnabled()) {
        const { audioInventory } = await import("@/domains/audio/registry");
        if (audioInventory.some(({ tools }) => tools.some((tool) => tool.slug === slug))) {
          return NextResponse.next();
        }
      }
      if (domain === "writing" && isHiddenWritingPreviewEnabled(request.headers.get("host") ?? "")) {
        const { findTool } = await import("@/domains/writing/registry");
        if (findTool(slug)) return NextResponse.next();
      }
      if (domain === "colors" && isShowHiddenColorToolsEnabled()) {
        return NextResponse.next();
      }
      if (domain === "typography" && isShowHiddenTypographyToolsEnabled()) {
        const { findTool } = await import("@/domains/typography/registry");
        if (findTool(slug)) return NextResponse.next();
      }
      if (domain === "cad" && isHiddenCadPreviewEnabled(request.headers.get("host") ?? "")) {
        const { TOOLS_BY_SLUG } = await import("@/domains/cad/registry");
        if (TOOLS_BY_SLUG.has(slug)) return NextResponse.next();
      }
    }
    return unavailableToolResponse(domain, isDeveloper);
  }

  // ── Alias 301 redirect (BEFORE the 410 check) ──────────────────
  // If this domain has an alias map and the decoded slug is an alias,
  // redirect 301 to the canonical URL, preserving query string.
  const domainAliases = (aliases as Record<string, Record<string, string>>)[domain];
  if (domainAliases) {
    const canonicalSlug = domainAliases[slug] ?? domainAliases[slugLower];
    if (canonicalSlug) {
      if (
        domain === "calculator" &&
        !domainEntry.tools.includes(canonicalSlug) &&
        !domainEntry.tools.includes(canonicalSlug.toLowerCase())
      ) {
        return NextResponse.next();
      }
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = `/${domain}/${canonicalSlug}`;
      const redirectRes = NextResponse.redirect(redirectUrl, { status: 301 });
      redirectRes.headers.set("Cache-Control", "public, max-age=0, s-maxage=86400");
      return redirectRes;
    }
  }

  // ── Calculator subcategory 301 redirect (when subcategories are removed) ──
  if (domain === "calculator") {
    const subParent = (subcategoryRedirects as Record<string, string>)[slugLower];
    if (subParent) {
      if (domainEntry.categories.includes(subParent)) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = `/calculator/${subParent}`;
        const redirectRes = NextResponse.redirect(redirectUrl, { status: 301 });
        redirectRes.headers.set("Cache-Control", "public, max-age=0, s-maxage=86400");
        return redirectRes;
      }
      return NextResponse.next();
    }
  }

  // Match against tools and categories
  const isKnown =
    domainEntry.tools.includes(slug) ||
    domainEntry.tools.includes(slugLower) ||
    domainEntry.categories.includes(slug) ||
    domainEntry.categories.includes(slugLower);

  if (!isKnown) {
    if (domain === "calculator") {
      return NextResponse.next();
    }
    return create410Response();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Next requires literal matchers. Match documents generally so the shared
    // retirement list also covers encoded roots, case variants and deep paths.
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
