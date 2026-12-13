import type { Metadata } from "next";
import Index from "@/domains/pdf/tools/Index";
import { PDF_SITE } from "@/domains/pdf/site";

export const metadata: Metadata = {
  title: PDF_SITE.title,
  description: "Free browser-based PDF tools — merge, split, compress, convert, and edit PDFs privately with no signup.",
  alternates: {
    canonical: "/pdf",
  },
};

export default function Page() {
  return <Index />;
}
