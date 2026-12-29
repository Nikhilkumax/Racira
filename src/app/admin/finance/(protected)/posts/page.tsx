import { listPostsAdmin } from "@/domains/finance/data/posts";
import { PostsTable } from "./posts-table";

export const dynamic = "force-dynamic";

export default async function PostsList() {
  const { data, error } = await listPostsAdmin();
  return <PostsTable initialPosts={data} loadError={error} />;
}
