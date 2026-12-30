import "server-only";

import type { Tool } from "@/domains/developers/registry";
import { ToolCard } from "@/components/developers/tool-card";

/** Preserve the shell's existing cards while keeping catalog data on the server. */
export function RelatedDeveloperTools({ tools, categoryName }: { tools: Tool[]; categoryName: string }) {
  if (!tools.length) return null;
  return (
    <section className="mt-12">
      <h2 className="text-lg font-bold mb-4">More in {categoryName}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {tools.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
      </div>
    </section>
  );
}
