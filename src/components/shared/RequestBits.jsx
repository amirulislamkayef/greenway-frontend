"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { api, formatDate, formatMoney } from "@/lib/api";
import { Badge } from "@/components/shared/ui-bits";

const FLOW = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"];
const LABELS = { REQUESTED: "Requested", APPROVED: "Approved", SCHEDULED: "Scheduled", COLLECTED: "Collected", AWAITING_PAYMENT: "Awaiting payment", PAID: "Paid", COMPLETED: "Completed", REJECTED: "Rejected", CANCELLED: "Cancelled" };

export function StatusTimeline({ status }) {
  if (status === "REJECTED" || status === "CANCELLED") {
    return <div className="rounded-2xl border border-red-100 bg-red-50 p-4"><Badge value={status} /> <span className="text-sm text-gray-600">This request ended as {LABELS[status].toLowerCase()}.</span></div>;
  }
  const idx = FLOW.indexOf(status);
  return (
    <div className="flex flex-wrap items-center gap-1">
      {FLOW.map((s, i) => (
        <div key={s} className="flex items-center">
          <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${i <= idx ? "bg-[#15803D] text-white" : "bg-gray-100 text-gray-500"}`}>
            {i < idx && <Check className="size-3.5" />} {LABELS[s]}
          </span>
          {i < FLOW.length - 1 && <span className={`mx-1 h-0.5 w-4 ${i < idx ? "bg-[#15803D]" : "bg-gray-200"}`} />}
        </div>
      ))}
    </div>
  );
}

export function CategoryTable({ request: r }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-green-100 bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-[#F0FDF4] text-[#14532D]"><tr>{["Category", "Estimated", "Actual", "Rate", "Est. fee", "Final fee"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>
          {r.categories.map((c) => (
            <tr key={c.categoryId} className="border-t border-green-50">
              <td className="px-4 py-3 font-medium">{c.categoryName}{c.optionalDescription && <span className="block text-xs text-gray-400">{c.optionalDescription}</span>}</td>
              <td className="px-4 py-3">{c.estimatedWeight} kg</td>
              <td className="px-4 py-3">{c.actualWeight != null ? `${c.actualWeight} kg` : "-"}</td>
              <td className="px-4 py-3">{formatMoney(c.savedPricePerKg)}/kg</td>
              <td className="px-4 py-3">{formatMoney(c.estimatedFee)}</td>
              <td className="px-4 py-3">{c.finalFee != null ? formatMoney(c.finalFee) : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RecyclingSummary({ requestId }) {
  const [records, setRecords] = useState(null);
  useEffect(() => { api.get(`/api/recycling?requestId=${requestId}`).then(setRecords).catch(() => setRecords([])); }, [requestId]);
  if (!records || records.length === 0) return null;
  const rec = records.reduce((s, r) => s + Number(r.recyclableWeight || 0), 0);
  const non = records.reduce((s, r) => s + Number(r.nonRecyclableWeight || 0), 0);
  return (
    <div className="rounded-2xl border border-green-100 bg-white p-5">
      <h3 className="font-bold text-[#14532D]">Recycling summary</h3>
      <p className="mt-1 text-sm text-gray-600">Recyclable: <strong>{rec} kg</strong> · Non-recyclable: <strong>{non} kg</strong> · Recycling rate: <strong>{rec + non > 0 ? Math.round((rec / (rec + non)) * 100) : 0}%</strong></p>
      <div className="mt-3 space-y-1.5 text-sm">
        {records.map((r) => <p key={r._id} className="flex flex-wrap justify-between gap-2"><span>{r.categoryName} — {r.recyclableWeight} kg recyclable / {r.nonRecyclableWeight} kg non-recyclable</span><Badge value={r.processingStatus} /></p>)}
      </div>
      {records[0]?.processedAt && <p className="mt-2 text-xs text-gray-400">Processed {formatDate(records[0].processedAt)}</p>}
    </div>
  );
}

export function InfoGrid({ items }) {
  return (
    <dl className="grid gap-3 rounded-2xl border border-green-100 bg-white p-5 text-sm sm:grid-cols-2">
      {items.map(([k, v]) => <div key={k}><dt className="text-gray-400">{k}</dt><dd className="font-medium text-gray-800">{v ?? "-"}</dd></div>)}
    </dl>
  );
}
