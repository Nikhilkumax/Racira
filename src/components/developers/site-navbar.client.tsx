"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Moon, Sun, ChevronDown } from "lucide-react";

import { useTheme } from "@/hooks/developers/use-theme";

export function SiteNavbarClient({ menu }: { menu: ReactNode }) {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border"
      style={{ boxShadow: "var(--header-shadow)" }}
    >
      <div className="racira-page-container flex h-14 items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 font-bold text-xl tracking-tight">
          <span className="text-primary">Dev</span>
          <span className="text-foreground">Forge</span>
        </Link>

        <div className="flex items-center gap-1">
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-md transition-colors"
            >
              Tools
              <ChevronDown className="h-4 w-4" />
            </button>
            {open && (
              <div
                onClick={(event) => { if ((event.target as Element).closest("a")) setOpen(false); }}
                className="absolute right-0 top-full mt-2 w-[92vw] sm:w-[560px] max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-popover p-4 shadow-lg"
                style={{ boxShadow: "var(--card-shadow-hover)" }}
              >
                {menu}
              </div>
            )}
          </div>

          <button
            onClick={toggle}
            className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
