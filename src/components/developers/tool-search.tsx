import "server-only";
import { publicTools, categories } from "@/domains/developers/registry";
import { ToolSearchClient } from "./tool-search.client";

export function ToolSearch() {
  const items = publicTools.map(({ name, slug, description, category, icon: Icon }) => ({
    name, slug, description, category, icon: <Icon className="h-4 w-4" />,
  }));
  return <ToolSearchClient publicTools={items} categories={categories} />;
}
