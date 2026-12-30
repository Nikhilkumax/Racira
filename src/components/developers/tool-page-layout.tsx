import "server-only";
import { categorySlug, findTool, type Tool } from "@/domains/developers/registry";
import { RelatedDeveloperTools } from "./related-tools.server";
import { ToolPageLayoutClient } from "./tool-page-layout.client";

export function ToolPageLayout({ tool, categoryName, relatedTools }: { tool: Tool; categoryName: string; relatedTools: Tool[] }) {
  const realTool = findTool(categorySlug(tool.category), tool.slug)?.tool || tool;
  const related = relatedTools.map(item => findTool(categorySlug(item.category), item.slug)?.tool || item);
  const Icon = realTool.icon;
  return <ToolPageLayoutClient
    tool={{ name: realTool.name, description: realTool.description, icon: <Icon className="h-6 w-6" /> }}
    categoryName={categoryName}
    relatedTools={<RelatedDeveloperTools tools={related} categoryName={categoryName} />}
  />;
}
