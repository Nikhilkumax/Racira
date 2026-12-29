import { listCategoriesAdmin } from "@/domains/finance/data/taxonomy";
import { CategoriesClient } from "./categories-client";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const { data, error } = await listCategoriesAdmin();
  return <CategoriesClient initialCategories={data} loadError={error} />;
}
