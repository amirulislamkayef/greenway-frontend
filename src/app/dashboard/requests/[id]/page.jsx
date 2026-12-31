"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, XCircle } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { Badge, Skeleton, btnPrimary, btnGhost } from "@/components/shared/ui-bits";
import { StatusTimeline, CategoryTable, RecyclingSummary, InfoGrid } from "@/components/shared/RequestBits";
import { toast } from "@/components/ui/toast";

export default function CustomerRequestDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [r, setR] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [paying, setPaying] = useState(false);

  async function load() {
    setLoadError("");
    try {
      const data = await api.get(`/api/requests/${id}`);
      if (!data) throw new Error("Request not found.");
      setR(data);
    } catch (e) {
      setLoadError(e.message || "Failed to load request.");
      toast.add({ type: "error", title: "Load failed", description: e.message });
    }
  }
  useEffect(() => { load(); }, [id]); // eslint-disable-line

  async function pay() {
    if (!r?._id) return;
    setPaying(true);
    try { const d = await api.post("/api/payments/create-session", { requestId: r._id }); window.location.href = d.url; }
    catch (e) { toast.add({ type: "error", title: "Payment failed", description: e.message }); setPaying(false); }
  }
  async function cancel() {
    if (!r?._id || !confirm(`Cancel request ${r.requestNumber}?`)) return;
    try { await api.post(`/api/requests/${r._id}/cancel`, {}); toast.add({ title: "Request cancelled" }); load(); }
    catch (e) { toast.add({ type: "error", title: "Cancel failed", description: e.message }); }
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-6 text-center">
        <p className="font-semibold text-red-600">{loadError}</p>
        <button onClick={() => router.push("/dashboard/requests")} className={`${btnGhost} mt-4`}>Back to requests</button>
      </div>
    );
  }
  if (!r) return <Skeleton rows={5} />;
  const cancellable = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.requestStatus);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#14532D]">{r.requestNumber}</h1>
          <p className="text-sm text-gray-500">Created {formatDate(r.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Badge value={r.requestStatus} /><Badge value={r.paymentStatus} />
        </div>
      </div>
      <StatusTimeline status={r.requestStatus} />
      {r.rejectionReason && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Rejection reason: {r.rejectionReason}</p>}
      <CategoryTable request={r} />
      <div className="grid gap-4 lg:grid-cols-2">
        <InfoGrid items={[
          ["Pickup address", r.pickupAddress],
          ["Service area", r.areaName],
          ["Preferred pickup", `${r.preferredPickupDate ? formatDate(r.preferredPickupDate) : "-"} ${r.preferredTimeSlot || ""}`],
          ["Confirmed pickup", r.confirmedPickupDate ? `${formatDate(r.confirmedPickupDate)} ${r.confirmedTimeSlot || ""}` : "Awaiting operator confirmation"],
          ["Assigned operator", r.assignedOperatorName || "Not assigned yet"],
          ["Instructions", r.additionalInstructions],
          ["Estimated fee", formatMoney(r.estimatedTotalFee)],
          ["Final collection fee", r.finalCollectionFee != null ? formatMoney(r.finalCollectionFee) : "Calculated after collection"],
          ["Collection date", r.collectionDate ? formatDate(r.collectionDate) : "-"],
          ["Collection notes", r.collectionNotes],
        ]} />
        {r.collectionProofImage && <div className="rounded-2xl border border-green-100 bg-white p-5"><h3 className="font-bold text-[#14532D]">Collection proof</h3><img src={r.collectionProofImage} alt="Collection proof" className="mt-3 max-h-64 w-full rounded-xl object-cover" /></div>}
      </div>
      <RecyclingSummary requestId={r._id} />
      <div className="flex flex-wrap gap-3">
        {r.requestStatus === "AWAITING_PAYMENT" && <button onClick={pay} disabled={paying} className={`${btnPrimary} inline-flex items-center gap-2`}><CreditCard className="size-4" /> {paying ? "Redirecting to Stripe..." : `Pay ${formatMoney(r.finalCollectionFee)} now`}</button>}
        {cancellable && <button onClick={cancel} className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"><XCircle className="size-4" /> Cancel request</button>}
        <button onClick={() => router.push("/dashboard/requests")} className={btnGhost}>Back to requests</button>
      </div>
    </div>
  );
}
