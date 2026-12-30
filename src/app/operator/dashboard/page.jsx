"use client";
import { useEffect, useState } from "react";
import { ClipboardList, BellRing, CalendarCheck, Truck, CheckCircle2, Recycle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "@/lib/api";
import { StatCard, Skeleton } from "@/components/shared/ui-bits";

export default function OperatorOverview() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get("/api/analytics/operator").then(setS).catch(() => setS({})); }, []);
  if (!s) return <Skeleton rows={4} />;
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#14532D]">Operator overview</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={ClipboardList} label="Total assigned requests" value={s.totalAssignedRequests} />
        <StatCard icon={BellRing} label="New assigned requests" value={s.newAssignedRequests} hint="Approved, awaiting scheduling" />
        <StatCard icon={CalendarCheck} label="Scheduled pickups" value={s.scheduledPickups} />
        <StatCard icon={Truck} label="Collected (awaiting payment)" value={s.collectedRequests} />
        <StatCard icon={CheckCircle2} label="Completed requests" value={s.completedRequests} />
        <StatCard icon={Recycle} label="Total collected waste" value={`${s.totalCollectedWeight ?? 0} kg`} />
      </div>
      <div className="mt-6 rounded-2xl border border-green-100 bg-white p-5">
        <h2 className="font-bold text-[#14532D]">Category-wise collected weight (kg)</h2>
        {(s.categoryDistribution || []).length === 0 ? <p className="mt-3 text-sm text-gray-500">No collection data yet. Completed pickups will appear here.</p> : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis /><Tooltip />
                <Bar dataKey="weight" fill="#15803D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
