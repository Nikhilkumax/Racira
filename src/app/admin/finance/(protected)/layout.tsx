import { redirect } from "next/navigation";
import { requireAdmin } from "@/domains/finance/data/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedFinanceAdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/finance/login");
  }
  return children;
}
