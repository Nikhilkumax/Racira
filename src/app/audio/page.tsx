import Header from "@/components/Header";
import AudioClientGrid from "@/domains/audio/components/ClientGrid";
import { categories } from "@/domains/audio/registry";
import { onlyLive } from "@/lib/tools/liveToolFilters";
import { AUDIO_SITE } from "@/domains/audio/site";
import { copyrightLine } from "@/lib/site-identity";
import { SearchAudio } from "./SearchAudio";

// Live/discoverable count only — "soon" registry entries are excluded.
const LIVE_AUDIO_COUNT = onlyLive(categories.flatMap(c => c.tools)).length;

export const metadata = {
  title: `${AUDIO_SITE.copyrightName} — Free Online Audio & Podcast Tools`,
  description: `${LIVE_AUDIO_COUNT} free tools to convert, edit, analyze and master audio. Designed for podcasters and audio engineers. Runs entirely in your browser.`,
  alternates: {
    canonical: "/audio",
  },
  openGraph: {
    title: `${AUDIO_SITE.copyrightName} — Free Online Audio & Podcast Tools`,
    description: `${LIVE_AUDIO_COUNT} free tools to convert, edit, analyze and master audio. No signup required.`,
  },
  twitter: {
    card: "summary",
    title: `${AUDIO_SITE.copyrightName} — Free Online Audio & Podcast Tools`,
  },
};

export default function AudioPage() {
  const totalCount = LIVE_AUDIO_COUNT;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header mode="category" categoryName="Audio" />

      <main className="flex-1">
        <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
          <div className="racira-page-container text-center">
            <h1 className="text-3xl sm:text-[42px] font-extrabold mb-3 leading-tight">
              {totalCount} Free Audio Tools —{" "}
              <span className="hero-gradient-text">Convert, Edit & Master</span>
            </h1>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto mb-6">
              Essential utilities to convert formats, tune instruments, analyze spectrums, and master podcasts instantly. No signup required.
            </p>
            <SearchAudio />
          </div>
        </section>

        <AudioClientGrid />
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        {copyrightLine(AUDIO_SITE)} {AUDIO_SITE.copyrightName} — {totalCount} free audio tools. Runs entirely in your browser.
      </footer>
    </div>
  );
}
