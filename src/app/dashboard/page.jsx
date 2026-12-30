"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Clock, CalendarCheck, CheckCircle2, Recycle, Banknote, PlusCircle } from "lucide-react";
import { api, formatMoney, formatDate } from "@/lib/api";
import { StatCard, Badge, Skeleton, EmptyState } from "@/components/shared/ui-bits";

export default function CustomerOverview() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  useEffect(() => {
    api.get("/api/analytics/customer").then(setStats).catch(() => setStats({}));
    api.get("/api/requests?pageSize=5").then((d) => setRecent(d.items)).catch(() => {});
  }, []);
  if (!stats) return <Skeleton rows={4} />;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#14532D]">Dashboard overview</h1>
        <Link href="/dashboard/request-pickup" className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 font-semibold text-white hover:bg-[#14532D]"><PlusCircle className="size-4" /> Request pickup</Link>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={ClipboardList} label="Total requests" value={stats.totalRequests} />
        <StatCard icon={Clock} label="Pending requests" value={stats.pendingRequests} hint="Requested or approved" />
        <StatCard icon={CalendarCheck} label="Scheduled pickups" value={stats.scheduledPickups} />
        <StatCard icon={CheckCircle2} label="Completed collections" value={stats.completedCollections} />
        <StatCard icon={Recycle} label="Total waste collected" value={`${stats.totalWasteCollected ?? 0} kg`} />
        <StatCard icon={Banknote} label="Total amount paid" value={formatMoney(stats.totalAmountPaid)} />
      </div>
      <h2 className="mt-8 text-lg font-bold text-[#14532D]">Recent collection requests</h2>
      {recent.length === 0 ? (
        <div className="mt-4"><EmptyState title="No requests yet" description="Book your first waste pickup and it will show up here." actionHref="/dashboard/request-pickup" actionLabel="Request a pickup" /></div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-green-100 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#F0FDF4] text-[#14532D]"><tr>{["Request", "Date", "Categories", "Est. fee", "Status"].map(h => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r._id} className="border-t border-green-50">
                  <td className="px-4 py-3"><Link href={`/dashboard/requests/${r._id}`} className="font-semibold text-[#15803D] hover:underline">{r.requestNumber}</Link></td>
                  <td className="px-4 py-3">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-3">{r.categories.map(c => c.categoryName).join(", ")}</td>
                  <td className="px-4 py-3">{formatMoney(r.estimatedTotalFee)}</td>
                  <td className="px-4 py-3"><Badge value={r.requestStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
