import type { Metadata } from "next";
import SeoIndexClient from "./SeoIndexClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "/seo",
  },
};

export default function SeoIndexPage() {
  return <SeoIndexClient />;
}
