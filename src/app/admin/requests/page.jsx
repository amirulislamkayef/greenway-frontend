import { Suspense } from "react";
import RequestList from "@/components/shared/RequestList";
export default function AdminRequestsPage() {
  return <Suspense><RequestList title="Collection requests" detailBase="/admin/requests" showCustomer showOperator /></Suspense>;
}
