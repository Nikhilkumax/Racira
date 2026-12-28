import type { MetadataRoute } from "next";
import { LIVE_PDF_TOOLS } from "@/domains/pdf/registry/tools";

const BASE_URL = "https://racira.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: BASE_URL, lastModified, changeFrequency: "daily", priority: 1 },
    { url: `${BASE_URL}/pdf`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    ...LIVE_PDF_TOOLS.map(({ slug }) => ({
      url: `${BASE_URL}/pdf/${slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
