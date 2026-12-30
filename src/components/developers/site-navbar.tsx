import "server-only";
import Link from "next/link";
import { publicTools, categories } from "@/domains/developers/registry";
import { SiteNavbarClient } from "./site-navbar.client";

export function SiteNavbar() {
  return <SiteNavbarClient menu={<>
{categories.map((cat) => (
                  <div key={cat} className="mb-4 last:mb-0">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                      {cat}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {publicTools
                        .filter((t) => t.category === cat)
                        .map((tool) => {
                          const Icon = tool.icon;
                          return (
                            <Link
                              key={tool.slug}
                              href={`/developers/${tool.slug}`}
                              
                              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground hover:bg-accent transition-colors"
                            >
                              <Icon className="h-4 w-4 text-primary" />
                              <span className="truncate">{tool.name}</span>
                            </Link>
                          );
                        })}
                    </div>
                  </div>
                ))}
  </>} />;
}
