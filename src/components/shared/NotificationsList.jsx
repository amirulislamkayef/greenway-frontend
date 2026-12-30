"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, formatDate } from "@/lib/api";
import { Skeleton, EmptyState, btnGhost } from "@/components/shared/ui-bits";
import { Bell } from "lucide-react";

export default function NotificationsList({ basePath }) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api.get("/api/notifications").then(async (list) => { setItems(list); await api.patch("/api/notifications/read-all").catch(() => {}); }).catch(() => setItems([]));
  }, []);
  if (!items) return <Skeleton rows={3} />;
  if (!items.length) return <EmptyState title="No notifications yet" description="Updates about your requests, payments and recycling will appear here." />;
  return (
    <div className="space-y-3">
      {items.map((n) => (
        <div key={n._id} className="flex items-start gap-3 rounded-2xl border border-green-100 bg-white p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#DCFCE7] text-[#14532D]"><Bell className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[#14532D]">{n.title} {!n.isRead && <span className="ml-1 rounded-full bg-red-500 px-2 py-0.5 text-[10px] text-white">New</span>}</p>
            <p className="text-sm text-gray-600">{n.message}</p>
            <p className="mt-1 text-xs text-gray-400">{formatDate(n.createdAt)}</p>
          </div>
          {n.relatedRequestId && basePath && <Link href={`${basePath}/${n.relatedRequestId}`} className={btnGhost}>View request</Link>}
        </div>
      ))}
    </div>
  );
}
