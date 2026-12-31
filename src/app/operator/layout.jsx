export const instant = false;
import { Suspense } from "react";
import DashboardShell from "@/components/shared/DashboardShell";
export default function OperatorLayout({ children }) {
  return <Suspense fallback={null}><DashboardShell expectedRole="operator">{children}</DashboardShell></Suspense>;
}
