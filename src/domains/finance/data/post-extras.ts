import type { ArticleSourceLink, RelatedToolLink } from "@/types/finance/db";

export interface PostEditorialExtras {
  hero_alt?: string;
  hero_caption?: string;
  hero_credit?: string;
  key_points?: string[];
  related_tools?: RelatedToolLink[];
  sources?: ArticleSourceLink[];
}

/**
 * Optional per-slug editorial metadata fields not yet stored as dedicated
 * columns in Supabase. Empty/undefined fields render nothing in the UI.
 */
export const POST_EXTRAS: Record<string, PostEditorialExtras> = {
  "the-origins-of-finance": {
    hero_alt:
      "Desk with a clay tablet, antique ledger, quill and inkwell beside a laptop showing a stock chart and a tablet with a world map.",
  },
};
