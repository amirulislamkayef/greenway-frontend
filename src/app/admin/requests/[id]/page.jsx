"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserCheck, XCircle, UserCog } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { Badge, Skeleton, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/shared/ui-bits";
import { StatusTimeline, CategoryTable, RecyclingSummary, InfoGrid } from "@/components/shared/RequestBits";
import { toast } from "@/components/ui/toast";

export default function AdminRequestDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [r, setR] = useState(null);
  const [operators, setOperators] = useState([]);
  const [assignId, setAssignId] = useState("");
  const [reassignId, setReassignId] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try { setR(await api.get(`/api/requests/${id}`)); } catch (e) { toast.add({ type: "error", title: "Load failed", description: e.message }); }
  }
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async API load
    load();
    api.get("/api/users?role=operator").then((list) => setOperators(list.filter(o => o.isActive !== false))).catch(() => {});
  }, [id]); // eslint-disable-line

  async function act(path, body, title) {
    setBusy(true);
    try { await api.post(path, body); toast.add({ title }); load(); }
    catch (e) { toast.add({ type: "error", title: "Action failed", description: e.message }); }
    setBusy(false);
  }

  if (!r) return <Skeleton rows={5} />;
  const canAssign = r.requestStatus === "REQUESTED";
  const canReassign = ["APPROVED", "SCHEDULED"].includes(r.requestStatus);
  const canReject = ["REQUESTED", "APPROVED"].includes(r.requestStatus);
  const canCancel = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.requestStatus);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-[#14532D]">{r.requestNumber}</h1><p className="text-sm text-gray-500">Created {formatDate(r.createdAt)}</p></div>
        <div className="flex gap-2"><Badge value={r.requestStatus} /><Badge value={r.paymentStatus} /></div>
      </div>
      <StatusTimeline status={r.requestStatus} />
      {r.rejectionReason && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Rejection reason: {r.rejectionReason}</p>}
      <CategoryTable request={r} />
      <InfoGrid items={[
        ["Customer", `${r.customerName} (${r.customerEmail})`],
        ["Pickup address", r.pickupAddress],
        ["Service area", r.areaName],
        ["Preferred pickup", `${r.preferredPickupDate ? formatDate(r.preferredPickupDate) : "-"} ${r.preferredTimeSlot || ""}`],
        ["Confirmed pickup", r.confirmedPickupDate ? `${formatDate(r.confirmedPickupDate)} ${r.confirmedTimeSlot || ""}` : "-"],
        ["Assigned operator", r.assignedOperatorName || "Unassigned"],
        ["Instructions", r.additionalInstructions || "-"],
        ["Estimated fee", formatMoney(r.estimatedTotalFee)],
        ["Final fee", r.finalCollectionFee != null ? formatMoney(r.finalCollectionFee) : "-"],
        ["Collection", r.collectionDate ? `${formatDate(r.collectionDate)} — ${r.collectionNotes || ""}` : "-"],
      ]} />
      <RecyclingSummary requestId={r._id} />

      {operators.length === 0 && (canAssign || canReassign) && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">No active operators available. Create an operator first in Manage Operators.</p>}

      {canAssign && (
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="flex items-center gap-2 font-bold text-[#14532D]"><UserCheck className="size-5" /> Approve &amp; assign operator</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <select className={`${inputCls} max-w-sm`} value={assignId} onChange={(e) => setAssignId(e.target.value)}>
              <option value="">Select operator</option>
              {operators.map(o => <option key={o.id} value={o.id}>{o.name} — {o.email}</option>)}
            </select>
            <button disabled={busy || !assignId} onClick={() => act(`/api/requests/${r._id}/approve`, { operatorId: assignId }, "Request approved")} className={btnPrimary}>Approve &amp; assign</button>
          </div>
        </div>
      )}

      {canReassign && (
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="flex items-center gap-2 font-bold text-[#14532D]"><UserCog className="size-5" /> Reassign operator</h2>
          <p className="mt-1 text-sm text-gray-500">Reassigning returns the request to APPROVED so the new operator can re-confirm the pickup schedule.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <select className={`${inputCls} max-w-sm`} value={reassignId} onChange={(e) => setReassignId(e.target.value)}>
              <option value="">Select operator</option>
              {operators.filter(o => o.id !== r.assignedOperatorId).map(o => <option key={o.id} value={o.id}>{o.name} — {o.email}</option>)}
            </select>
            <button disabled={busy || !reassignId} onClick={() => act(`/api/requests/${r._id}/reassign`, { operatorId: reassignId }, "Operator reassigned")} className={btnPrimary}>Reassign</button>
          </div>
        </div>
      )}

      {(canReject || canCancel) && (
        <div className="rounded-2xl border border-red-100 bg-white p-5">
          <h2 className="flex items-center gap-2 font-bold text-red-700"><XCircle className="size-5" /> Reject or cancel</h2>
          {canReject && <div className="mt-3"><label className={labelCls}>Rejection reason</label><input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Outside service coverage" /></div>}
          <div className="mt-3 flex flex-wrap gap-2">
            {canReject && <button disabled={busy} onClick={() => act(`/api/requests/${r._id}/reject`, { reason }, "Request rejected")} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">Reject request</button>}
            {canCancel && <button disabled={busy} onClick={() => { if (confirm("Cancel this request?")) act(`/api/requests/${r._id}/cancel`, {}, "Request cancelled"); }} className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100">Cancel request</button>}
          </div>
        </div>
      )}
      <button onClick={() => router.push("/admin/requests")} className={btnGhost}>Back to all requests</button>
    </div>
  );
}
