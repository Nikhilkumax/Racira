import { listTagsAdmin } from "@/domains/finance/data/taxonomy";
import { TagsClient } from "./tags-client";

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const { data, error } = await listTagsAdmin();
  return <TagsClient initialTags={data} loadError={error} />;
}
