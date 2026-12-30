"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { api, formatDate, formatMoney } from "@/lib/api";
import { Badge, Pagination, EmptyState, Skeleton, btnGhost, inputCls } from "@/components/shared/ui-bits";
import { toast } from "@/components/ui/toast";

const STATUSES = ["", "REQUESTED", "APPROVED", "REJECTED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"];
const PAY_STATUSES = ["", "UNPAID", "PENDING", "PAID", "FAILED"];

export default function RequestList({ title, detailBase, showCustomer = false, showOperator = false, emptyHref, emptyLabel }) {
  const detailHref = (id) => `${detailBase}/${id}`;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [status, setStatus] = useState(params.get("status") || "");
  const [paymentStatus, setPaymentStatus] = useState(params.get("paymentStatus") || "");
  const [sort, setSort] = useState(params.get("sort") || "newest");
  const [page, setPage] = useState(Number(params.get("page") || 1));
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    const qs = new URLSearchParams({ page, pageSize: 10, sort });
    if (search) qs.set("search", search);
    if (status) qs.set("status", status);
    if (paymentStatus) qs.set("paymentStatus", paymentStatus);
    try { setData(await api.get(`/api/requests?${qs}`)); }
    catch (e) { toast.add({ type: "error", title: "Could not load requests", description: e.message }); setData({ items: [], totalPages: 1 }); }
    const urlQs = new URLSearchParams();
    if (search) urlQs.set("search", search); if (status) urlQs.set("status", status); if (paymentStatus) urlQs.set("paymentStatus", paymentStatus);
    if (sort !== "newest") urlQs.set("sort", sort); if (page > 1) urlQs.set("page", String(page));
    router.replace(urlQs.toString() ? `${pathname}?${urlQs}` : pathname, { scroll: false });
  }, [search, status, paymentStatus, sort, page, pathname, router]);

  useEffect(() => { const t = setTimeout(load, 350); return () => clearTimeout(t); }, [load]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">{title}</h1>
      <div className="mt-4 grid gap-3 rounded-2xl border border-green-100 bg-white p-4 sm:grid-cols-4">
        <input className={inputCls} placeholder="Search request no. or customer..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select className={inputCls} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          {STATUSES.map(s => <option key={s || "all"} value={s}>{s ? s.replaceAll("_", " ").toLowerCase() : "All statuses"}</option>)}
        </select>
        <select className={inputCls} value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }}>
          {PAY_STATUSES.map(s => <option key={s || "allp"} value={s}>{s ? s.toLowerCase() : "All payments"}</option>)}
        </select>
        <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
        </select>
      </div>
      {!data ? <div className="mt-4"><Skeleton rows={4} /></div> : data.items.length === 0 ? (
        <div className="mt-4"><EmptyState title="No requests found" description="Try adjusting your search or filters." actionHref={emptyHref} actionLabel={emptyLabel} /></div>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-green-100 bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#F0FDF4] text-[#14532D]"><tr>
                <th className="px-4 py-3">Request</th>{showCustomer && <th className="px-4 py-3">Customer</th>}{showOperator && <th className="px-4 py-3">Operator</th>}
                <th className="px-4 py-3">Categories</th><th className="px-4 py-3">Pickup</th><th className="px-4 py-3">Est. weight</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3"></th>
              </tr></thead>
              <tbody>
                {data.items.map((r) => (
                  <tr key={r._id} className="border-t border-green-50">
                    <td className="px-4 py-3"><Link href={detailHref(r._id)} className="font-semibold text-[#15803D] hover:underline">{r.requestNumber}</Link><span className="block text-xs text-gray-400">{formatDate(r.createdAt)}</span></td>
                    {showCustomer && <td className="px-4 py-3">{r.customerName}<span className="block text-xs text-gray-400">{r.customerEmail}</span></td>}
                    {showOperator && <td className="px-4 py-3">{r.assignedOperatorName || "Unassigned"}</td>}
                    <td className="px-4 py-3">{r.categories.map(c => c.categoryName).join(", ")}</td>
                    <td className="px-4 py-3">{r.areaName || "-"}<span className="block text-xs text-gray-400">{r.confirmedPickupDate ? formatDate(r.confirmedPickupDate) : (r.preferredPickupDate ? formatDate(r.preferredPickupDate) : "-")}</span></td>
                    <td className="px-4 py-3">{r.categories.reduce((s, c) => s + (c.actualWeight ?? c.estimatedWeight ?? 0), 0).toFixed(1)} kg</td>
                    <td className="px-4 py-3"><Badge value={r.requestStatus} /></td>
                    <td className="px-4 py-3"><Badge value={r.paymentStatus} /></td>
                    <td className="px-4 py-3"><Link href={detailHref(r._id)} className={btnGhost}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.currentPage} totalPages={data.totalPages} onChange={setPage} />
          <p className="mt-2 text-center text-xs text-gray-400">{data.totalResults} requests · page {data.currentPage} of {data.totalPages}</p>
        </>
      )}
    </div>
  );
}
