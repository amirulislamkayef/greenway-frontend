"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Truck, Check } from "lucide-react";
import { api, uploadImage, formatMoney, formatDate, TIME_SLOTS } from "@/lib/api";
import { Badge, Skeleton, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/shared/ui-bits";
import { StatusTimeline, CategoryTable, RecyclingSummary, InfoGrid } from "@/components/shared/RequestBits";
import { toast } from "@/components/ui/toast";

export default function OperatorRequestDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [r, setR] = useState(null);
  const [schedule, setSchedule] = useState({ date: "", slot: TIME_SLOTS[0] });
  const [actual, setActual] = useState({});
  const [collectForm, setCollectForm] = useState({ notes: "", proof: "", date: new Date().toISOString().slice(0, 10) });
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const doc = await api.get(`/api/requests/${id}`);
      setR(doc);
      const init = {};
      doc.categories.forEach(c => { init[c.categoryId] = c.actualWeight ?? c.estimatedWeight ?? ""; });
      setActual(init);
      if (doc.preferredPickupDate) setSchedule((s) => ({ ...s, date: new Date(doc.preferredPickupDate).toISOString().slice(0, 10) }));
      if (doc.preferredTimeSlot) setSchedule((s) => ({ ...s, slot: doc.preferredTimeSlot }));
    } catch (e) { toast.add({ type: "error", title: "Load failed", description: e.message }); }
  }
  useEffect(() => { load(); }, [id]); // eslint-disable-line

  async function saveSchedule(e) {
    e.preventDefault(); setBusy(true);
    try { await api.post(`/api/requests/${r._id}/schedule`, { confirmedPickupDate: schedule.date, confirmedTimeSlot: schedule.slot }); toast.add({ title: "Pickup scheduled", description: "Customer has been notified." }); load(); }
    catch (err) { toast.add({ type: "error", title: "Scheduling failed", description: err.message }); }
    setBusy(false);
  }
  async function onProof(file) {
    if (!file) return;
    try { const d = await uploadImage(file); setCollectForm((f) => ({ ...f, proof: d.url })); toast.add({ title: "Proof image uploaded" }); }
    catch (e) { toast.add({ type: "error", title: "Upload failed", description: e.message }); }
  }
  async function recordCollection(e) {
    e.preventDefault();
    const weights = r.categories.map(c => ({ categoryId: c.categoryId, actualWeight: Number(actual[c.categoryId]) }));
    if (weights.some(w => !(w.actualWeight >= 0))) { toast.add({ type: "error", title: "Enter actual weights for every category" }); return; }
    setBusy(true);
    try {
      const doc = await api.post(`/api/requests/${r._id}/collect`, { actualWeights: weights, collectionNotes: collectForm.notes, collectionProofImage: collectForm.proof, collectionDate: collectForm.date });
      toast.add({ title: "Waste collected", description: `Final fee calculated: ${formatMoney(doc.finalCollectionFee)}` });
      load();
    } catch (err) { toast.add({ type: "error", title: "Collection failed", description: err.message }); }
    setBusy(false);
  }

  if (!r) return <Skeleton rows={5} />;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-[#14532D]">{r.requestNumber}</h1><p className="text-sm text-gray-500">{r.customerName} · {r.pickupAddress}</p></div>
        <div className="flex gap-2"><Badge value={r.requestStatus} /><Badge value={r.paymentStatus} /></div>
      </div>
      <StatusTimeline status={r.requestStatus} />
      <CategoryTable request={r} />
      <div className="grid gap-4 lg:grid-cols-2">
        <InfoGrid items={[
          ["Customer", `${r.customerName} (${r.customerEmail})`],
          ["Pickup address", r.pickupAddress],
          ["Service area", r.areaName],
          ["Preferred pickup", `${r.preferredPickupDate ? formatDate(r.preferredPickupDate) : "-"} ${r.preferredTimeSlot || ""}`],
          ["Confirmed pickup", r.confirmedPickupDate ? `${formatDate(r.confirmedPickupDate)} ${r.confirmedTimeSlot || ""}` : "-"],
          ["Customer instructions", r.additionalInstructions || "-"],
          ["Estimated fee", formatMoney(r.estimatedTotalFee)],
          ["Final fee", r.finalCollectionFee != null ? formatMoney(r.finalCollectionFee) : "-"],
        ]} />
        <RecyclingSummary requestId={r._id} />
      </div>

      {r.requestStatus === "APPROVED" && (
        <form onSubmit={saveSchedule} className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="flex items-center gap-2 font-bold text-[#14532D]"><CalendarCheck className="size-5" /> Confirm pickup schedule</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Pickup date *</label><input type="date" required className={inputCls} value={schedule.date} onChange={(e) => setSchedule({ ...schedule, date: e.target.value })} /></div>
            <div><label className={labelCls}>Time slot</label><select className={inputCls} value={schedule.slot} onChange={(e) => setSchedule({ ...schedule, slot: e.target.value })}>{TIME_SLOTS.map(t => <option key={t}>{t}</option>)}</select></div>
          </div>
          <button disabled={busy} className={`${btnPrimary} mt-4`}>{busy ? "Saving..." : "Save schedule"}</button>
        </form>
      )}

      {r.requestStatus === "SCHEDULED" && (
        <form onSubmit={recordCollection} className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="flex items-center gap-2 font-bold text-[#14532D]"><Truck className="size-5" /> Record waste collection</h2>
          <p className="mt-1 text-sm text-gray-500">Enter actual collected weight per category. The final fee is calculated automatically from saved category prices - you cannot set prices or fees manually.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {r.categories.map((c) => (
              <div key={c.categoryId}><label className={labelCls}>{c.categoryName} — actual weight (kg) *</label>
                <input type="number" min="0" step="0.1" required className={inputCls} value={actual[c.categoryId] ?? ""} onChange={(e) => setActual({ ...actual, [c.categoryId]: e.target.value })} placeholder={`Estimated ${c.estimatedWeight} kg`} /></div>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Collection date</label><input type="date" className={inputCls} value={collectForm.date} onChange={(e) => setCollectForm({ ...collectForm, date: e.target.value })} /></div>
            <div><label className={labelCls}>Collection proof image (optional)</label>
              {collectForm.proof ? <p className="flex items-center gap-2 text-sm text-[#15803D]"><Check className="size-4" /> Uploaded</p> : <input type="file" accept="image/*" className="text-sm" onChange={(e) => onProof(e.target.files?.[0])} />}</div>
          </div>
          <div className="mt-4"><label className={labelCls}>Collection notes</label><textarea rows={2} className={inputCls} value={collectForm.notes} onChange={(e) => setCollectForm({ ...collectForm, notes: e.target.value })} placeholder="Condition of waste, access notes..." /></div>
          <button disabled={busy} className={`${btnPrimary} mt-4`}>{busy ? "Recording..." : "Record collection & calculate final fee"}</button>
        </form>
      )}

      {r.requestStatus === "AWAITING_PAYMENT" && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">Waste collected. Final fee <strong>{formatMoney(r.finalCollectionFee)}</strong> is awaiting customer payment. Recycling becomes available after payment.</p>}
      <button onClick={() => router.push("/operator/requests")} className={btnGhost}>Back to assigned requests</button>
    </div>
  );
}
