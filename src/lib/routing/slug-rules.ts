/** Fixed routes must win over database-backed slugs. */
export const ARTICLE_RESERVED_SLUGS = [
  "admin", "blog", "topics", "news", "authors", "quote",
  "about", "contact", "privacy", "terms", "disclaimer", "editorial-standards",
  "category", "tag",
] as const;

export const ROOT_RESERVED_SLUGS = [
  "admin", "about", "contact", "privacy", "privacy-policy", "terms",
  "terms-of-service", "disclaimer", "ai-tools", "api", "sitemaps",
] as const;
