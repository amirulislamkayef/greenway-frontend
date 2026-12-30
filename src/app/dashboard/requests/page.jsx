import { Suspense } from "react";
import RequestList from "@/components/shared/RequestList";
export default function MyRequestsPage() {
  return <Suspense><RequestList title="My collection requests" detailBase="/dashboard/requests" emptyHref="/dashboard/request-pickup" emptyLabel="Request a pickup" /></Suspense>;
}
