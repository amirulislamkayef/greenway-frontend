"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Recycle, CheckCircle2 } from "lucide-react";
import { api, formatDate } from "@/lib/api";
import { Skeleton, EmptyState, btnPrimary, inputCls, labelCls } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState(null);
  const [centers, setCenters] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [records, setRecords] = useState({});
  const [centerId, setCenterId] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/api/requests?status=PAID&pageSize=50").then((d) => setRequests(d.items)).catch(() => setRequests([]));
    api.get("/api/centers/public").then(setCenters).catch(() => {});
  }, []);

  const selected = (requests || []).find(r => String(r._id) === selectedId);

  useEffect(() => {
    if (!selected) return;
    const init = {};
    selected.categories.forEach(c => { init[c.categoryId] = { actual: c.actualWeight ?? "", rec: "", non: "" }; });
    // Prefill with any existing records
    api.get(`/api/recycling?requestId=${selected._id}`).then((list) => {
      list.forEach(rec => { if (init[rec.categoryId]) init[rec.categoryId] = { actual: rec.actualCollectedWeight, rec: rec.recyclableWeight, non: rec.nonRecyclableWeight }; });
      setRecords(init);
    }).catch(() => setRecords(init));
  }, [selectedId]); // eslint-disable-line

  async function save() {
    if (!selected) return;
    const payload = selected.categories.map(c => {
      const v = records[c.categoryId] || {};
      return { categoryId: c.categoryId, actualCollectedWeight: Number(v.actual), recyclableWeight: Number(v.rec), nonRecyclableWeight: Number(v.non), processingStatus: "PROCESSED" };
    });
    for (const p of payload) {
      if (Math.abs(p.recyclableWeight + p.nonRecyclableWeight - p.actualCollectedWeight) > 0.001) {
        toast.add({ type: "error", title: "Weights do not balance", description: "Recyclable + non-recyclable must equal actual collected weight for every category." });
        return;
      }
    }
    setBusy(true);
    try {
      await api.post("/api/recycling", { requestId: selected._id, recyclingCenterId: centerId || undefined, processingNotes: notes, records: payload });
      toast.add({ title: "Recycling recorded", description: "You can now mark this request completed." });
    } catch (e) { toast.add({ type: "error", title: "Save failed", description: e.message }); }
    setBusy(false);
  }

  async function complete() {
    setBusy(true);
    try { await api.post(`/api/requests/${selected._id}/complete`, {}); toast.add({ title: "Request completed" }); setRequests((rs) => rs.filter(r => String(r._id) !== selectedId)); setSelectedId(""); }
    catch (e) { toast.add({ type: "error", title: "Cannot complete yet", description: e.message }); }
    setBusy(false);
  }

  if (!requests) return <Skeleton rows={4} />;
  return (
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-[#14532D]"><Recycle className="size-7" /> Waste sorting &amp; recycling</h1>
      <p className="mt-1 text-sm text-gray-500">Available after customer payment. Record recyclable vs non-recyclable weights per category, then mark the request completed.</p>
      {requests.length === 0 ? <div className="mt-5"><EmptyState title="No paid requests awaiting recycling" description="Paid collections waiting for sorting will appear here." /></div> : (
        <div className="mt-5 space-y-5">
          <div className="rounded-2xl border border-green-100 bg-white p-5">
            <label className={labelCls}>Paid request to process</label>
            <select className={inputCls} value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              <option value="">Select a paid request</option>
              {requests.map((r) => <option key={r._id} value={r._id}>{r.requestNumber} — {r.customerName} ({formatDate(r.collectionDate || r.createdAt)})</option>)}
            </select>
          </div>
          {selected && (
            <div className="rounded-2xl border border-green-100 bg-white p-5">
              <h2 className="font-bold text-[#14532D]">Processing {selected.requestNumber}</h2>
              <div className="mt-4 space-y-4">
                {selected.categories.map((c) => (
                  <div key={c.categoryId} className="rounded-xl bg-[#F8FAF7] p-4">
                    <p className="font-semibold text-[#14532D]">{c.categoryName}</p>
                    <div className="mt-2 grid gap-3 sm:grid-cols-3">
                      <div><label className={labelCls}>Actual collected (kg)</label><input type="number" step="0.1" min="0" className={inputCls} value={records[c.categoryId]?.actual ?? ""} onChange={(e) => setRecords((s) => ({ ...s, [c.categoryId]: { ...s[c.categoryId], actual: e.target.value } }))} /></div>
                      <div><label className={labelCls}>Recyclable (kg)</label><input type="number" step="0.1" min="0" className={inputCls} value={records[c.categoryId]?.rec ?? ""} onChange={(e) => setRecords((s) => ({ ...s, [c.categoryId]: { ...s[c.categoryId], rec: e.target.value } }))} /></div>
                      <div><label className={labelCls}>Non-recyclable (kg)</label><input type="number" step="0.1" min="0" className={inputCls} value={records[c.categoryId]?.non ?? ""} onChange={(e) => setRecords((s) => ({ ...s, [c.categoryId]: { ...s[c.categoryId], non: e.target.value } }))} /></div>
                    </div>
                    {records[c.categoryId]?.actual !== "" && records[c.categoryId] && (
                      <p className="mt-1 text-xs text-gray-500">Remaining to allocate: {Math.max(0, (Number(records[c.categoryId].actual) || 0) - (Number(records[c.categoryId].rec) || 0) - (Number(records[c.categoryId].non) || 0)).toFixed(1)} kg</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label className={labelCls}>Recycling center (optional)</label>
                  <select className={inputCls} value={centerId} onChange={(e) => setCenterId(e.target.value)}><option value="">None selected</option>{centers.map(c => <option key={c._id} value={c._id}>{c.centerName} — {c.location}</option>)}</select></div>
                <div><label className={labelCls}>Processing notes</label><input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Sorting notes..." /></div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={save} disabled={busy} className={btnPrimary}>{busy ? "Saving..." : "Save recycling records"}</button>
                <button onClick={complete} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803D] disabled:opacity-50"><CheckCircle2 className="size-4" /> Mark request completed</button>
                <Link href={`/operator/requests/${selected._id}`} className="rounded-lg border border-green-200 px-4 py-2 text-sm font-medium hover:bg-[#DCFCE7]">Open request</Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
