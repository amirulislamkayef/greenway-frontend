"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, ImagePlus } from "lucide-react";
import { api, uploadImage, formatMoney, TIME_SLOTS, formatDate } from "@/lib/api";
import { toast } from "@/components/ui/toast";
import { inputCls, labelCls, btnPrimary, btnGhost, Skeleton } from "@/components/shared/ui-bits";

export default function RequestPickupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState(null);
  const [areas, setAreas] = useState([]);
  const [selected, setSelected] = useState({}); // categoryId -> {weight, description, image}
  const [info, setInfo] = useState({ pickupAddress: "", areaId: "", preferredPickupDate: "", preferredTimeSlot: TIME_SLOTS[0], additionalInstructions: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    api.get("/api/categories/public").then(setCategories).catch((e) => toast.add({ type: "error", title: "Load failed", description: e.message }));
    api.get("/api/areas/public").then(setAreas).catch(() => {});
  }, []);

  const chosen = useMemo(() => Object.entries(selected).filter(([, v]) => Number(v.weight) > 0).map(([id, v]) => {
    const cat = (categories || []).find(c => String(c._id) === id);
    return cat ? { cat, weight: Number(v.weight), description: v.description, image: v.image } : null;
  }).filter(Boolean), [selected, categories]);

  const estimatedTotal = chosen.reduce((s, c) => s + c.weight * Number(c.cat.pricePerKg), 0);

  function toggle(cat) {
    setSelected((s) => {
      const copy = { ...s };
      if (copy[cat._id]) delete copy[cat._id]; else copy[cat._id] = { weight: "", description: "", image: "" };
      return copy;
    });
  }
  async function onImage(catId, file) {
    if (!file) return;
    try { const d = await uploadImage(file); setSelected((s) => ({ ...s, [catId]: { ...s[catId], image: d.url } })); toast.add({ title: "Waste image uploaded" }); }
    catch (e) { toast.add({ type: "error", title: "Upload failed", description: e.message }); }
  }

  async function submit() {
    setSubmitting(true);
    try {
      const payload = {
        categories: chosen.map(c => ({ categoryId: c.cat._id, categoryName: c.cat.name, estimatedWeight: c.weight, optionalDescription: c.description, wasteImage: c.image })),
        pickupAddress: info.pickupAddress, areaId: info.areaId,
        preferredPickupDate: info.preferredPickupDate || undefined,
        preferredTimeSlot: info.preferredTimeSlot, additionalInstructions: info.additionalInstructions,
      };
      const doc = await api.post("/api/requests", payload);
      setDone(doc);
      toast.add({ title: "Request submitted", description: doc.requestNumber });
    } catch (e) { toast.add({ type: "error", title: "Submission failed", description: e.message }); }
    setSubmitting(false);
  }

  if (!categories) return <Skeleton rows={5} />;
  if (done) return (
    <div className="mx-auto max-w-xl rounded-3xl border border-green-100 bg-white p-8 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D]"><Check className="size-7" /></span>
      <h1 className="mt-4 text-2xl font-bold text-[#14532D]">Request submitted</h1>
      <p className="mt-2 text-gray-600">Your request <strong>{done.requestNumber}</strong> is now with our admin team. Estimated fee: <strong>{formatMoney(done.estimatedTotalFee)}</strong>. We will notify you when an operator is assigned.</p>
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={() => router.push(`/dashboard/requests/${done._id}`)} className={btnPrimary}>View request</button>
        <button onClick={() => router.push("/dashboard/requests")} className={btnGhost}>All my requests</button>
      </div>
    </div>
  );

  const steps = ["Categories & weights", "Pickup information", "Review & submit"];
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Request waste collection</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {steps.map((s, i) => <span key={s} className={`rounded-full px-3 py-1.5 text-sm font-medium ${step === i + 1 ? "bg-[#15803D] text-white" : "bg-white border border-green-200 text-gray-600"}`}>{i + 1}. {s}</span>)}
      </div>

      {step === 1 && (
        <div className="mt-5 space-y-4">
          {categories.map((cat) => {
            const isSel = !!selected[cat._id];
            return (
              <div key={cat._id} className={`rounded-2xl border bg-white p-4 ${isSel ? "border-[#15803D]" : "border-green-100"}`}>
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={isSel} onChange={() => toggle(cat)} className="size-5 accent-[#15803D]" />
                  {cat.image && <img src={cat.image} alt="" className="size-12 rounded-lg object-cover" />}
                  <span className="flex-1"><span className="block font-semibold text-[#14532D]">{cat.name}</span><span className="text-xs text-gray-500">{cat.description}</span></span>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">{formatMoney(cat.pricePerKg)}/kg</span>
                </label>
                {isSel && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div><label className={labelCls}>Estimated weight (kg) *</label><input type="number" min="0" step="0.1" className={inputCls} value={selected[cat._id].weight} onChange={(e) => setSelected((s) => ({ ...s, [cat._id]: { ...s[cat._id], weight: e.target.value } }))} placeholder="e.g. 10" /></div>
                    <div><label className={labelCls}>Description (optional)</label><input className={inputCls} value={selected[cat._id].description} onChange={(e) => setSelected((s) => ({ ...s, [cat._id]: { ...s[cat._id], description: e.target.value } }))} placeholder="Bottles, dry and rinsed" /></div>
                    <div><label className={labelCls}>Waste image (optional)</label>
                      {selected[cat._id].image ? <p className="flex items-center gap-2 text-sm text-[#15803D]"><Check className="size-4" /> Image attached</p> : <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600"><ImagePlus className="size-4" /> Upload<input type="file" accept="image/*" className="hidden" onChange={(e) => onImage(cat._id, e.target.files?.[0])} /></label>}</div>
                  </div>
                )}
              </div>
            );
          })}
          <div className="flex items-center justify-between">
            <p className="font-semibold text-[#14532D]">Estimated fee: {formatMoney(estimatedTotal)}</p>
            <button className={btnPrimary} disabled={!chosen.length} onClick={() => setStep(2)}>Continue <ChevronRight className="ml-1 inline size-4" /></button>
          </div>
          {!chosen.length && <p className="text-sm text-gray-500">Select at least one category and enter its estimated weight.</p>}
        </div>
      )}

      {step === 2 && (
        <div className="mt-5 rounded-2xl border border-green-100 bg-white p-6">
          <div><label className={labelCls}>Pickup address *</label><textarea rows={2} className={inputCls} value={info.pickupAddress} onChange={(e) => setInfo({ ...info, pickupAddress: e.target.value })} placeholder="House / building, road, landmark" /></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Service area *</label>
              <select className={inputCls} value={info.areaId} onChange={(e) => setInfo({ ...info, areaId: e.target.value })}>
                <option value="">Select area</option>
                {areas.map((a) => <option key={a._id} value={a._id}>{a.areaName} — {a.city}</option>)}
              </select>{areas.length === 0 && <p className="mt-1 text-xs text-gray-400">No areas available yet.</p>}</div>
            <div><label className={labelCls}>Preferred pickup date</label><input type="date" className={inputCls} value={info.preferredPickupDate} onChange={(e) => setInfo({ ...info, preferredPickupDate: e.target.value })} /></div>
          </div>
          <div className="mt-4"><label className={labelCls}>Preferred time slot</label>
            <div className="flex flex-wrap gap-2">{TIME_SLOTS.map((t) => <button type="button" key={t} onClick={() => setInfo({ ...info, preferredTimeSlot: t })} className={`rounded-lg px-3 py-2 text-sm ${info.preferredTimeSlot === t ? "bg-[#15803D] text-white" : "border border-green-200 bg-white"}`}>{t}</button>)}</div></div>
          <div className="mt-4"><label className={labelCls}>Additional instructions</label><textarea rows={3} className={inputCls} value={info.additionalInstructions} onChange={(e) => setInfo({ ...info, additionalInstructions: e.target.value })} placeholder="Gate code,floor, contact notes..." /></div>
          <div className="mt-6 flex gap-3">
            <button className={btnGhost} onClick={() => setStep(1)}><ChevronLeft className="mr-1 inline size-4" /> Back</button>
            <button className={btnPrimary} disabled={!info.pickupAddress.trim() || !info.areaId} onClick={() => setStep(3)}>Review request</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="mt-5 rounded-2xl border border-green-100 bg-white p-6">
          <h2 className="font-bold text-[#14532D]">Review your request</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-gray-500"><tr><th className="py-2">Category</th><th>Est. weight</th><th>Rate</th><th>Estimated fee</th></tr></thead>
              <tbody>{chosen.map((c) => <tr key={c.cat._id} className="border-t border-green-50"><td className="py-2.5 font-medium">{c.cat.name}{c.description && <span className="block text-xs text-gray-400">{c.description}</span>}</td><td>{c.weight} kg</td><td>{formatMoney(c.cat.pricePerKg)}/kg</td><td>{formatMoney(c.weight * c.cat.pricePerKg)}</td></tr>)}</tbody>
            </table>
          </div>
          <dl className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-gray-400">Pickup address</dt><dd className="font-medium">{info.pickupAddress}</dd></div>
            <div><dt className="text-gray-400">Service area</dt><dd className="font-medium">{areas.find(a => String(a._id) === info.areaId)?.areaName || "-"}</dd></div>
            <div><dt className="text-gray-400">Preferred pickup</dt><dd className="font-medium">{info.preferredPickupDate ? formatDate(info.preferredPickupDate) : "Earliest available"} · {info.preferredTimeSlot}</dd></div>
            <div><dt className="text-gray-400">Instructions</dt><dd className="font-medium">{info.additionalInstructions || "-"}</dd></div>
          </dl>
          <p className="mt-5 rounded-xl bg-[#DCFCE7] px-4 py-3 font-semibold text-[#14532D]">Estimated total: {formatMoney(estimatedTotal)} <span className="block text-xs font-normal">Final fee is recalculated from actual collected weight after pickup.</span></p>
          <div className="mt-6 flex gap-3">
            <button className={btnGhost} onClick={() => setStep(2)}><ChevronLeft className="mr-1 inline size-4" /> Back</button>
            <button className={btnPrimary} disabled={submitting} onClick={submit}>{submitting ? "Submitting..." : "Submit request"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
