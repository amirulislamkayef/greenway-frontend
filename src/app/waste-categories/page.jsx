"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Recycle, X, Check } from "lucide-react";
import { api, formatMoney } from "@/lib/api";
import { Skeleton } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get("/api/categories/public").then(setCategories).catch((e) => toast.add({ type: "error", title: "Could not load categories", description: e.message })).finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tight text-[#14532D]">Waste Categories</h1>
      <p className="mt-3 max-w-2xl text-gray-600">These are the waste types greenWay currently collects, with transparent prices per kilogram managed by our team. Select a category to see accepted items, then request a pickup.</p>
      {loading ? <div className="mt-8"><Skeleton rows={4} /></div> : categories.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-green-200 bg-white p-10 text-center text-gray-500">No active categories right now. Please check back soon.</div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
              {c.image ? <img src={c.image} alt={c.name} className="h-44 w-full object-cover" /> : <div className="flex h-44 items-center justify-center bg-[#DCFCE7]"><Recycle className="size-12 text-[#15803D]" /></div>}
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#14532D]">{c.name}</h2>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">{formatMoney(c.pricePerKg)}/kg</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-gray-600">{c.description}</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => setSelected(c)} className="rounded-lg border border-green-200 px-3 py-2 text-sm font-medium hover:bg-[#DCFCE7]">Details</button>
                  <Link href="/dashboard/request-pickup" className="rounded-lg bg-[#15803D] px-3 py-2 text-sm font-semibold text-white hover:bg-[#14532D]">Request Pickup</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white" onClick={(e) => e.stopPropagation()}>
            {selected.image && <img src={selected.image} alt={selected.name} className="h-52 w-full object-cover" />}
            <div className="p-6">
              <div className="flex items-start justify-between">
                <h2 className="text-2xl font-bold text-[#14532D]">{selected.name}</h2>
                <button onClick={() => setSelected(null)} aria-label="Close"><X className="size-5" /></button>
              </div>
              <p className="mt-2 text-sm text-gray-600">{selected.description}</p>
              <p className="mt-4 text-sm font-semibold text-[#14532D]">Accepted waste examples · {formatMoney(selected.pricePerKg)}/kg</p>
              <ul className="mt-2 space-y-1.5">
                {(selected.acceptedWasteExamples || []).map((ex) => <li key={ex} className="flex items-center gap-2 text-sm text-gray-700"><Check className="size-4 text-[#15803D]" /> {ex}</li>)}
              </ul>
              <Link href="/dashboard/request-pickup" className="mt-6 inline-block rounded-xl bg-[#15803D] px-5 py-3 font-semibold text-white hover:bg-[#14532D]">Request pickup for {selected.name}</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
