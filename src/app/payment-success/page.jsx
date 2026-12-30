"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "@/components/ui/toast";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const [state, setState] = useState(sessionId ? "verifying" : "error");
  const [message, setMessage] = useState(sessionId ? "" : "Missing payment session. If you paid, check your payment history.");
  useEffect(() => {
    if (!sessionId) return;
    api.post("/api/payments/verify", { sessionId })
      .then((d) => { setState("done"); setMessage(d.alreadyPaid ? "This payment was already verified." : "Payment verified successfully."); toast.add({ title: "Payment successful" }); })
      .catch((e) => { setState("error"); setMessage(e.message); });
  }, [params]);
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      {state === "verifying" && <><Loader2 className="mx-auto size-10 animate-spin text-[#15803D]" /><p className="mt-4 font-semibold text-[#14532D]">Verifying your payment with Stripe...</p></>}
      {state === "done" && <><CheckCircle2 className="mx-auto size-12 text-[#15803D]" /><h1 className="mt-4 text-2xl font-bold text-[#14532D]">Payment successful</h1><p className="mt-2 text-gray-600">{message}</p></>}
      {state === "error" && <><h1 className="text-2xl font-bold text-red-600">Payment verification issue</h1><p className="mt-2 text-gray-600">{message}</p></>}
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/dashboard/requests" className="rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">View my requests</Link>
        <Link href="/dashboard/payments" className="rounded-xl border border-green-200 bg-white px-5 py-3 font-semibold text-[#14532D]">Payment history</Link>
      </div>
    </div>
  );
}
export default function PaymentSuccessPage() { return <Suspense><SuccessInner /></Suspense>; }
