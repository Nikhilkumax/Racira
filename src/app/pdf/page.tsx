import type { Metadata } from "next";
import Index from "@/domains/pdf/tools/Index";
import { PDF_SITE } from "@/domains/pdf/site";

export const metadata: Metadata = {
  title: PDF_SITE.title,
  description: "Free browser-based PDF tools — split pages, convert PDFs, and edit documents privately with no signup.",
  alternates: {
    canonical: "/pdf",
  },
};

export default function Page() {
  return <Index />;
}
