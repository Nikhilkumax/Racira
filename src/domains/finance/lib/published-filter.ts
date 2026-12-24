interface PublishedNowFilterable {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  in: (col: string, vals: readonly string[]) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  not: (col: string, op: string, val: null) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  lte: (col: string, val: string) => any;
}

/**
 * Shared "published-now" query filter for public Finance reads.
 * Matches the live RLS policy: status in ('published', 'scheduled')
 * and published_at is not null and <= now().
 */
export function applyPublishedNowFilter<T>(query: T): T {
  return (query as unknown as PublishedNowFilterable)
    .in("status", ["published", "scheduled"])
    .not("published_at", "is", null)
    .lte("published_at", new Date().toISOString()) as T;
}
