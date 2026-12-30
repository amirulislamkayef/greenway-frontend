"use client";
import { useEffect, useState } from "react";
import { Users, UserCog, ClipboardList, Clock, CalendarCheck, CheckCircle2, Recycle, Banknote } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { api, formatMoney } from "@/lib/api";
import { StatCard, Skeleton } from "@/components/shared/ui-bits";

const COLORS = ["#15803D", "#14532D", "#4ADE80", "#86EFAC", "#F59E0B", "#0EA5E9", "#A855F7"];

export default function AdminOverview() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get("/api/analytics/admin").then(setS).catch(() => setS({})); }, []);
  if (!s) return <Skeleton rows={5} />;
  const recyclingData = [
    { name: "Recycled", value: s.totalRecycled || 0 },
    { name: "Non-recycled", value: s.totalNonRecycled || 0 },
  ];
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Admin overview</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="Total customers" value={s.totalCustomers} />
        <StatCard icon={UserCog} label="Total operators" value={s.totalOperators} />
        <StatCard icon={ClipboardList} label="Collection requests" value={s.totalRequests} />
        <StatCard icon={Clock} label="Pending requests" value={s.pendingRequests} />
        <StatCard icon={CalendarCheck} label="Scheduled pickups" value={s.scheduledPickups} />
        <StatCard icon={CheckCircle2} label="Completed requests" value={s.completedRequests} />
        <StatCard icon={Recycle} label="Waste collected" value={`${s.totalWasteCollected ?? 0} kg`} />
        <StatCard icon={Recycle} label="Recycled waste" value={`${s.totalRecycled ?? 0} kg`} hint={`Non-recyclable: ${s.totalNonRecycled ?? 0} kg`} />
        <StatCard icon={Banknote} label="Total revenue" value={formatMoney(s.totalRevenue)} />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Monthly collection requests</h2>
          {(s.monthlyRequests || []).length === 0 ? <p className="mt-3 text-sm text-gray-500">No requests recorded yet.</p> : (
            <div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={s.monthlyRequests}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis /><Tooltip /><Bar dataKey="count" fill="#15803D" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
          )}
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Monthly revenue ($)</h2>
          {(s.monthlyRevenue || []).length === 0 ? <p className="mt-3 text-sm text-gray-500">No paid revenue recorded yet.</p> : (
            <div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={s.monthlyRevenue}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis /><Tooltip formatter={(v) => `$${v}`} /><Bar dataKey="total" fill="#14532D" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
          )}
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Waste category distribution (kg)</h2>
          {(s.categoryDistribution || []).length === 0 ? <p className="mt-3 text-sm text-gray-500">No category data yet.</p> : (
            <div className="mt-2 h-64"><ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={s.categoryDistribution} dataKey="weight" nameKey="name" outerRadius={90} label={({ name, value }) => `${name}: ${value}kg`}>{s.categoryDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
            </ResponsiveContainer></div>
          )}
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Recycled vs non-recycled (kg)</h2>
          {(s.totalRecycled + s.totalNonRecycled) > 0 ? (
            <div className="mt-2 h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={recyclingData} dataKey="value" nameKey="name" outerRadius={90} label>{recyclingData.map((_, i) => <Cell key={i} fill={i === 0 ? "#15803D" : "#F59E0B"} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
          ) : <p className="mt-3 text-sm text-gray-500">No recycling records yet.</p>}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Request status distribution</h2>
          <div className="mt-3 space-y-2">
            {(s.statusDistribution || []).map((d) => <p key={d.status} className="flex justify-between rounded-lg bg-[#F8FAF7] px-3 py-2 text-sm"><span className="capitalize">{d.status.replaceAll("_", " ").toLowerCase()}</span><strong>{d.count}</strong></p>)}
            {(s.statusDistribution || []).length === 0 && <p className="text-sm text-gray-500">No requests yet.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-green-100 bg-white p-5">
          <h2 className="font-bold text-[#14532D]">Area &amp; center performance</h2>
          <div className="mt-3 space-y-2 text-sm">
            {(s.areaStats || []).map((a) => <p key={a.area} className="flex justify-between rounded-lg bg-[#F8FAF7] px-3 py-2"><span>{a.area}</span><strong>{a.count} requests</strong></p>)}
            {(s.centerPerformance || []).map((c) => <p key={c.center} className="flex justify-between rounded-lg bg-[#F8FAF7] px-3 py-2"><span>{c.center}</span><strong>{c.recyclable} kg recycled</strong></p>)}
            {(s.areaStats || []).length === 0 && (s.centerPerformance || []).length === 0 && <p className="text-gray-500">No data yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
