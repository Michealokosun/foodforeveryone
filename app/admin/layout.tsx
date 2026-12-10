import type { ReactNode } from "react";
import { AdminSidebar } from "./sidebar";
import { requireRoles } from "@/lib/auth-guard";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRoles(["admin"]);

  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-shell__main">{children}</div>
    </div>
  );
}
