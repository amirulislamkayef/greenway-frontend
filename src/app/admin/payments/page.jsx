"use client";
import { useEffect, useState } from "react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { Badge, Skeleton, Pagination, EmptyState } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

export default function AdminPaymentsPage() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  useEffect(() => { api.get(`/api/payments?page=${page}&pageSize=10`).then(setData).catch((e) => { toast.add({ type: "error", title: "Load failed", description: e.message }); setData({ items: [] }); }); }, [page]);
  if (!data) return <Skeleton rows={4} />;
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Payments</h1>
      {data.items.length === 0 ? <div className="mt-4"><EmptyState title="No payments recorded" description="Verified Stripe payments will appear here." /></div> : (
        <>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-green-100 bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F0FDF4] text-[#14532D]"><tr>{["Request", "Customer ID", "Transaction ID", "Amount", "Date", "Status"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
              <tbody>{data.items.map((p) => (
                <tr key={p._id} className="border-t border-green-50">
                  <td className="px-4 py-3">{p.requestNumber || "-"}</td>
                  <td className="max-w-32 truncate px-4 py-3 text-xs">{p.customerId}</td>
                  <td className="max-w-44 truncate px-4 py-3 text-xs">{p.transactionId}</td>
                  <td className="px-4 py-3 font-semibold">{formatMoney(p.amount)}</td>
                  <td className="px-4 py-3">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3"><Badge value={p.paymentStatus} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <Pagination page={data.currentPage} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
