import { Metadata } from "next";
import { ROOT_SITE } from "@/lib/site-identity";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import Features from "@/components/Features";
import { ADSENSE_CLIENT } from "@/lib/advertising/google-consent";

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_ADSENSE_VERIFY === "meta" ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
  title: ROOT_SITE.title,
  description:
    "A unified platform for the everyday tools you actually use — calculators, PDF, developer, audio, and AI tools. Fast, private, and built for the browser.",
  alternates: {
    canonical: "https://racira.com",
  },
  openGraph: {
    title: ROOT_SITE.title,
    description:
      "A unified platform for calculators, PDF, developer, audio, and AI tools. Fast, private, and built for the browser.",
    url: "https://racira.com",
    siteName: "Racira",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: ROOT_SITE.title,
    description:
      "A unified platform for calculators, PDF, developer, audio, and AI tools. Fast, private, and built for the browser.",
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Features />
    </>
  );
}
