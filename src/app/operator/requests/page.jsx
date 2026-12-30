import { Suspense } from "react";
import RequestList from "@/components/shared/RequestList";
export default function OperatorRequestsPage() {
  return <Suspense><RequestList title="My assigned requests" detailBase="/operator/requests" showCustomer /></Suspense>;
}
