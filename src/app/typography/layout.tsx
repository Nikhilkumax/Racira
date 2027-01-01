import type { Metadata } from "next";
import { LegalLinks } from "@/components/LegalLinks";
import { TYPOGRAPHY_SITE } from "@/domains/typography/site";
import { categories } from "@/domains/typography/registry";
import { onlyLive } from "@/lib/tools/liveToolFilters";

const TOTAL_FONT_TOOLS = onlyLive(categories.flatMap((c) => c.tools), "typography").length;

export const metadata: Metadata = {
  title: TYPOGRAPHY_SITE.title,
  description: `${TOTAL_FONT_TOOLS} free font tools: font previewer, pairing, type scales, glyphs, CSS and more. Fast, simple, free.`,
  authors: [{ name: "Racira" }],
  openGraph: {
    title: TYPOGRAPHY_SITE.title,
    description: `${TOTAL_FONT_TOOLS} free font tools in your browser.`,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: TYPOGRAPHY_SITE.title,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {children}
      <footer className="border-t border-border/60 py-8">
        <LegalLinks />
      </footer>
    </>
  );
}
