export const instant = false;
import { Suspense } from "react";
import DashboardShell from "@/components/shared/DashboardShell";
export default function AdminLayout({ children }) {
  return <Suspense fallback={null}><DashboardShell expectedRole="admin">{children}</DashboardShell></Suspense>;
}
