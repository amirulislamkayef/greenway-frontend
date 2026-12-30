import Link from "next/link";
import { XCircle } from "lucide-react";
export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <XCircle className="mx-auto size-12 text-red-500" />
      <h1 className="mt-4 text-2xl font-bold text-[#14532D]">Payment cancelled</h1>
      <p className="mt-2 text-gray-600">Your payment was not completed. Your request remains unpaid and you can retry payment any time from the request details.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/dashboard/requests" className="rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">Retry payment</Link>
        <Link href="/dashboard" className="rounded-xl border border-green-200 bg-white px-5 py-3 font-semibold text-[#14532D]">Dashboard</Link>
      </div>
    </div>
  );
}
