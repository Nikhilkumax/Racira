import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Sparkles, Gamepad2, Construction } from "lucide-react";
import { CATEGORIES, slugify } from "@/domains/games/registry";
import { GAME_LIVE_SLUGS } from "@/lib/tools/gameLiveSlugs";
import { GAMES_SITE } from "@/domains/games/site";

import GameRenderer from "../GameRenderer";
import ToolPageHeader from "@/components/tools/shared/ToolPageHeader";

type PageProps = { params: Promise<{ slug: string }> };

// Build flat maps for O(1) lookup
function buildMaps() {
  const categories: Array<{ name: string; icon: any; slug: string; subcategories: Array<{ name: string; icon: any; slug: string; games: string[] }> }> = [];
  for (const cat of CATEGORIES) {
    const catSlug = slugify(cat.name);
    const subs = cat.subcategories.map(sub => ({ ...sub, slug: slugify(sub.name) }));
    categories.push({ ...cat, slug: catSlug, subcategories: subs });
  }
  return categories;
}

const catsList = buildMaps();
const allSubs = catsList.flatMap(cat => cat.subcategories.map(sub => ({ ...sub, categoryName: cat.name, categorySlug: cat.slug })));
const allGames = catsList.flatMap(cat => cat.subcategories.flatMap(sub => sub.games.map(g => ({ name: g, slug: slugify(g), subcategoryName: sub.name, subcategorySlug: sub.slug, categoryName: cat.name, categorySlug: cat.slug }))));

function findBySlug(slug: string) {
  const cat = catsList.find(c => c.slug === slug);
  if (cat) return { type: "category" as const, cat };
  const sub = allSubs.find(s => s.slug === slug);
  if (sub) return { type: "subcategory" as const, sub };
  const game = allGames.find(g => g.slug === slug);
  if (game) return { type: "tool" as const, game };
  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const match = findBySlug(slug);
  if (match?.type === "category") return { title: `${match.cat.name} — ${GAMES_SITE.copyrightName}`, description: `Play free browser-based ${match.cat.name} games.`, alternates: { canonical: `/games/${slug}` }, robots: { index: false, follow: true } };
  if (match?.type === "subcategory") return { title: `${match.sub.name} — ${GAMES_SITE.copyrightName}`, description: `Play free ${match.sub.name} games in your browser.`, alternates: { canonical: `/games/${slug}` }, robots: { index: false, follow: true } };
  if (match?.type === "tool") return { title: `${match.game.name} — ${GAMES_SITE.copyrightName}`, description: `Play ${match.game.name} free in your browser.`, alternates: { canonical: `/games/${slug}` }, robots: { index: false, follow: true } };
  return { title: "Not Found — Racira" };
}

export async function generateStaticParams() {
  const params: { slug: string }[] = [];
  for (const cat of catsList) params.push({ slug: cat.slug });
  for (const sub of allSubs) params.push({ slug: sub.slug });
  for (const g of allGames) {
    if (GAME_LIVE_SLUGS.includes(g.slug)) params.push({ slug: g.slug });
  }
  return params;
}

function CategoryView({ cat }: { cat: typeof catsList[0] }) {
  const Icon = cat.icon;
  const totalGames = cat.subcategories.reduce((acc, s) => acc + s.games.length, 0);
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/games" className="hover:text-foreground transition-colors">Games</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{cat.name}</span>
          </nav>
        </div>
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container text-center">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">{cat.name}</h1>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto">{totalGames} free browser game{totalGames === 1 ? "" : "s"} in {cat.subcategories.length} subcategor{cat.subcategories.length === 1 ? "y" : "ies"}.</p>
          </div>
        </section>
        <div className="racira-page-container pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cat.subcategories.map(sub => {
              const SubIcon = sub.icon;
              return (
                <Link key={sub.slug} href={`/games/${sub.slug}`} className="tool-card group hover:-translate-y-[3px]">
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <SubIcon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground leading-snug">{sub.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{sub.games.length} game{sub.games.length === 1 ? "" : "s"}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

function SubcategoryView({ sub, categoryName, categorySlug }: { sub: typeof allSubs[0]; categoryName: string; categorySlug: string }) {
  const Icon = sub.icon;
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1">
        <div className="racira-page-container pt-8 pb-0">
          <nav aria-label="breadcrumb" className="flex items-center text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href="/games" className="hover:text-foreground transition-colors">Games</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <Link href={`/games/${categorySlug}`} className="hover:text-foreground transition-colors">{categoryName}</Link>
            <ChevronRight className="h-4 w-4 mx-1 opacity-50 shrink-0" />
            <span className="text-foreground font-medium">{sub.name}</span>
          </nav>
        </div>
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <div className="racira-page-container text-center">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">{sub.name}</h1>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto">{sub.games.length} free browser game{sub.games.length === 1 ? "" : "s"}.</p>
          </div>
        </section>
        <div className="racira-page-container pb-16">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sub.games
              .map((gameName) => ({ name: gameName, slug: slugify(gameName) }))
              .map(({ name: gameName, slug: gameSlug }, idx) => {
              const isLive = GAME_LIVE_SLUGS.includes(gameSlug);
              const cardBody = (
                <>
                  {!isLive && (
                    <span className="absolute right-3 top-3 rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Soon
                    </span>
                  )}
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Gamepad2 className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground leading-snug">{gameName}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{sub.name}</p>
                </>
              );
              return isLive ? (
                <Link key={gameSlug + idx} href={`/games/${gameSlug}`} className="tool-card group hover:-translate-y-[3px]">
                  {cardBody}
                </Link>
              ) : (
                <div key={gameSlug + idx} className="tool-card group hover:-translate-y-[3px] relative cursor-default">
                  {cardBody}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

function GameView({ game }: { game: typeof allGames[0] }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1">
        <ToolPageHeader
          breadcrumbItems={[
            { label: "Home", href: "/" },
            { label: "Games", href: "/games" },
            { label: game.categoryName, href: `/games/${game.categorySlug}` },
            { label: game.subcategoryName, href: `/games/${game.subcategorySlug}` },
            { label: game.name, href: null },
          ]}
          title={game.name}
        />
        <div className="racira-page-container pb-16 flex justify-center">
          <GameRenderer slug={game.slug} />
        </div>
      </main>
    </div>
  );
}

export default async function PolymorphicPage({ params }: PageProps) {
  const { slug } = await params;
  const match = findBySlug(slug);
  if (match?.type === "category") return <CategoryView cat={match.cat} />;
  if (match?.type === "subcategory") return <SubcategoryView sub={match.sub} categoryName={match.sub.categoryName} categorySlug={match.sub.categorySlug} />;
  if (match?.type === "tool" && GAME_LIVE_SLUGS.includes(match.game.slug)) return <GameView game={match.game} />;
  // Non-live game slugs (and unknown routes) 404 — no coming-soon game pages.
  notFound();
}
