export const instant = false;
import { Suspense } from "react";
import DashboardShell from "@/components/shared/DashboardShell";
export default function CustomerLayout({ children }) {
  return <Suspense fallback={null}><DashboardShell expectedRole="customer">{children}</DashboardShell></Suspense>;
}
