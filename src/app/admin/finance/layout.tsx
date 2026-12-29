import { Metadata, Viewport } from "next";
import "@/domains/finance/finance-theme.css";
import { QueryProvider } from "@/domains/finance/blog/query-provider";

export const viewport: Viewport = { themeColor: "#059669" };

export const metadata: Metadata = {
  title: "Admin — Racira Finance",
  robots: "noindex,nofollow",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="theme-finance min-h-screen bg-background text-foreground">
      <QueryProvider>{children}</QueryProvider>
    </div>
  );
}
